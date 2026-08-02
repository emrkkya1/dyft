export type Member = {
  id: string;
  name: string;
  initials: string;
  color: string;
  goal: string;
};

export type MemberDayState = 'completed' | 'pending' | 'missed' | 'not-scheduled';

export type ChainDayState = 'normal' | 'frozen' | 'broken' | 'neutral';

export type FixtureDay = {
  id: string;
  weekday: string;
  day: string;
  month: string;
  isToday?: boolean;
  state: ChainDayState;
  members: Array<{
    memberId: string;
    state: MemberDayState;
  }>;
};

export const fixtureChain = {
  name: 'Night readers',
  description: 'Read before bed, together.'
};

export const fixtureMembers: Member[] = [
  {
    id: 'emre',
    name: 'Emre',
    initials: 'E',
    color: '#466BE8',
    goal: 'Read 20 pages'
  },
  {
    id: 'sam',
    name: 'Sam',
    initials: 'S',
    color: '#E76855',
    goal: 'Write one page'
  }
];

export const fixtureDays: FixtureDay[] = [
  {
    id: 'jul-28',
    weekday: 'Mon',
    day: '28',
    month: 'JULY',
    state: 'normal',
    members: [
      { memberId: 'emre', state: 'completed' },
      { memberId: 'sam', state: 'completed' }
    ]
  },
  {
    id: 'jul-29',
    weekday: 'Tue',
    day: '29',
    month: 'JULY',
    state: 'neutral',
    members: []
  },
  {
    id: 'jul-30',
    weekday: 'Wed',
    day: '30',
    month: 'JULY',
    state: 'frozen',
    members: [
      { memberId: 'emre', state: 'missed' },
      { memberId: 'sam', state: 'not-scheduled' }
    ]
  },
  {
    id: 'jul-31',
    weekday: 'Thu',
    day: '31',
    month: 'JULY',
    state: 'normal',
    members: [
      { memberId: 'emre', state: 'completed' },
      { memberId: 'sam', state: 'completed' }
    ]
  },
  {
    id: 'aug-1',
    weekday: 'Fri',
    day: '1',
    month: 'AUGUST',
    state: 'broken',
    members: [
      { memberId: 'emre', state: 'missed' },
      { memberId: 'sam', state: 'missed' }
    ]
  },
  {
    id: 'aug-2',
    weekday: 'Sat',
    day: '2',
    month: 'AUGUST',
    isToday: true,
    state: 'normal',
    members: [
      { memberId: 'emre', state: 'pending' },
      { memberId: 'sam', state: 'completed' }
    ]
  },
  {
    id: 'aug-3',
    weekday: 'Sun',
    day: '3',
    month: 'AUGUST',
    state: 'normal',
    members: [
      { memberId: 'emre', state: 'pending' },
      { memberId: 'sam', state: 'pending' }
    ]
  }
];
