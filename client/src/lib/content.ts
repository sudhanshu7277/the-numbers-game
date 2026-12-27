import type { Digit } from '../../../shared/loshu';

export interface NumberInfo {
  planet: string; day: string; element: string; direction: string; area: string;
  driver: string; conductor: string; one: string; many: string; missing: string; habit: string; year: string;
}

export const NUMBERS: Record<Digit, NumberInfo> = {
  1: {
    planet: 'Sun', day: 'Sunday', element: 'Water', direction: 'North', area: 'Career and voice',
    driver: 'You like to go first. Independent, proud of your work, and happiest when the decision is yours.',
    conductor: 'Life keeps asking you to lead, to start things and put your name on them.',
    one: 'You can speak up, though feelings may take longer to put into words.',
    many: 'Strong self-expression. Watch for talking past people when it matters most.',
    missing: 'Saying what you want can feel harder than doing the work itself.',
    habit: 'Speak early in one conversation a day. Get some morning light on Sundays.',
    year: 'A fresh nine-year cycle. Start the thing, move, introduce yourself.',
  },
  2: {
    planet: 'Moon', day: 'Monday', element: 'Earth', direction: 'South-west', area: 'Relationships and intuition',
    driver: 'You read the room before you speak. Gentle, imaginative, and steadier with good company.',
    conductor: 'Your path runs through partnership: you go further with someone than alone.',
    one: 'Good instincts about people. You usually sense a mood before it is named.',
    many: 'Very sensitive. Take time to separate your own feelings from other people’s.',
    missing: 'You may miss hints, or brush past feelings, yours included.',
    habit: 'Ask one more question before you give advice. Keep Monday evenings for someone close.',
    year: 'Slow growth. Partnerships, patience and details matter more than speed.',
  },
  3: {
    planet: 'Jupiter', day: 'Thursday', element: 'Wood', direction: 'East', area: 'Learning and family',
    driver: 'You learn, then teach. Disciplined, principled, and quick with ideas.',
    conductor: 'You grow by sharing what you know: teaching, writing, guiding.',
    one: 'A clear memory and an optimistic streak.',
    many: 'A busy imagination. Write ideas down so they stop circling.',
    missing: 'Confidence and focus may come and go, and ideas can stay in your head.',
    habit: 'Read or write for ten minutes a day. Make Thursday your study day.',
    year: 'Expression and company. Create, publish, travel, be seen.',
  },
  4: {
    planet: 'Rahu', day: 'Saturday', element: 'Wood', direction: 'South-east', area: 'Order and wealth',
    driver: 'You see it differently. Practical, unconventional, and hard to push around.',
    conductor: 'You are here to build structure, often by breaking an old one first.',
    one: 'You are practical and like things done properly.',
    many: 'Very hands-on. Leave some room for rest and for the bigger picture.',
    missing: 'Routine and tidiness may slip, and plans can stay loose.',
    habit: 'Fix one time in the day for one task. Clear one small surface every Saturday.',
    year: 'Foundations. Steady work, paperwork, health, home.',
  },
  5: {
    planet: 'Mercury', day: 'Wednesday', element: 'Earth', direction: 'Centre', area: 'Balance and communication',
    driver: 'Quick, adaptable, good with words and with money. You need variety.',
    conductor: 'Change is your road. You do well where things move fast.',
    one: 'Balanced. You can usually see both sides and stay steady.',
    many: 'Lots of drive and restlessness. Pause before big yeses.',
    missing: 'The centre is open: setting goals and staying motivated takes extra effort.',
    habit: 'Write down one goal for the week every Wednesday and check it on Sunday.',
    year: 'Movement and change. Say yes to variety, but read the fine print.',
  },
  6: {
    planet: 'Venus', day: 'Friday', element: 'Metal', direction: 'North-west', area: 'Home and helpful people',
    driver: 'Warm, tasteful, drawn to beauty and comfort. People come to you for care.',
    conductor: 'Responsibility and love are the theme: home, craft, looking after people.',
    one: 'You care about home and have an eye for how things look.',
    many: 'Protective, sometimes too much. Let people carry their own share.',
    missing: 'You may keep feelings private and find it hard to ask for help.',
    habit: 'Thank or help one person a week without being asked. Fridays suit it.',
    year: 'Home, love and duty. Repair, decorate, commit.',
  },
  7: {
    planet: 'Ketu', day: 'Tuesday', element: 'Metal', direction: 'West', area: 'Insight and creativity',
    driver: 'You look beneath the surface. Private, analytical, happy with your own thoughts.',
    conductor: 'You learn from experience more than instruction, and end up wise for it.',
    one: 'You learn through setbacks and come out wiser.',
    many: 'Deep and inward. Keep a friend close enough to interrupt you.',
    missing: 'Quiet reflection may not come naturally, and planning can feel dull.',
    habit: 'Ten minutes a day without a screen: walk, sit, or draw.',
    year: 'Look inward. Study, rest, fewer people, better questions.',
  },
  8: {
    planet: 'Saturn', day: 'Saturday', element: 'Earth', direction: 'North-east', area: 'Discipline and knowledge',
    driver: 'Patient, serious, built for the long haul. Rewards come late and stay.',
    conductor: 'You are tested first and trusted later, usually with something large.',
    one: 'Careful and thorough, with an eye for detail.',
    many: 'Rigorous, and restless when things feel unfinished. Aim for done.',
    missing: 'Money details and follow-through may need a system.',
    habit: 'Look at your spending once a week. Finish one small thing before starting the next.',
    year: 'Results. Money, authority, and the consequences of earlier work.',
  },
  9: {
    planet: 'Mars', day: 'Tuesday', element: 'Fire', direction: 'South', area: 'Energy and recognition',
    driver: 'Direct and energetic, generous underneath. You would rather act than wait.',
    conductor: 'You are drawn to causes bigger than yourself, and to finishing what others began.',
    one: 'Ambition with a conscience. Common for anyone born in the 1900s.',
    many: 'Big ideals. Bring them down to one next step.',
    missing: 'Drive and visibility may need a push. Common for anyone born from 2000 on.',
    habit: 'Move your body three times a week. Do the thing you are avoiding first on Tuesdays.',
    year: 'Completion. Finish, forgive, clear out, and make room.',
  },
};

export interface Plane { name: string; digits: [Digit, Digit, Digit]; about: string }
export const PLANES: Plane[] = [
  { name: 'Mental plane', digits: [4, 9, 2], about: 'Memory, analysis and clear thinking.' },
  { name: 'Emotional plane', digits: [3, 5, 7], about: 'Feeling, intuition and inner balance.' },
  { name: 'Practical plane', digits: [8, 1, 6], about: 'Getting things done and earning from them.' },
  { name: 'Thought plane', digits: [4, 3, 8], about: 'Having ideas and planning how to use them.' },
  { name: 'Will plane', digits: [9, 5, 1], about: 'Determination, and staying with it.' },
  { name: 'Action plane', digits: [2, 7, 6], about: 'Turning a thought into a deed.' },
  { name: 'Golden yog', digits: [4, 5, 6], about: 'The diagonal of name, fame and money.' },
  { name: 'Silver yog', digits: [2, 5, 8], about: 'The diagonal of property and security.' },
];

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];
