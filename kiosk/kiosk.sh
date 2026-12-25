#!/bin/bash
# Start Chromium full screen (kiosk mode) on the Home Assistant dashboard.
# Usage:  HA_URL=http://<pi-ip-address>:8123 ./kiosk.sh
HA_URL="${HA_URL:-http://localhost:8123}"
URL="$HA_URL/touch-screen/home"

# wait until Home Assistant responds (max. 3 minutes)
for i in $(seq 1 90); do
  curl -s -o /dev/null --max-time 2 "$HA_URL/" && break
  sleep 2
done

exec chromium --kiosk "$URL" \
  --user-data-dir="$HOME/.config/chromium-kiosk" \
  --ozone-platform=wayland \
  --noerrdialogs --disable-infobars --no-first-run \
  --disable-session-crashed-bubble --disable-features=Translate \
  --password-store=basic --check-for-update-interval=31536000
