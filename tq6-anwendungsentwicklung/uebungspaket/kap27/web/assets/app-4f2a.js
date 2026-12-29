fetch("/api/ip").then((a) => a.json()).then((d) => {
  document.querySelector("#stand").textContent = `Sie kommen von ${d.ip} über ${d.proto}.`;
});
