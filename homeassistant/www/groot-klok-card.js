// Grote klok voor het Touchscreen-dashboard: cijfers schalen mee met de kaart.
class GrootKlokCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._render(); }
  set hass(hass) { this._lang = (hass && hass.locale && hass.locale.language) || "nl"; }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: 6, min_rows: 2 }; }
  connectedCallback() { this._tick(); }
  disconnectedCallback() { clearTimeout(this._t); }
  _render() {
    if (this._root) return;
    this._root = this.attachShadow({ mode: "open" });
    this._root.innerHTML = `
      <style>
        :host { display: block; height: 100%; }
        ha-card { height: 100%; box-sizing: border-box; display: flex; }
        .wrap { flex: 1; container-type: size; display: flex; flex-direction: column;
                align-items: center; justify-content: center; }
        .tijd { font-size: min(62cqh, 34cqw); font-weight: 500; line-height: 1;
                font-variant-numeric: tabular-nums; letter-spacing: -0.02em;
                color: var(--primary-text-color); }
        .datum { margin-top: 3cqh; font-size: min(11cqh, 6cqw);
                 color: var(--secondary-text-color); }
      </style>
      <ha-card><div class="wrap"><div class="tijd"></div><div class="datum"></div></div></ha-card>`;
  }
  _tick() {
    this._render();
    const nu = new Date(), lang = this._lang || "nl";
    this._root.querySelector(".tijd").textContent =
      nu.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit", hour12: false });
    const d = nu.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" });
    this._root.querySelector(".datum").textContent = d.charAt(0).toUpperCase() + d.slice(1);
    clearTimeout(this._t);
    this._t = setTimeout(() => this._tick(), 1000 * (60 - nu.getSeconds()) + 50);
  }
}
customElements.define("groot-klok-card", GrootKlokCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "groot-klok-card", name: "Grote klok", description: "Klok die meeschaalt met de kaart" });
