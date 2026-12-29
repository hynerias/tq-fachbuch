const brett = document.querySelector("#backtag");
const meldung = document.querySelector("#meldung");   // hat role="status"
let gezogen = null;

brett.addEventListener("dragstart", (e) => { gezogen = e.target.closest("li"); });
brett.addEventListener("dragover", (e) => e.preventDefault());   // Ablegen erlauben
brett.addEventListener("drop", (e) => {
  e.preventDefault();
  const ziel = e.target.closest("li");
  if (gezogen && ziel && ziel !== gezogen) ziel.before(gezogen);
  gezogen = null;
});

brett.addEventListener("click", (e) => {
  const knopf = e.target.closest("button[data-richtung=hoch]");
  if (!knopf) return;
  const zeile = knopf.closest("li");
  zeile.previousElementSibling?.before(zeile);
  knopf.focus();
  const platz = [...brett.children].indexOf(zeile) + 1;
  meldung.textContent = `Jetzt an Platz ${platz} von ${brett.children.length}.`;
});
