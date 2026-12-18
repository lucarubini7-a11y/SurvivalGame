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

Graphics and big titles are pixel art; every sentence, button and the HUD are normal HTML text drawn over the game (`js/text.js`), so they stay sharp and readable on any screen. Change the font for all of them with `--font` in `css/style.css`. The big titles and the player's name use the built-in pixel font (uppercase, accents removed).

**About pacing:** the run is designed to always end within about 60 seconds. Speed ramps up, a zombie horde shows up at `hordeAt`, and at `allHandsAt` the unbeatable **ALL-HANDS MEETING** arrives. Set `allHandsAt: 0` to make the run endless (it then ends only when lives run out).

## Deploy

It's a static site: no build command, publish directory = repository root.

* **Vercel:** import the repo, framework preset "Other", no build command.
* **Netlify:** import the repo (or drag the folder on app.netlify.com/drop), no build command, publish directory `.`.

## Structure

```
index.html            page + canvas
css/style.css         arcade frame, CRT scanlines, responsive layout
js/config.js          ALL the personalisation
js/font.js            5x7 pixel font for the big titles (bitmaps in code)
js/text.js            readable HTML text layer over the canvas
js/gfx.js             pixel art: characters, obstacles, items, office, van, photo pixelation
js/audio.js           Web Audio sound effects + chiptune loop
js/fx.js              particles, confetti, floating texts
js/input.js           keyboard, mouse, touch
js/ui.js              buttons, panels, banners
js/scenes/*.js        title → profile → run → gameover → transmission → rescue → ending
js/main.js            loop, scene manager, transitions, scaling
```

Debug: `index.html?debug` shows hitboxes.
