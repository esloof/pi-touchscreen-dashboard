// Big clock card for Home Assistant: time and date scale with the size of the card.
// Usage:  type: custom:big-clock-card
class BigClockCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._render(); }
  set hass(hass) { this._lang = (hass && hass.locale && hass.locale.language) || navigator.language || "en"; }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: 6, min_rows: 2 }; }
  connectedCallback() { this._tick(); }
  disconnectedCallback() { clearTimeout(this._timer); }
  _render() {
    if (this._root) return;
    this._root = this.attachShadow({ mode: "open" });
    this._root.innerHTML = `
      <style>
        :host { display: block; height: 100%; }
        ha-card { height: 100%; box-sizing: border-box; display: flex; }
        .wrap { flex: 1; container-type: size; display: flex; flex-direction: column;
                align-items: center; justify-content: center; }
        .time { font-size: min(62cqh, 34cqw); font-weight: 500; line-height: 1;
                font-variant-numeric: tabular-nums; letter-spacing: -0.02em;
                color: var(--primary-text-color); }
        .date { margin-top: 3cqh; font-size: min(11cqh, 6cqw);
                color: var(--secondary-text-color); }
      </style>
      <ha-card><div class="wrap"><div class="time"></div><div class="date"></div></div></ha-card>`;
  }
  _tick() {
    this._render();
    const now = new Date(), lang = this._lang || navigator.language || "en";
    this._root.querySelector(".time").textContent =
      now.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit", hour12: false });
    const d = now.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" });
    this._root.querySelector(".date").textContent = d.charAt(0).toUpperCase() + d.slice(1);
    // update right after the next full minute
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._tick(), 1000 * (60 - now.getSeconds()) + 50);
  }
}
customElements.define("big-clock-card", BigClockCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "big-clock-card", name: "Big clock", description: "Clock that scales with the card size" });
