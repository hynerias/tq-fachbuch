const knopf = document.querySelector("#knopf");
const flaeche = document.querySelector("#flaeche");
const einstellungen = {
  type: "bar",
  data: {
    labels: ["Buxtehude", "Stade", "Jork"],
    datasets: [{ label: "Umsatz in Prozent", data: [41, 33, 26], backgroundColor: "#7a3e12" }],
  },
};
const zeichneUmsatz = () => { knopf.disabled = true; };

knopf.onclick = async () => {
  const { default: Chart } = await import("chart.js/auto");
  zeichneUmsatz(new Chart(flaeche, einstellungen));
};
