# The Last Colleague · Zombie Survival Test

A tiny pixel-art arcade game to gift to the colleague with the **lowest chance of surviving a zombie apocalypse**.
It takes about 60 to 90 seconds: briefing, a ruthless survival profile, an endless run through an office full of zombies, a cinematic game over… and a surprise ending.

No frameworks, no build step, no backend, no external assets, no data sent anywhere. Vanilla HTML, CSS and JavaScript, drawn on an HTML5 canvas, with 8-bit sounds synthesised live.

## Play

* **Locally:** double-click `index.html`. It also works from `file://`.
* **Controls:** `SPACE` / `↑` / tap = jump; press again in the air = double jump; hold for a higher jump. `M` = mute, `P` / `Esc` = pause. Tapping anywhere on the screen works on phones.

## Personalise (`js/config.js`)

Everything is in one file:

| What | Where |
| --- | --- |
| Colleague's name | `player.name` (or quickly via URL: `index.html?name=Marco`) |
| Photo avatar | put the photo in `assets/` and set `player.avatarPhoto: "assets/marco.jpg"`. It is cropped to a square (upper part, where the face usually is) and turned into pixel art automatically. To preview a photo without editing anything, drag it onto the game window: it stays in your browser. |
| Pixel avatar (no photo) | `player.look` (skin, hair, hair style, shirt, tie, glasses) |
| Stats & rating | `player.stats`, `player.survivalRating` |
| Every on-screen text | `text` |
| Jokes during the run | `quips`, `hitQuips`, `meetingQuip`, `coffeeQuip` |
| Bonus items | `collectibles` (points, frequency, laptop shield duration) |
| Obstacles | `obstacles` (frequency, when they unlock, cause-of-death label) |
| Rescue team | `rescueTeam` (looks; names appear in the final credits if filled) |
| Difficulty & pacing | `difficulty` |

**Look:** punk / DIY zine. Characters, obstacles and items are pixel art; every title, sentence, button and the HUD are real HTML text drawn over the game (`js/text.js`), styled in `css/style.css` (palette and fonts are CSS variables at the top). Fonts are self-hosted in `assets/fonts/` (Anton for headlines, Space Grotesk for body text, IBM Plex Mono for labels and HUD; all SIL Open Font License), so nothing is loaded from external services.

**About pacing:** the run is designed to always end within about 60 seconds. Speed ramps up, a zombie horde shows up at `hordeAt`, and at `allHandsAt` the unbeatable **ALL-HANDS MEETING** arrives. Set `allHandsAt: 0` to make the run endless (it then ends only when lives run out).

## Deploy

It's a static site: no build command, publish directory = repository root.

* **Vercel:** import the repo, framework preset "Other", no build command.
* **Netlify:** import the repo (or drag the folder on app.netlify.com/drop), no build command, publish directory `.`.

## Structure

```
index.html            page + canvas
css/style.css         zine theme: palette, fonts, notes, stamps, stickers, buttons, layout
js/config.js          ALL the personalisation
js/text.js            HTML text layer over the canvas + hand-drawn arrows/marks
js/gfx.js             pixel art: characters, obstacles, items, office, van, photo pixelation
js/audio.js           Web Audio sound effects + chiptune loop
js/fx.js              particles, confetti, floating texts
js/input.js           keyboard, mouse, touch
js/ui.js              buttons, notes, warning tape, canvas text
js/scenes/*.js        title → profile → run → gameover → transmission → rescue → ending
js/main.js            loop, scene manager, transitions, scaling
assets/fonts/         self-hosted OFL fonts (+ LICENSE.md)
```

Debug: `index.html?debug` shows hitboxes.
