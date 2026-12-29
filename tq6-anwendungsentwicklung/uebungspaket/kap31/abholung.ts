export function fruehesteAbholung(jetzt: Date, geschlossen = new Set<string>()) {
  const tag = new Date(jetzt);
  tag.setDate(tag.getDate() + (jetzt.getHours() < 16 ? 1 : 2));
  while (tag.getDay() === 0 || geschlossen.has(datum(tag))) {
    tag.setDate(tag.getDate() + 1);
  }
  return datum(tag);                              // "2030-12-16"
}

const datum = (d: Date) => [
  d.getFullYear(),
  String(d.getMonth() + 1).padStart(2, "0"),
  String(d.getDate()).padStart(2, "0"),
].join("-");
