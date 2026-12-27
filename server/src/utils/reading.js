import { DIGITS, buildGrid, conductorOf, driverOf, kuaOf } from "../../../shared/loshu.js";
import { nameNumber, nameTotal, verdictFor } from "../../../shared/names.js";

const PLANES = {
  mental: [4, 9, 2], emotional: [3, 5, 7], practical: [8, 1, 6],
  thought: [4, 3, 8], will: [9, 5, 1], action: [2, 7, 6],
  golden: [4, 5, 6], silver: [2, 5, 8],
};

/** The stored numbers for a profile. The chosen spelling, if any, is the one in use. */
export function computeNumbers({ name, chosenName, dob, gender, settings }) {
  const date = { day: dob.day, month: dob.month, year: dob.year };
  const driver = driverOf(date);
  const conductor = conductorOf(date);
  const kua = gender ? kuaOf(date, gender) : null;
  const own = nameNumber(name || "");
  const chosen = chosenName ? nameNumber(chosenName) : null;
  const active = chosen ?? own;
  const grid = buildGrid(date, {
    kua, name: active, countKua: !!settings?.countKua, countName: !!settings?.countName,
  });
  return {
    driver, conductor, kua,
    nameTotal: nameTotal(name || ""), nameNumber: own,
    chosenNameTotal: chosen ? nameTotal(chosenName) : null, chosenNameNumber: chosen,
    nameFit: active ? verdictFor(active, driver, conductor) : null,
    counts: DIGITS.map((d) => grid.counts[d]),
    missing: grid.missing,
    completePlanes: Object.keys(PLANES).filter((p) => PLANES[p].every((d) => grid.counts[d] > 0)),
  };
}
