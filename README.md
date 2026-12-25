# Raspberry Pi touchscreen dashboard for Matter lights

A full-screen Home Assistant dashboard on a Raspberry Pi 5 with a 10.1-inch touchscreen (1280×800):
a big clock, the weather and touch buttons for Matter lights. The lights keep working in Alexa as well (Matter multi-admin).

![The dashboard on the touchscreen](images/touchscreen-dashboard.png)

**See it in action** (20-second video on YouTube):

[![Watch the video: switching a Matter light from the touchscreen](images/video-thumbnail.jpg)](https://www.youtube.com/shorts/TUBwDQ_zK5I)

The story behind this project is in [BLOG.md](BLOG.md).

## What's inside

| Path | What |
|---|---|
| `docker-compose.yml` | Home Assistant + Matter Server (host network, arm64) |
| `homeassistant/www/big-clock-card.js` | Custom clock card whose time and date scale with the card size |
| `homeassistant/dashboards/touchscreen.yaml` | The dashboard layout (sections view, 2 columns) |
| `scripts/matter_commission.py` | Commission a Matter device with a pairing code, no phone app needed |
| `scripts/push_dashboard.py` | Push the dashboard + resources to Home Assistant via the websocket API |
| `kiosk/kiosk.sh` | Start Chromium in kiosk mode as soon as Home Assistant is reachable |
| `kiosk/labwc-autostart.example` | Start automatically at login (Raspberry Pi OS, labwc/Wayland) |

## Requirements

- Raspberry Pi 5 running Raspberry Pi OS (Debian 13 "trixie", 64-bit, labwc desktop)
- Docker with Compose
- A touchscreen (here 1280×800 via HDMI + USB touch)
- Wi-Fi Matter lights (here a SwitchBot RGBICWW Floor Lamp), currently paired with e.g. Alexa

## Installation

**1. Start the containers**

```bash
git clone https://github.com/esloof/pi-touchscreen-dashboard.git
cd pi-touchscreen-dashboard
mkdir -p config/homeassistant config/matter-server
docker compose up -d
```

Open `http://<pi-ip-address>:8123`, create an account and add the **Matter** integration
(address `ws://localhost:5580/ws`).

**2. Pair the light (multi-admin)**

Get a pairing code in the Alexa app: light → Settings → *Other assistants and apps*. Then:

```bash
docker exec -i matter-server python3 - <pairing-code> < scripts/matter_commission.py
```

The light then shows up as `light.*` in Home Assistant.

**3. Install the cards**

```bash
cp homeassistant/www/big-clock-card.js config/homeassistant/www/
curl -L -o config/homeassistant/www/kiosk-mode.js \
  https://github.com/NemesisRE/kiosk-mode/releases/download/v16.1.0/kiosk-mode.js
```

**4. Push the dashboard**

Change the `entity_id`s in `homeassistant/dashboards/touchscreen.yaml` to your own lights. Create a
*long-lived access token* in Home Assistant (profile → Security) and push the dashboard:

```bash
docker cp homeassistant/dashboards/touchscreen.yaml homeassistant:/tmp/touchscreen.yaml
docker exec -i -e HA_TOKEN="<token>" homeassistant python3 - /tmp/touchscreen.yaml < scripts/push_dashboard.py
```

The script also registers both cards as dashboard resources.

**5. Kiosk mode**

```bash
echo "/usr/bin/lwrespawn $PWD/kiosk/kiosk.sh &" >> ~/.config/labwc/autostart
```

The first time, log in on the touchscreen with *Keep me logged in* checked. Stuck somewhere (kiosk mode has no back
button)? **Alt+F4** closes Chromium and `lwrespawn` immediately restarts it on the dashboard. Add `?disable_km` to the
URL to temporarily bring back the Home Assistant header and sidebar.

## Using the big clock in another dashboard

```yaml
type: custom:big-clock-card
grid_options:
  columns: 12
  rows: 7
```

The digits scale with the card's height and width using CSS container queries.

## License

MIT, see [LICENSE](LICENSE).
