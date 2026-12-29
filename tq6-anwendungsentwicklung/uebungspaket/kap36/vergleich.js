import { alt, neu } from "./preis.js";

let faelle = 0;
const anders = [];
for (let art = 1; art <= 3; art++)
  for (let menge = 1; menge <= 20; menge++)
    for (let schrift = 0; schrift < 2; schrift++)
      for (let tag = 0; tag < 7; tag++) {
        faelle++;
        const a = alt(art, menge, schrift, tag), n = neu(art, menge, schrift, tag);
        if (a !== n) anders.push([art, menge, schrift, tag, a, n]);
      }
console.log(faelle, anders.length, anders[0]);
// 840 56 [ 1, 3, 0, 0, 99.46, 99.47 ]
