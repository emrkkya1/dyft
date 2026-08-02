import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type MissingMember = {
  membership_id: string;
  name: string;
  status: string;
};

type NotificationEvent = {
  id: string;
  chain_id: string;
  chain_date: string;
  kind: 'friend_checked_in' | 'member_joined' | 'chain_frozen' | 'chain_broken';
  actor_id: string | null;
};

const expoPushUrl = 'https://exp.host/--/api/v2/push/send';

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json({ error: 'Missing Supabase service credentials' }, { status: 500 });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);
  const { data: chains, error } = await admin.from('chains').select('id, name, timezone').is('deleted_at', null);

  if (error) return Response.json({ error: error.message }, { status: 500 });

  const results = await Promise.all((chains ?? []).map((chain) => sendChainReminders(admin, chain)));
  await queueStateNotifications(admin, chains ?? []);
  const activitySent = await sendActivityNotifications(admin);

  return Response.json({ processed: results.length, activitySent, results });
});

async function queueStateNotifications(
  admin: ReturnType<typeof createClient>,
  chains: Array<{ id: string; name: string; timezone: string }>
): Promise<void> {
  for (const chain of chains) {
    const date = getChainDate(chain.timezone, -1);
    const { data: calendar } = await admin.rpc('get_chain_calendar', {
      p_chain_id: chain.id,
      p_start_date: date,
      p_end_date: date
    });
    const state = Array.isArray(calendar) ? calendar[0]?.state : null;
    const kind = state === 'frozen' ? 'chain_frozen' : state === 'broken' ? 'chain_broken' : null;
    if (!kind) continue;
    const { error } = await admin.from('notification_events').insert({
      chain_id: chain.id,
      chain_date: date,
      kind,
      actor_id: null
    });
    if (error && error.code !== '23505') throw error;
  }
}

async function sendActivityNotifications(admin: ReturnType<typeof createClient>): Promise<number> {
  const { data: events, error } = await admin
    .from('notification_events')
    .select('id, chain_id, chain_date, kind, actor_id')
    .is('processed_at', null)
    .order('created_at')
    .limit(50);
  if (error) throw error;

  let sent = 0;
  for (const event of (events ?? []) as NotificationEvent[]) {
    const { data: chain } = await admin.from('chains').select('name').eq('id', event.chain_id).maybeSingle();
    const { data: memberships } = await admin.from('chain_memberships').select('user_id').eq('chain_id', event.chain_id).is('effective_to', null);
    const recipientIds = (memberships ?? []).map((member) => member.user_id).filter((userId) => userId !== event.actor_id);
    if (recipientIds.length === 0) {
      await admin.from('notification_events').update({ processed_at: new Date().toISOString() }).eq('id', event.id);
      continue;
    }
    const { data: tokens } = await admin.from('push_tokens').select('expo_push_token').eq('enabled', true).in('user_id', recipientIds);
    const actorName = event.actor_id ? await getProfileName(admin, event.actor_id) : null;
    const message = getActivityMessage(event, chain?.name ?? 'your chain', actorName);
    if ((tokens ?? []).length > 0) {
      const response = await fetch(expoPushUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify((tokens ?? []).map((token) => ({
          to: token.expo_push_token,
          sound: 'default',
          title: message.title,
          body: message.body,
          data: { chainId: event.chain_id, date: event.chain_date }
        })))
      });
      if (!response.ok) throw new Error(`Expo Push returned ${response.status}`);
      sent += (tokens ?? []).length;
    }
    await admin.from('notification_events').update({ processed_at: new Date().toISOString() }).eq('id', event.id);
  }
  return sent;
}

