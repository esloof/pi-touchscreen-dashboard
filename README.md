# Raspberry Pi touchscreen-dashboard voor Matter-lampen

Een schermvullend Home Assistant-dashboard op een Raspberry Pi 5 met een 10,1-inch touchscreen (1280×800):
grote klok, weer en aanraakknoppen voor Matter-lampen. De lampen blijven ook gewoon in Alexa werken (Matter multi-admin).

![Het dashboard op het touchscreen](images/touchscreen-dashboard.png)

Het verhaal achter dit project staat in [BLOG.md](BLOG.md).

## Wat zit erin

| Pad | Wat |
|---|---|
| `docker-compose.yml` | Home Assistant + Matter Server (host-netwerk, arm64) |
| `homeassistant/www/groot-klok-card.js` | Eigen klokkaart waarvan tijd en datum meeschalen met de kaartgrootte |
| `homeassistant/dashboards/touchscreen.yaml` | De dashboardindeling (sections-weergave, 2 kolommen) |
| `scripts/matter_commission.py` | Matter-apparaat koppelen met een koppelcode, zonder telefoon-app |
| `scripts/push_dashboard.py` | Dashboard + resources in Home Assistant zetten via de websocket-API |
| `kiosk/kiosk.sh` | Chromium in kioskmodus starten zodra Home Assistant bereikbaar is |
| `kiosk/labwc-autostart.example` | Automatisch starten bij inloggen (Raspberry Pi OS, labwc/Wayland) |

## Benodigd

- Raspberry Pi 5 met Raspberry Pi OS (Debian 13 "trixie", 64-bit, labwc-bureaublad)
- Docker met Compose
- Een touchscreen (hier 1280×800 via HDMI + USB-touch)
- Matter-lampen via wifi (hier een SwitchBot RGBICWW Floor Lamp), nu gekoppeld aan bijvoorbeeld Alexa

## Installatie

**1. Containers starten**

```bash
git clone https://github.com/esloof/pi-touchscreen-dashboard.git
cd pi-touchscreen-dashboard
mkdir -p config/homeassistant config/matter-server
docker compose up -d
```

Open `http://<ip-van-de-pi>:8123`, maak een account aan en voeg de integratie **Matter** toe
(adres `ws://localhost:5580/ws`).

**2. Lamp koppelen (multi-admin)**

Vraag in de Alexa-app een koppelcode op: lamp → Instellingen → *Andere assistenten en apps*. Dan:

```bash
docker exec -i matter-server python3 - <koppelcode> < scripts/matter_commission.py
```

De lamp verschijnt daarna als `light.*` in Home Assistant.

**3. Kaarten installeren**

```bash
cp homeassistant/www/groot-klok-card.js config/homeassistant/www/
curl -L -o config/homeassistant/www/kiosk-mode.js \
  https://github.com/NemesisRE/kiosk-mode/releases/download/v16.1.0/kiosk-mode.js
```

**4. Dashboard plaatsen**

Pas in `homeassistant/dashboards/touchscreen.yaml` de `entity_id`'s aan naar je eigen lampen. Maak in Home Assistant een
*langlevend toegangstoken* (profiel → Beveiliging) en zet het dashboard erin:

```bash
docker cp homeassistant/dashboards/touchscreen.yaml homeassistant:/tmp/touchscreen.yaml
docker exec -i -e HA_TOKEN="<token>" homeassistant python3 - /tmp/touchscreen.yaml < scripts/push_dashboard.py
```

Het script registreert ook de twee kaarten als resource.

**5. Kioskmodus**

```bash
echo "/usr/bin/lwrespawn $PWD/kiosk/kiosk.sh &" >> ~/.config/labwc/autostart
```

Log de eerste keer op het touchscreen in met *Ingelogd blijven* aangevinkt. Zit je vast (geen terugknop in kioskmodus)?
**Alt+F4** sluit Chromium en `lwrespawn` start het direct opnieuw op het dashboard. Voeg `?disable_km` aan de URL toe
om de menubalk van Home Assistant tijdelijk terug te krijgen.

## Grote klok gebruiken in een ander dashboard

```yaml
type: custom:groot-klok-card
grid_options:
  columns: 12
  rows: 7
```

De cijfers schalen met CSS container queries mee met de hoogte en breedte van de kaart.

## Licentie

MIT, zie [LICENSE](LICENSE).
