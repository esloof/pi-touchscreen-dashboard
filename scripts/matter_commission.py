"""Commission a Matter device to the Matter Server using a pairing code.

Get the code from the app of your current ecosystem (e.g. Alexa app ->
device -> Settings -> "Other assistants and apps"). The device keeps working
in that ecosystem as well (Matter multi-admin).

Usage (runs inside the matter-server container, which has aiohttp):
  docker exec -i matter-server python3 - <pairing-code> < scripts/matter_commission.py
"""
import asyncio
import sys

import aiohttp

URL = "ws://localhost:5580/ws"


async def main(code: str) -> None:
    async with aiohttp.ClientSession() as session:
        async with session.ws_connect(URL) as ws:
            info = await ws.receive_json()
            print("Matter Server", info.get("sdk_version"))
            await ws.send_json({
                "message_id": "1",
                "command": "commission_with_code",
                "args": {"code": code, "network_only": True},  # Wi-Fi/Ethernet device
            })
            while True:
                msg = await ws.receive_json(timeout=300)
                if msg.get("message_id") != "1":
                    continue
                if "error_code" in msg:
                    sys.exit(f"Failed: {msg.get('error_code')} {msg.get('details')}")
                print("Commissioned as node", msg["result"]["node_id"])
                return


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: matter_commission.py <pairing-code>")
    asyncio.run(main(sys.argv[1]))