function getActivityMessage(event: NotificationEvent, chainName: string, actorName: string | null): { title: string; body: string } {
  if (event.kind === 'friend_checked_in') return { title: `${actorName ?? 'Your friend'} did their thing`, body: `${chainName} is still alive.` };
  if (event.kind === 'member_joined') return { title: `${actorName ?? 'A friend'} joined`, body: `The ${chainName} chain has a new link.` };
  if (event.kind === 'chain_frozen') return { title: 'Chain on ice', body: `${chainName} froze today. Tomorrow decides it.` };
  return { title: 'Chain got broken', body: `${chainName} reset to zero. Run it back.` };
}

async function getProfileName(admin: ReturnType<typeof createClient>, userId: string): Promise<string | null> {
  const { data } = await admin.from('profiles').select('display_name').eq('id', userId).maybeSingle();
  return data?.display_name ?? null;
}

async function sendChainReminders(
  admin: ReturnType<typeof createClient>,
  chain: { id: string; name: string; timezone: string }
): Promise<{ chainId: string; sent: number }> {
  const date = getChainDate(chain.timezone, 0);
  const localTime = new Intl.DateTimeFormat('en-CA', {
    timeZone: chain.timezone,
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const part = (type: string): string => localTime.find((item) => item.type === type)?.value ?? '';
  if (part('hour') !== '22' || part('minute') > '04') return { chainId: chain.id, sent: 0 };

  const { data: calendar, error } = await admin.rpc('get_chain_calendar', {
    p_chain_id: chain.id,
    p_start_date: date,
    p_end_date: date
  });
  if (error || !Array.isArray(calendar)) return { chainId: chain.id, sent: 0 };

  const day = calendar[0] as { members: Array<{ membership_id: string; name: string; status: string }> } | undefined;
  const missing = (day?.members ?? []).filter((member) => member.status === 'pending') as MissingMember[];
  if (missing.length === 0) return { chainId: chain.id, sent: 0 };

  // Member IDs are intentionally resolved server-side; push tokens never reach clients.
  const { data: memberships } = await admin
    .from('chain_memberships')
    .select('id, user_id')
    .eq('chain_id', chain.id)
    .is('effective_to', null);
  const userByMembership = new Map((memberships ?? []).map((member) => [member.id, member.user_id]));
  const missingUserIds = new Set(missing.map((member) => userByMembership.get(member.id)).filter(Boolean));
  const allUserIds = (memberships ?? []).map((member) => member.user_id);
  const { data: tokens } = await admin.from('push_tokens').select('user_id, expo_push_token').eq('enabled', true).in('user_id', allUserIds);

  const messages = (tokens ?? []).map((token) => {
    const isResponsible = missingUserIds.has(token.user_id);
    const missingNames = missing.map((member) => member.name).join(' and ');

    return {
      recipientId: token.user_id,
      reminderKind: isResponsible ? 'responsible' : 'observer',
      to: token.expo_push_token,
      sound: 'default',
      title: isResponsible ? 'Do your thing' : `${missingNames} is holding the line`,
      body: isResponsible ? `You have not checked in to ${chain.name}. Two hours left.` : `Chain will freeze if they do not check in by midnight.`,
      data: { chainId: chain.id, date }
    };
  });

  const eligibleMessages = [];
  for (const message of messages) {
    const { error: deliveryError } = await admin.from('notification_deliveries').insert({
      chain_id: chain.id,
      chain_date: date,
      recipient_id: message.recipientId,
      reminder_kind: message.reminderKind
    });
    if (deliveryError?.code === '23505') continue;
    if (deliveryError) throw deliveryError;
    eligibleMessages.push(message);
  }
  if (eligibleMessages.length === 0) return { chainId: chain.id, sent: 0 };
  const response = await fetch(expoPushUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(eligibleMessages.map(({ recipientId, reminderKind, ...message }) => message))
  });
  if (!response.ok) throw new Error(`Expo Push returned ${response.status}`);

  return { chainId: chain.id, sent: eligibleMessages.length };
}

function getChainDate(timezone: string, offsetDays: number): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const part = (type: string): string => parts.find((item) => item.type === type)?.value ?? '';
  const date = new Date(`${part('year')}-${part('month')}-${part('day')}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}
