"""Zet het dashboard (YAML) in Home Assistant via de websocket-API.

Maakt het dashboard 'touch-screen' aan als het nog niet bestaat, registreert de
resources (grote klok + kiosk-mode) en slaat de configuratie op.

Gebruik: draai het in de homeassistant-container (die heeft aiohttp en PyYAML):
  docker cp homeassistant/dashboards/touchscreen.yaml homeassistant:/tmp/touchscreen.yaml
  docker exec -i -e HA_TOKEN="<langlevend token>" homeassistant \
      python3 - /tmp/touchscreen.yaml < scripts/push_dashboard.py
"""
import asyncio
import os
import sys

import aiohttp
import yaml

HA_URL = os.environ.get("HA_URL", "ws://localhost:8123")
TOKEN = os.environ["HA_TOKEN"]
URL_PATH = "touch-screen"
RESOURCES = ["/local/groot-klok-card.js?v=1", "/local/kiosk-mode.js?v=16.1.0"]


async def main(path: str) -> None:
    with open(path, encoding="utf-8") as f:
        config = yaml.safe_load(f)
    async with aiohttp.ClientSession() as session:
        async with session.ws_connect(f"{HA_URL}/api/websocket") as ws:
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": TOKEN})
            if (await ws.receive_json())["type"] != "auth_ok":
                sys.exit("Inloggen mislukt: controleer HA_TOKEN")
            msg_id = 0

            async def call(msg: dict) -> dict:
                nonlocal msg_id
                msg_id += 1
                msg["id"] = msg_id
                await ws.send_json(msg)
                while True:
                    reply = await ws.receive_json()
                    if reply.get("id") == msg_id:
                        return reply

            existing = (await call({"type": "lovelace/resources"}))["result"]
            for url in RESOURCES:
                name = url.split("?")[0]
                if not any(name in r["url"] for r in existing):
                    await call({"type": "lovelace/resources/create", "res_type": "module", "url": url})

            dashboards = (await call({"type": "lovelace/dashboards/list"}))["result"]
            if not any(d["url_path"] == URL_PATH for d in dashboards):
                await call({"type": "lovelace/dashboards/create", "url_path": URL_PATH,
                            "title": config.get("title", "Touchscreen"), "icon": "mdi:gesture-tap",
                            "show_in_sidebar": True, "require_admin": False, "mode": "storage"})

            result = await call({"type": "lovelace/config/save", "url_path": URL_PATH, "config": config})
            print("Opgeslagen" if result["success"] else f"Fout: {result.get('error')}")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "homeassistant/dashboards/touchscreen.yaml"))
