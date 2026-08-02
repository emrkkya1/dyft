import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { Snowflake, Unlink2 } from 'lucide-react-native';

import type { ChainDayState, FixtureDay, Member, MemberDayState } from '@/lib/chain-fixture';
import { Pressable, Text, View } from '@/tw';

const NODE_SIZE = 60;
const CENTER = NODE_SIZE / 2;
const RING_RADIUS = 22;
const CONNECTOR_HEIGHT = 22;
const PAPER = '#F4F3ED';
const INK = '#17201C';
const ICE = '#6F9CAD';
const BREAK = '#C55346';

export function ChainTimeline(props: { days: FixtureDay[]; members: Member[]; onDayPress: (day: FixtureDay) => void }): React.ReactNode {
  const { days, members, onDayPress } = props;
  const todayIndex = days.findIndex((day) => day.isToday);

  return (
    <View className="pt-1">
      {days.map((day, index) => {
        const previousDay = days[index - 1];
        const showMonth = !previousDay || previousDay.month !== day.month;
        const labelOffset = index === days.length - 1 ? 0 : CONNECTOR_HEIGHT / 2;
        const isFuture = todayIndex !== -1 && index > todayIndex;

        return (
          <View key={day.id}>
            {showMonth ? (
              <View className="mb-3 mt-6 flex-row items-center gap-3">
                <Text className="text-[10px] uppercase tracking-[3px] text-ink-muted" style={{ fontFamily: 'Manrope_700Bold' }}>{day.month}</Text>
                <View className="h-px flex-1 bg-ink/10" />
              </View>
            ) : null}
            <Pressable
              accessibilityHint="Opens this day's check-in details"
              accessibilityLabel={`${day.weekday}, ${day.month} ${day.day}. ${getAccessibilityStatus(day)}`}
              accessibilityRole="button"
              accessibilityState={{ selected: day.isToday }}
              className="flex-row items-center"
              onPress={() => onDayPress(day)}
            >
              <View className="w-[52px] pr-2" style={{ transform: [{ translateY: labelOffset }] }}>
                <Text className="text-[10px] uppercase tracking-[1.5px] text-ink-muted" style={{ fontFamily: 'Manrope_700Bold' }}>{day.weekday}</Text>
                <Text className="-mt-1 text-2xl leading-7 text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>{day.day}</Text>
              </View>
              <View className="items-center">
                {index > 0 ? <TimelineConnector state={previousDay.state} /> : <View style={{ height: CONNECTOR_HEIGHT }} />}
                <DayNode day={day} members={members} />
                {index === days.length - 1 ? <View style={{ height: CONNECTOR_HEIGHT }} /> : null}
              </View>
              <View className={`ml-4 min-h-[58px] flex-1 justify-center rounded-[18px] border px-4 py-3 ${getCardClassName(day)}`} style={{ borderCurve: 'continuous', transform: [{ translateY: labelOffset }] }}>
                <View className="flex-row items-center justify-between gap-2">
                  <View className="flex-1 flex-row items-center gap-2">
                    <View className="flex-1 gap-0.5">
                      <Text className={`text-sm leading-5 ${getTitleClassName(day)}`} style={{ fontFamily: 'Manrope_700Bold' }}>{getDayTitle(day, isFuture)}</Text>
                      <Text className={`text-xs leading-4 ${getDetailClassName(day)}`} style={{ fontFamily: 'Manrope_400Regular' }}>{getDayDetail(day, isFuture)}</Text>
                    </View>
                  </View>
                  {day.state === 'frozen' || day.state === 'broken' ? <StateMarker state={day.state} /> : day.isToday ? <Text className="text-[9px] uppercase tracking-[1.5px] text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Today</Text> : null}
                </View>
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

function TimelineConnector(props: { state: ChainDayState }): React.ReactNode {
  const { state } = props;
  const stroke = state === 'frozen' ? ICE : state === 'broken' ? BREAK : INK;
  const dash = state === 'frozen' ? '3 4' : state === 'broken' ? '2 5' : undefined;

  return (
    <Svg height={CONNECTOR_HEIGHT} width={NODE_SIZE}>
      <Path d={`M ${CENTER} 0 L ${CENTER} ${CONNECTOR_HEIGHT}`} fill="none" stroke={stroke} strokeDasharray={dash} strokeLinecap="round" strokeWidth={state === 'broken' ? 2.5 : 1.5} />
      {state === 'broken' ? <Path d={`M ${CENTER - 4} 10 L ${CENTER + 4} 14`} fill="none" stroke={PAPER} strokeWidth={3} /> : null}
    </Svg>
  );
}

function DayNode(props: { day: FixtureDay; members: Member[] }): React.ReactNode {
  const { day, members } = props;
  const scheduled = day.members.filter((item) => item.state !== 'not-scheduled');
  const isNeutral = day.state === 'neutral' || scheduled.length === 0;

  return (
    <Svg accessible={false} height={NODE_SIZE} width={NODE_SIZE}>
      <Circle cx={CENTER} cy={CENTER} fill={PAPER} r={RING_RADIUS} stroke={isNeutral ? '#A9ADA6' : '#D5D7CE'} strokeWidth={1.25} />
      {!isNeutral ? scheduled.map((item, index) => {
        const member = members.find((candidate) => candidate.id === item.memberId);
        return member ? <MemberArc color={member.color} index={index} key={member.id} state={item.state} total={scheduled.length} /> : null;
      }) : null}
      <Circle cx={CENTER} cy={CENTER} fill="#FCFBF6" r={14} />
      <Circle cx={CENTER} cy={CENTER} fill="transparent" r={RING_RADIUS + 2.5} stroke={getNodeStroke(day.state)} strokeDasharray={day.state === 'frozen' ? '2 3.5' : undefined} strokeWidth={getNodeStrokeWidth(day.state)} />
      {day.state === 'neutral' ? <Circle cx={CENTER} cy={CENTER} fill="#A9ADA6" r={2.25} /> : null}
      {day.state === 'frozen' ? <SvgText fill={INK} fontSize={11} fontWeight="700" letterSpacing={-1} textAnchor="middle" x={CENTER} y={CENTER + 4}>II</SvgText> : null}
      {day.state === 'broken' ? <SvgText fill={BREAK} fontSize={18} fontWeight="700" textAnchor="middle" x={CENTER} y={CENTER + 6}>×</SvgText> : null}
    </Svg>
  );
}

function MemberArc(props: { color: string; index: number; state: MemberDayState; total: number }): React.ReactNode {
  const { color, index, state, total } = props;
  const gap = total === 1 ? 0 : 5;
  const segment = 360 / total;
  const startAngle = -90 + segment * index + gap / 2;
  const endAngle = -90 + segment * (index + 1) - gap / 2;
  const opacity = state === 'completed' ? 1 : state === 'pending' ? 0.75 : 0.34;

  return <Path d={describeArc(CENTER, CENTER, RING_RADIUS, startAngle, endAngle)} fill="none" stroke={color} strokeDasharray={state === 'pending' ? '3 2.5' : undefined} strokeLinecap="round" strokeOpacity={opacity} strokeWidth={7} />;
}

function describeArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

function polarToCartesian(cx: number, cy: number, radius: number, angle: number): { x: number; y: number } {
  const radians = (angle * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

function getCardClassName(day: FixtureDay): string {
  if (day.isToday) return 'border-lime bg-lime';
  if (day.state === 'frozen') return 'border-[#8AB6C1] bg-[#DCEEF1]';
  if (day.state === 'broken') return 'border-[#E6A097] bg-[#FBE5E0]';
  return 'border-ink/5 bg-paper-raised';
}

function getTitleClassName(day: FixtureDay): string {
  if (day.state === 'frozen') return 'text-[#1F5360]';
  if (day.state === 'broken') return 'text-[#A73D34]';
  return 'text-ink';
}

function getDetailClassName(day: FixtureDay): string {
  if (day.state === 'frozen') return 'text-[#467580]';
  if (day.state === 'broken') return 'text-[#A75B53]';
  return 'text-ink-muted';
}

function StateMarker(props: { state: ChainDayState }): React.ReactNode {
  const { state } = props;
  if (state === 'frozen') return <Snowflake color="#1F5360" size={20} strokeWidth={2.1} />;
  return <Unlink2 color="#A73D34" size={20} strokeWidth={2.1} />;
}

function getNodeStroke(state: ChainDayState): string {
  if (state === 'frozen') return ICE;
  if (state === 'broken') return BREAK;
  if (state === 'neutral') return '#A9ADA6';
  return INK;
}

function getNodeStrokeWidth(state: ChainDayState): number {
  if (state === 'frozen') return 2.5;
  if (state === 'broken') return 2.25;
  return 1.25;
}

function getDayTitle(day: FixtureDay, isFuture: boolean): string {
  if (day.state === 'frozen') return day.isToday ? 'Chain is frozen' : 'Chain was frozen';
  if (day.state === 'broken') return day.isToday ? 'Chain got broken!' : 'Chain broke here';
  if (day.members.length === 0) return isFuture ? 'Rest day' : day.isToday ? 'No task today' : 'Open day';
  if (isFuture) return 'Coming up';
  const pendingCount = day.members.filter((member) => member.state === 'pending').length;
  return pendingCount > 0 ? 'Your turn' : day.isToday ? 'Done for today' : 'All clear';
}

function getDayDetail(day: FixtureDay, isFuture: boolean): string {
  if (day.state === 'frozen') return day.isToday ? 'A scheduled check-in is still missing.' : 'One missed check-in paused the run.';
  if (day.state === 'broken') return day.isToday ? 'A second miss reset the streak.' : 'This is where the previous run ended.';
  if (day.members.length === 0) return isFuture ? 'No check-ins are scheduled.' : 'No tasks were scheduled.';
  if (isFuture) {
    const scheduledCount = day.members.filter((member) => member.state !== 'not-scheduled').length;
    return `${scheduledCount} scheduled check-in${scheduledCount === 1 ? '' : 's'}.`;
  }
  const pendingCount = day.members.filter((member) => member.state === 'pending').length;
  return pendingCount > 0 ? `${pendingCount} check-in${pendingCount === 1 ? '' : 's'} still waiting.` : 'Everyone checked in.';
}

function getAccessibilityStatus(day: FixtureDay): string {
  if (day.state === 'frozen') return 'Chain frozen.';
  if (day.state === 'broken') return 'Chain broken.';
  if (day.members.length === 0) return 'No check-ins due.';
  const pendingCount = day.members.filter((member) => member.state === 'pending').length;
  return pendingCount > 0 ? `${pendingCount} check-in${pendingCount === 1 ? ' is' : 's are'} pending.` : 'All check-ins complete.';
}
