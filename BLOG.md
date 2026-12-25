# Een Raspberry Pi als lichtknop: Matter-lampen bedienen via een touchscreen

*Kerstmiddag 2026: een middag knutselen met een Raspberry Pi 5, Home Assistant en een AI-assistent in de terminal.*

![Het dashboard op het 10-inch touchscreen](images/touchscreen-dashboard.png)

Naast mijn bureau staat een Raspberry Pi 5 met een 10-inch touchscreen. Dat scherm deed eigenlijk niets. Mijn
SwitchBot-vloerlamp bedien ik met Alexa, maar soms wil je gewoon een knop. Het doel: **een schermvullende app op
het touchscreen waarmee ik mijn lampen aan en uit zet**, met de tijd en het weer erbij.

Ik heb het grootste deel van het werk laten doen door **Claude Code**, de AI-assistent van Anthropic die in de
terminal draait. Ik gaf de opdrachten in gewoon Nederlands, Claude voerde de commando's uit en hield onderweg mijn
installatielogboek bij.

## De hardware

- **Raspberry Pi 5** (8 GB), start van een NVMe-SSD
- **10,1-inch touchscreen**, 1280×800, via HDMI en USB-touch
- **SwitchBot RGBICWW Floor Lamp**, een Matter-lamp via wifi
- **Amazon Echo Dot (6e generatie)**, waar de lamp al aan gekoppeld was

## Stap 1: kies je gereedschap

Mijn eerste vraag: gebruik ik Claude via de commandline, de VS Code-extensie of de desktop-app? Het antwoord:
het is overal dezelfde Claude Code, alleen de verpakking verschilt. Ik werk in **VS Code met de Claude-extensie**,
zodat ik de wijzigingen naast de code zie.

Eerste les meteen bij de installatie: ik had VS Code gedownload als `x64`-bestand. Dat werkt niet op een Pi, want die
heeft een ARM-processor. Claude gebruikte in plaats daarvan het `arm64`-pakket uit de pakketbron van Raspberry Pi OS
(`sudo apt install code`), en daarmee komen updates ook gewoon mee.

## Stap 2: Alexa of Home Assistant?

Kun je je lampen via Alexa aansturen vanaf de Pi? Niet echt: Amazon heeft geen lokale API, alleen omwegen via de cloud
die regelmatig stukgaan. Het slimme alternatief is **Matter multi-admin**. Een Matter-apparaat kan aan meerdere systemen
tegelijk gekoppeld zijn. In de Alexa-app vraag je bij de lamp onder *Andere assistenten en apps* een koppelcode op, en
daarmee voeg je hem ook toe aan een tweede systeem. Alexa blijft gewoon werken.

Dat tweede systeem werd **Home Assistant**, dat al in Docker op de Pi draaide. Daarnaast kwam de **Matter Server**:
een aparte container die de Matter-communicatie verzorgt. Beide draaien op het host-netwerk, want Matter heeft IPv6
en mDNS op het lokale netwerk nodig.

Normaal koppel je een Matter-apparaat aan Home Assistant via de telefoon-app. Dat was hier niet nodig: Claude stuurde
de koppelcode rechtstreeks naar de websocket-API van de Matter Server. Een paar seconden later:

```
OK node_id: 1 available: True
fabrikant SwitchBot
product SwitchBot RGBICWW Floor Lamp
```

## Stap 3: zelf bouwen of een Home Assistant-dashboard?

Mijn oorspronkelijke plan was een eigen app. Maar Home Assistant heeft al alles in huis: tegels met
helderheidsschuiven, weerkaarten, klokken. Dus werd het een **Home Assistant-dashboard**, door Claude volledig via de
API opgebouwd en afgestemd op de 1280×800 van mijn scherm:

- **Links:** een grote klok met datum en het weer met een verwachting voor vijf dagen
- **Rechts:** de vloerlamp en een Elgato-lamp met helderheidsschuif, en een knop *Alles uit*

## Stap 4: een klok die echt groot is

De ingebouwde klokkaart van Home Assistant wordt wel hoger als je hem groter maakt, maar de cijfers groeien niet mee.
Daarom schreef Claude een eigen kaart van een paar tientallen regels JavaScript: `groot-klok-card`. Het trucje zit in
**CSS container queries**: de lettergrootte is een percentage van de hoogte én breedte van de kaart.

```css
.wrap  { container-type: size; }
.tijd  { font-size: min(62cqh, 34cqw); }
```

Hoe groot je de kaart in het dashboard ook maakt, de tijd vult hem altijd netjes.

## Stap 5: kioskmodus

Een "app op de voorgrond" maak je op een Pi het makkelijkst met Chromium in **kioskmodus**: schermvullend, zonder
adresbalk. Met de plugin [kiosk-mode](https://github.com/NemesisRE/kiosk-mode) verdwijnen ook de menubalk en zijbalk
van Home Assistant. Een klein script wacht na het opstarten tot Home Assistant bereikbaar is en start dan Chromium.
Het staat in de autostart van labwc, de Wayland-omgeving van Raspberry Pi OS.

Twee dingen waar ik tegenaan liep:

1. **Wachtwoord vergeten.** Het account van Home Assistant had ik een maand eerder aangemaakt. Claude zette het
   wachtwoord opnieuw met `hass --script auth change_password`, na Home Assistant even te stoppen.
2. **Geen terugknop.** Op het inlogscherm tikte ik per ongeluk op het logo, en ineens stond de website van Home
   Assistant schermvullend op mijn Pi, zonder weg terug. De oplossing: het script draait via `lwrespawn`. Sluit je
   Chromium (**Alt+F4**), dan start het binnen een paar seconden opnieuw op het dashboard.

## Het resultaat

Eén middag later staat er naast mijn bureau een lichtknop met een grote klok en het weer voor Papendrecht. De lampen
reageren direct, en via Alexa werken ze ook nog gewoon.

Wat ik ervan geleerd heb:

- **Matter multi-admin is de sleutel.** Je hoeft niet te kiezen tussen Alexa en Home Assistant.
- **Begin met wat er al is.** Een Home Assistant-dashboard was sneller en mooier dan een eigen app.
- **Een AI-assistent in de terminal is ideaal voor dit soort klussen.** Docker, YAML, API's en een stukje
  JavaScript: Claude deed het werk, ik hoefde alleen de koppelcode en het toegangstoken aan te leveren. Elke stap
  staat ook netjes in mijn logboek.

## Zelf bouwen?

Alle code staat op GitHub: [pi-touchscreen-dashboard](https://github.com/esloof/pi-touchscreen-dashboard).
Daar vind je de Docker Compose-configuratie, de klokkaart, het dashboard en de scripts om een Matter-lamp te koppelen
en de kiosk te starten.
