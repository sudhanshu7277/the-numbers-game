const ROWS: [string, string][] = [
  ['Driver', 'The day of birth, reduced to one digit. Also called Mulank.'],
  ['Conductor', 'Every digit of the full date added and reduced. Also called Bhagyank. 11, 22 and 33 are reduced too.'],
  ['The grid', 'All non-zero digits of the date, plus the conductor, plus the driver when the day has two digits, plus your Kua and name numbers. Some teachers leave Kua and name out.'],
  ['Kua', 'From the last two digits of the year. Women add 5 (6 from 2000), men subtract from 10 (9 from 2000). A 5 becomes 8 for women and 2 for men. Births before Chinese New Year use the previous year.'],
  ['Name', 'Chaldean letter values, 1 to 8, added across the full name. Two-digit totals up to 52 follow Cheiro’s compound numbers.'],
  ['Spelling suggestions', 'Same-sound changes only: doubled letters, a for aa, i for ee, and so on. They are ranked by fit with the driver and conductor, then by whether they bring in a missing number, then by total, then by how small the change is.'],
  ['Friendly and clashing', 'Teachers publish slightly different tables. This uses the common Indian one. Sources disagree on 4 and 8 together, so those pairs are treated as neutral and never recommended.'],
  ['Personal year', 'Birth day, birth month and the calendar year, added and reduced.'],
];
export default function Method() {
  return (
    <footer className="ls-sec ls-method">
      <h2>How this is worked out</h2>
      <dl>{ROWS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      <p className="ls-quiet">Numerology is a tradition for reflection. It has no scientific backing, so don’t base health, money or legal decisions on it.</p>
    </footer>
  );
}
