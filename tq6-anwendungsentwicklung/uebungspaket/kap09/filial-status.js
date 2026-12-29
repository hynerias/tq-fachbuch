class FilialStatus extends HTMLElement {
  connectedCallback() {                       // Element kommt auf die Seite
    this.uhr = setInterval(() => this.zeigen(), 60_000);
    this.zeigen();
  }
  disconnectedCallback() {                    // Element wird entfernt
    clearInterval(this.uhr);
  }
  zeigen() {
    const jetzt = new Date().toTimeString().slice(0, 5);
    const offen = jetzt < this.getAttribute("bis");
    const wort = offen ? "geöffnet" : "geschlossen";
    this.textContent = `${this.getAttribute("filiale")}: ${wort}`;
  }
}
customElements.define("filial-status", FilialStatus);
