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

export interface Plane {
  name: string; digits: [Digit, Digit, Digit]; shape: string; about: string;
  /** Read out when all three numbers are present. */
  reading: string;
}
export const PLANES: Plane[] = [
  {
    name: 'Mental plane', digits: [4, 9, 2], shape: 'Straight line, top row', about: 'Memory, analysis and clear thinking.',
    reading: 'Your mind is the strongest tool you have. 4 puts things in order, 9 gives them a purpose, and 2 picks up what others leave unsaid, so you tend to understand a situation before most people have finished describing it. You remember well and plan well. The risk is living in your head: thinking can start to feel like progress. Give each good idea a first step and a date.',
  },
  {
    name: 'Emotional plane', digits: [3, 5, 7], shape: 'Straight line, middle row', about: 'Feeling, intuition and inner balance.',
    reading: 'You feel things fully and still find your footing. 3 brings warmth and imagination, 5 keeps you steady at the centre, and 7 looks for the meaning underneath. People often open up to you because you listen without panicking. This line is also linked with a spiritual or creative side. Watch that you don’t carry everyone else’s weather as your own, and take quiet time before you are tired, not after.',
  },
  {
    name: 'Practical plane', digits: [8, 1, 6], shape: 'Straight line, bottom row', about: 'Getting things done and earning from them.',
    reading: 'You make things real. 8 brings discipline, 1 brings the push to begin, and 6 brings care for comfort and quality, so you are at your best with something to build, run or improve. Tradition reads this as a good line for work, business and earning through your own effort. Its shadow is measuring your worth by what you finished today. Leave room for things that have no result to show.',
  },
  {
    name: 'Thought plane', digits: [4, 3, 8], shape: 'Straight line, left column', about: 'Having ideas and planning how to use them.',
    reading: 'You are a planner with imagination. 3 has the idea, 4 gives it a structure, and 8 has the patience to see the long game. You often notice what will go wrong before it does, which makes you the person others want in the room at the start of something. The trap is polishing the plan for too long. Share it while it is still a little rough, and let other people improve it.',
  },
  {
    name: 'Will plane', digits: [9, 5, 1], shape: 'Straight line, centre column', about: 'Determination, and staying with it.',
    reading: 'Once you decide, you are hard to stop. 1 sets the direction, 5 adapts when the road changes, and 9 supplies the fire to finish. This is the line of determination, and it often shows in people who recover from setbacks faster than anyone expected. The same strength can turn into stubbornness. Check now and then that the goal is still one you want, and not just one you refuse to drop.',
  },
  {
    name: 'Action plane', digits: [2, 7, 6], shape: 'Straight line, right column', about: 'Turning a thought into a deed.',
    reading: 'You learn by doing. 2 senses the right moment, 7 draws on experience, and 6 acts out of care for the people involved, so you would rather try something and adjust than discuss it for a week. Others see energy and follow-through. The lesson of this line is timing: some things need a pause first. When a choice affects someone else, ask them before you move.',
  },
  {
    name: 'Golden yog', digits: [4, 5, 6], shape: 'Diagonal line, top left to bottom right', about: 'The diagonal of name, fame and money.',
    reading: 'This diagonal is one of the most prized in the grid, traditionally read as a promise of name, fame and prosperity. 4 builds the base, 5 brings the right people and opportunities, and 6 adds charm and good taste, so your effort tends to get noticed. It is a tailwind, not a guarantee: it rewards work you have already put in. Stay generous when things go well, and keep the habits that got you there.',
  },
  {
    name: 'Silver yog', digits: [2, 5, 8], shape: 'Diagonal line, top right to bottom left', about: 'The diagonal of property and security.',
    reading: 'This diagonal is traditionally linked with land, property and lasting security. 2 is patient, 5 stays balanced and 8 thinks in years, so you tend to build slowly and keep what you build. People rely on you because you are still there when the excitement has passed. Your caution protects you, but it can also cost you a good chance. Decide in advance what a sensible risk looks like, so you can say yes to one.',
  },
];

/** What a number means when two or more complete lines meet on it. */
export const CROSSINGS: Record<Digit, string> = {
  1: 'Your voice is the meeting point. Willpower and practical effort both come out through how you speak up and put your name to things, so staying quiet costs you more than it costs most people.',
  2: 'Sensitivity is the meeting point. You read people first and then think or act, which makes your instincts worth trusting. When something feels wrong, stop and look before you argue yourself out of it.',
  3: 'Learning is the meeting point. Ideas and feelings feed each other here, so you explain things in a way people remember. Teaching, writing or guiding others is where these lines earn their keep.',
  4: 'Order is the meeting point. Clear thinking and patient planning start from the same place, so a tidy system frees you more than it limits you. When life feels stuck, begin by sorting out one small corner of it.',
  5: 'Balance is the meeting point, and this is the centre of the whole grid. The strengths of these lines can reach each other easily, which helps you recover and adapt. Protect your routine and rest, because when the centre wobbles, everything connected to it does too.',
  6: 'Care is the meeting point. What you do and what you earn are tied to home and the people you love, so work that helps someone will always hold you longer than work that only pays.',
  7: 'Experience is the meeting point. You understand something fully once you have lived it, and your feelings and actions both learn from that. Look back honestly now and then, because your past is your best adviser.',
  8: 'Patience is the meeting point. Planning and doing meet in steady effort, so your results tend to arrive later and last longer. Judge yourself by the year, not by the week.',
  9: 'Purpose is the meeting point. Your thinking and your willpower catch fire from the same source, so you do your best work for something bigger than yourself. Without a cause, the same energy turns restless.',
};

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];
