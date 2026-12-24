# Needle & Current

Needle & Current is an individual student project: a responsive fictional music store built with semantic HTML, CSS, and vanilla JavaScript.

## Features

- Product catalogue and search.
- Demonstration cart, checkout, and order history.
- Demo account and browser-storage persistence.
- Listening Room with five original audio previews, search, sorting, and playback controls.

## Run locally

No package installation or build step is required.

Open `public/index.html` directly, or run this command from the repository root:

```powershell
py -m http.server 5501 --directory public
```

Then visit `http://127.0.0.1:5501`.

## Listening Room audio credits

All five previews were synthesized originally for this project using additive sine-wave synthesis. No commercial recordings or third-party audio samples were used.

The local WAV files use mono, 16 kHz, 16-bit PCM audio. Each preview is 16 to 20 seconds long and remains below 1 MB.

| Track | Artist | Album | Duration |
|---|---|---|---:|
| Rain on the Windows | The Soft Signals | After the Rain | 16 seconds |
| Last Train Home | Mira Sol | Blue Hour Radio | 17 seconds |
| Paper Satellites | June Arcade | Paper Moons | 18 seconds |
| Windowlight Interlude | The Glass Satellites | Night Bus Sessions | 19 seconds |
| A Room Before Dawn | Eli North | Songs for Small Hours | 20 seconds |

Audio assets are stored in `public/assets/audio/`. All artist, track, and album names are fictional demonstration content.

## Demo limitations

- Prices are displayed in Philippine pesos (PHP).
- Cart, account, and order information are stored locally in the browser.
- Checkout is a demonstration flow. No real payment is processed.
- There is no production authentication service or back-end inventory system.
- Clearing browser storage may remove locally saved demonstration data.

## Technology

The website uses plain HTML, CSS, and vanilla JavaScript. It has no front-end framework, package installation, or third-party runtime dependency.
