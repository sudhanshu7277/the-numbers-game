import { chineseYear, conductorTotal, digitSum } from '../../../../shared/loshu';
import { NUMBERS } from '../../lib/content';
import { nameTotal } from '../../../../shared/names';
import type { Reading } from './LoShuApp';

/** "27 → 2 + 7 = 9": shows each reduction until one digit is left. */
export function working(n: number): string {
  let s = String(n);
  while (n > 9) { const next = digitSum(n); s += ` → ${String(n).split('').join(' + ')} = ${next}`; n = next; }
  return s;
}

export default function NumberBand({ reading }: { reading: Reading }) {
  const { dob, driver, conductor, kua, nameNo, activeName } = reading;
  const cy = chineseYear(dob);
  const east = kua !== null && [1, 3, 4, 9].includes(kua);
  const cards = [
    { c: 'blue', title: 'Driver', alt: 'Mulank', n: driver, how: `Day ${working(dob.day)}`, text: NUMBERS[driver].driver, foot: `Ruled by ${NUMBERS[driver].planet}` },
    { c: 'red', title: 'Conductor', alt: 'Bhagyank', n: conductor, how: `Whole date adds to ${working(conductorTotal(dob))}`, text: NUMBERS[conductor].conductor, foot: `Ruled by ${NUMBERS[conductor].planet}` },
    { c: 'green', title: 'Kua', alt: 'Direction number', n: kua, how: kua ? `Year ${cy}${cy !== dob.year ? ' (born before Chinese New Year)' : ''}` : '',
      text: kua ? `${east ? 'East' : 'West'} group. Favourable directions are ${east ? 'north, south, east and south-east' : 'west, north-west, south-west and north-east'}.` : 'Choose female or male in the form to work this out.', foot: kua ? `Element: ${NUMBERS[kua].element.toLowerCase()}` : '' },
    { c: 'yellow', title: 'Name', alt: activeName || 'Chaldean', n: nameNo, how: nameNo ? `Letters add to ${working(nameTotal(activeName))}` : '',
      text: nameNo ? `Carries ${NUMBERS[nameNo].planet}: ${NUMBERS[nameNo].area.toLowerCase()}.` : 'Enter your name in English letters to work this out.', foot: nameNo ? 'See how it fits below' : '' },
  ];
  return (
    <section id="numbers" className="ls-band" aria-label="Your four numbers">
      {cards.map((k) => (
        <article key={k.title} className={`b-${k.c}`}>
          <h2>{k.title} <small>{k.alt}</small></h2>
          <strong key={String(k.n)}>{k.n ?? '–'}</strong>
          <div>
            {k.how && <p className="how">{k.how}</p>}
            <p>{k.text}</p>
            {k.foot && <p className="foot">{k.foot}</p>}
          </div>
        </article>
      ))}
    </section>
  );
}
