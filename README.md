# The Last Colleague · Zombie Survival Test

A short, cinematic, humorous 2D survival adventure to gift to the colleague with the **lowest chance of surviving a zombie apocalypse**.
Escape an office invaded by zombies in 4 connected levels while corporate life keeps interrupting: incoming calls, mandatory meetings, broken coffee machines, a battery at 1%… and someone who *just needs 5 minutes*. About 2–3 minutes from start to the surprise ending.

It takes place in a (very) loosely Publicis Sapient office: the logo on the wall, the **yellow sofa** next to the elevator, open space, meeting rooms and the coffee corner (coffee machine, water cooler, Foorban fridge).

No frameworks, no build step, no backend, no external services, no data sent anywhere. Vanilla HTML, CSS and JavaScript. The world is chunky **pixel art** drawn in code (a night office) seen through a worn **80s VHS tape** (grain, scanlines, colour bleed, tracking noise, PLAY/PAUSE on-screen display); the interface is a **retro arcade** cabinet in three colours: off-white `#F5F5F2`, red `#E52B2B`, black `#111111`. All texts stay in clean modern fonts. All sounds are original and synthesised live with the Web Audio API.

## Play

* **Locally:** double-click `index.html`. It also works from `file://`.
* **Keyboard:** `←` `→` (or `A` `D`) move · `Space` / `↑` jump (again in the air = double jump, hold for higher) · `E` / `Enter` interact · `1` `2` `3` answer notifications · `M` mute · `P` / `Esc` pause · `V` VHS filter on/off.
* **VHS filter:** on by default. `V` turns it off (remembered in this browser), `index.html?vhs=0` opens with it off. With the system setting "reduce motion" there are no rolling bands or glitches.
* **Touch:** on-screen pads (left/right, jump, interact); tap the buttons on notifications.
* **Phone held upright:** a dedicated vertical layout (HUD on top, the game in the middle, big controls at the bottom). Every screen has a portrait version. Turn the phone and it switches live.
* **Tips:** jump on a zombie's head to stun it. Coffee refills energy, snacks refill hearts. Sit on the yellow sofa (`E`) for +30 energy and a checkpoint. Each level is a checkpoint too.
* **Coffee machine** (`E`, level 1): usually a coffee (+energy, 4 s speed boost), sometimes an error, sometimes a zombie interrupts your coffee break. 3 cups per machine.
* **Foorban fridge** (`E`, level 3): random supplies (common: water + snack, uncommon: lunch +1 heart, rare: energy drink + boost). The first opening counts as one of the 3 emergency supplies. 3 openings.
* **Score:** coffee 100 · item 50 · stomp 200 · office event survived 250 · fridge 150–500 · level clear 1000 + time bonus · secret 1000. The **HI-SCORE** is kept only in this browser (`localStorage`), never sent anywhere.
* **Easter eggs:** the Employee of the Month, a certain mug, post-its, a zombie sleeping on the sofa, a zombie still answering emails, a laptop at 1%, abandoned badges, a meeting still in progress, a zombie in a call with the camera off, and a secret golden coffee up in the ceiling of level 1 (double jump from the boxes).

## Levels

0. **The call** · before level 1 the *Zombie Manager* calls you on the laptop (generic call screen, original ringtone). Answer, or decline: he calls again.

1. **Open Space** · starts at reception (logo, yellow sofa, elevator *out of service*). Find your badge to open the door. *Mandatory meeting at 09:00*, *printer malfunction*.
2. **Meeting Room** · get out. *Incoming call* (accept = you freeze, ignore = the ringtone attracts zombies), *urgent feedback request*.
3. **Coffee Corner** · grab 3 emergency supplies. *Broken coffee machine* (hit it with `E`), *laptop battery at 1%*.
4. **The Escape** · the horde is behind you. *"Do you have 5 minutes?"* blocks the corridor. The finale is the elevator lobby: call the elevator, watch the floors count down… and the horde can't resist the yellow sofa. The doors close on them. Then the **18:00 invite**, the rescue operation and the final message.

## Personalise (`js/config.js`)

Everything is in one file:

