# A Raspberry Pi as a light switch: controlling Matter lights from a touchscreen

*Christmas afternoon 2026: an afternoon of tinkering with a Raspberry Pi 5, Home Assistant and an AI assistant in the terminal.*

![The dashboard on the 10-inch touchscreen](images/touchscreen-dashboard.png)

*See it in action: [watch the 20-second video on YouTube](https://www.youtube.com/shorts/TUBwDQ_zK5I).*

Next to my desk sits a Raspberry Pi 5 with a 10-inch touchscreen. That screen wasn't doing much. I control my
SwitchBot floor lamp with Alexa, but sometimes you just want a button. The goal: **a full-screen app on the
touchscreen to switch my lights on and off**, with the time and the weather alongside.

I let **Claude Code**, Anthropic's AI assistant that runs in the terminal, do most of the work. I gave instructions in
plain language, Claude ran the commands and kept my installation log up to date along the way.

## The hardware

- **Raspberry Pi 5** (8 GB), booting from an NVMe SSD
- **10.1-inch touchscreen**, 1280×800, via HDMI and USB touch
- **SwitchBot RGBICWW Floor Lamp**, a Wi-Fi Matter light
- **Amazon Echo Dot (6th generation)**, which the lamp was already paired with

## Step 1: pick your tools

My first question: should I use Claude from the command line, the VS Code extension or the desktop app? The answer:
it's the same Claude Code everywhere, only the packaging differs. I work in **VS Code with the Claude extension**, so I
can see the changes next to the code.

The first lesson came right at installation time: I had downloaded VS Code as an `x64` package. That doesn't run on a
Pi, which has an ARM processor. Instead, Claude installed the `arm64` package from the Raspberry Pi OS repository
(`sudo apt install code`), so updates come in automatically as well.

## Step 2: Alexa or Home Assistant?

Can you control your lights through Alexa from the Pi? Not really: Amazon offers no local API, only cloud workarounds
that break regularly. The smart alternative is **Matter multi-admin**. A Matter device can be paired with several
systems at the same time. In the Alexa app you request a pairing code for the light under *Other assistants and apps*,
and use it to add the light to a second system. Alexa keeps working as before.

That second system became **Home Assistant**, which was already running in Docker on the Pi. Next to it came the
**Matter Server**: a separate container that handles the Matter communication. Both run on the host network, because
Matter needs IPv6 and mDNS on the local network.

Normally you pair a Matter device with Home Assistant through the phone app. That wasn't needed here: Claude sent the
pairing code straight to the Matter Server's websocket API. A few seconds later:

```
OK node_id: 1 available: True
vendor SwitchBot
product SwitchBot RGBICWW Floor Lamp
```

## Step 3: build my own app or use a Home Assistant dashboard?

My original plan was a custom app. But Home Assistant already has everything you need: tiles with brightness
sliders, weather cards, clocks. So it became a **Home Assistant dashboard**, built entirely by Claude through the API
and tuned to my screen's 1280×800 resolution:

- **Left:** a big clock with the date, and the weather with a five-day forecast
- **Right:** the floor lamp and an Elgato light with brightness sliders, and an *All off* button

## Step 4: a clock that's actually big

Home Assistant's built-in clock card gets taller when you make it bigger, but the digits don't grow along with it.
So Claude wrote a custom card of a few dozen lines of JavaScript: `big-clock-card`. The trick is **CSS container
queries**: the font size is a percentage of the card's height and width.

```css
.wrap { container-type: size; }
.time { font-size: min(62cqh, 34cqw); }
```

However large you make the card on the dashboard, the time always fills it nicely.

## Step 5: kiosk mode

The easiest way to get an "app in the foreground" on a Pi is Chromium in **kiosk mode**: full screen, no address bar.
The [kiosk-mode](https://github.com/NemesisRE/kiosk-mode) plugin also hides Home Assistant's header and sidebar. A
small script waits after boot until Home Assistant is reachable and then starts Chromium. It's launched from the
autostart of labwc, the Wayland desktop of Raspberry Pi OS.

Two things I ran into:

1. **Forgotten password.** I had created the Home Assistant account a month earlier. Claude reset the password with
   `hass --script auth change_password`, after briefly stopping Home Assistant.
2. **No back button.** On the login screen I accidentally tapped the logo, and suddenly the Home Assistant website
   filled my Pi's screen, with no way back. The fix: the script runs through `lwrespawn`. Close Chromium (**Alt+F4**)
   and it restarts on the dashboard within a few seconds.

## The result

One afternoon later there's a light switch next to my desk with a big clock and the weather for Papendrecht. The
lights respond instantly, and they still work through Alexa too.

What I learned:

- **Matter multi-admin is the key.** You don't have to choose between Alexa and Home Assistant.
- **Start with what's already there.** A Home Assistant dashboard was quicker and better looking than a custom app.
- **An AI assistant in the terminal is ideal for jobs like this.** Docker, YAML, APIs and a bit of JavaScript: Claude
  did the work, I only had to provide the pairing code and the access token. Every step is neatly recorded in my log
  as well.

## Build it yourself?

All the code is on GitHub: [pi-touchscreen-dashboard](https://github.com/esloof/pi-touchscreen-dashboard).
There you'll find the Docker Compose configuration, the clock card, the dashboard and the scripts to pair a Matter
light and start the kiosk.
