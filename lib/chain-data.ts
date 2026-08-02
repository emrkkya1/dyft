import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FixtureDay, Member, MemberDayState } from '@/lib/chain-fixture';
import { supabase } from '@/lib/supabase';

const selectedChainKey = 'dyft:selected-chain-id';

const memberColors: Record<string, string> = {
  blue: '#466BE8', vermillion: '#E76855', green: '#19A58A', purple: '#A86CCB',
  indigo: '#6255C9', rose: '#E65B89', amber: '#E3A624', teal: '#2A9CA7',
  plum: '#8C4C91', sky: '#62A7D8', moss: '#779A48', clay: '#B8734B'
};

type CalendarMember = {
  membership_id: string;
  name: string;
  color: string;
  goal_name: string;
  status: 'completed' | 'pending' | 'missed' | 'not_scheduled';
};

type CalendarDay = {
  date: string;
  state: FixtureDay['state'];
  members: CalendarMember[];
};

export type LiveChain = {
  id: string;
  name: string;
  description: string | null;
  timezone: string;
  created_at: string;
};

export type TimelineData = {
  days: FixtureDay[];
  members: Member[];
  streak: number;
  todayDate: string;
};

export async function getChains(): Promise<LiveChain[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('list_my_chains');
  if (error) throw error;
  return (data ?? []) as LiveChain[];
}

export async function getTimeline(chain: LiveChain): Promise<TimelineData> {
  if (!supabase) throw new Error('Supabase is not configured');
  const todayDate = getTimeZoneDate(new Date(), chain.timezone);
  const createdDate = getTimeZoneDate(new Date(chain.created_at), chain.timezone);
  const startDate = clampStartDate(createdDate, todayDate);
  const endDate = addDays(todayDate, 7);
  const { data, error } = await supabase.rpc('get_chain_calendar', {
    p_chain_id: chain.id,
    p_start_date: startDate,
    p_end_date: endDate
  });
  if (error) throw error;
  return mapTimeline((data ?? []) as CalendarDay[], chain.timezone, todayDate);
}

export async function getSelectedChainId(): Promise<string | null> {
  return AsyncStorage.getItem(selectedChainKey);
}

export async function setSelectedChainId(chainId: string): Promise<void> {
  await AsyncStorage.setItem(selectedChainKey, chainId);
}

function mapTimeline(calendar: CalendarDay[], timezone: string, todayDate: string): TimelineData {
  const membersById = new Map<string, Member>();
  const days = calendar.map((day) => {
    for (const member of day.members) {
      if (!membersById.has(member.membership_id)) {
        membersById.set(member.membership_id, {
          id: member.membership_id,
          name: member.name,
          initials: getInitials(member.name),
          color: memberColors[member.color] ?? '#466BE8',
          goal: member.goal_name
        });
      }
    }
    const date = new Date(`${day.date}T12:00:00Z`);
    const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: timezone }).format(date);
    const month = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: timezone }).format(date).toUpperCase();
    return {
      id: day.date,
      weekday,
      day: new Intl.DateTimeFormat('en-US', { day: 'numeric', timeZone: timezone }).format(date),
      month,
      isToday: day.date === todayDate,
      state: day.state,
      members: day.members.map((member) => ({
        memberId: member.membership_id,
        state: member.status.replace('_', '-') as MemberDayState
      }))
    } satisfies FixtureDay;
  });
  return { days, members: [...membersById.values()], streak: getStreak(days.filter((day) => day.id <= todayDate)), todayDate };
}

function getStreak(days: FixtureDay[]): number {
  let streak = 0;
  for (const day of days) {
    if (day.state === 'broken') streak = 0;
    else if (day.state === 'normal' || day.state === 'neutral') streak += 1;
  }
  return streak;
}

function getTimeZoneDate(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const value = (type: string): string => parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
}

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function clampStartDate(createdDate: string, todayDate: string): string {
  const earliest = addDays(todayDate, -358);
  return createdDate < earliest ? earliest : createdDate;
}

function getInitials(name: string): string {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}