| What | Where |
| --- | --- |
| Colleague's name | `player.name` (or quickly via URL: `index.html?name=Marco`) |
| Photo | put it in `assets/` and set `player.avatarPhoto: "assets/marco.jpg"`. It becomes the character's face and the profile portrait. To preview a photo without editing anything, drag it onto the game window: it stays in your browser. |
| Illustrated look (no photo) | `player.look` (skin, hair, hair style, shirt, tie, glasses) |
| Stats & rating | `player.stats`, `player.survivalRating` |
| Screens, final message | `text` (`finalLines` = the 3 final lines) |
| Level names, taglines, objectives | `levels` |
| Office events (titles, messages, choices, jokes) | `events` |
| Jokes while playing | `quips`, `hitQuips` |
| Opening call (caller name, lines) | `intro` |
| Office texts, easter eggs | `office` (sofa, elevator, coffee machine, `fridgeItems`, `eggs`) |
| Rescue team | `rescueTeam` (looks; names appear in the final credits if filled) |
| Difficulty | `difficulty` (hearts, speed, energy drain, horde speed) |

Level layouts are in `js/levels.js` (positions of desks, zombies, items and event triggers).

**Look:** chunky pixel art for the world (scenes are drawn in code into a 320x180 buffer, snapped every frame to a ~36-colour graded palette, darker and less saturated, with ordered dithering by `js/art/pixel.js`, then run through the VHS pass and scaled up with square pixels). Logos are drawn after the filter, so they stay clean. The UI is a retro arcade HUD (PLAYER 01, lives, energy, SCORE, HI-SCORE, ITEMS, LEVEL) with event banners; office objects keep their real colours (yellow sofa, Foorban fridge). Fonts are self-hosted in `assets/fonts/` (Press Start 2P for titles, HUD, banners and buttons; Space Grotesk and IBM Plex Mono for longer sentences; Anton for in-world signs; SIL Open Font License). The call is a generic "team chat" call: no app logos or copyrighted sounds.

**Logo:** `assets/brand/publicis-sapient-logo.jpg` is the original file, used as-is. It is never redrawn or recoloured and never goes through the pixel filter: it is placed on a white sign at full resolution, scaled uniformly (only the white margins are cropped). Swap the file to change it.

**Foorban:** `assets/brand/foorban-sign.jpg` is cropped from a photo of the real fridge (the wordmark on its header). It is shown as-is on the fridge, never redrawn or recoloured. If you get the official logo file, replace this image (same name).

## Deploy

It's a static site: no build command, publish directory = repository root.

* **Vercel:** import the repo, framework preset "Other", no build command.
* **Netlify:** import the repo (or drag the folder on app.netlify.com/drop), no build command, publish directory `.`.

## Structure

```
index.html            page + canvas
css/style.css         retro arcade UI theme: 3-colour palette, fonts, banners, HUD, buttons, layout
js/config.js          ALL the personalisation and texts
js/levels.js          the 4 level layouts
js/events.js          office events (one module each: start / update / choose / interact)
js/art/core.js        palette, drawing helpers, photo avatar
js/art/characters.js  rigged people and zombies (poses, expressions)
js/art/pixel.js       16-bit pipeline: palette, dithering, nearest-neighbour scaling
js/art/props.js       furniture, hazards, doors, pickups, van
js/art/office.js      the PS office: elevator, yellow sofa, logo sign, reception, easter eggs
js/art/rooms.js       environments: parallax layers, lighting, atmosphere
js/text.js            HTML text layer over the canvas
js/ui.js              buttons, notes, warning tape, canvas text
js/audio.js           Web Audio sound effects, ringtone, music
js/fx.js              particles, confetti, floating texts
js/input.js           keyboard, mouse, multi-touch pads
js/scenes/*.js        title → profile → zombiecall → levelintro ⇄ play (→ gameover) → invite → transmission → rescue → ending
js/main.js            loop, scene manager, arcade transitions, scaling, hi-score
assets/fonts/         self-hosted OFL fonts (+ LICENSE.md)
assets/brand/         the original Publicis Sapient logo, the Foorban sign (crop of a photo)
```

Debug: `index.html?debug` shows hitboxes, `index.html?level=3` jumps straight to a level. On a desktop, make the browser window taller than wide to see the portrait layout.
