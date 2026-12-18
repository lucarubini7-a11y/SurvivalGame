# The Last Colleague · Zombie Survival Test

A short, cinematic, humorous 2D survival adventure to gift to the colleague with the **lowest chance of surviving a zombie apocalypse**.
Escape an office invaded by zombies in 4 connected levels while corporate life keeps interrupting: incoming calls, mandatory meetings, broken coffee machines, a battery at 1%… and someone who *just needs 5 minutes*. About 2–3 minutes from start to the surprise ending.

No frameworks, no build step, no backend, no external services, no data sent anywhere. Vanilla HTML, CSS and JavaScript. All graphics are illustrated in code on an HTML5 canvas (drawn at your screen's full resolution), all sounds are original and synthesised live with the Web Audio API.

## Play

* **Locally:** double-click `index.html`. It also works from `file://`.
* **Keyboard:** `←` `→` (or `A` `D`) move · `Space` / `↑` jump (again in the air = double jump, hold for higher) · `E` / `Enter` interact · `1` `2` `3` answer notifications · `M` mute · `P` / `Esc` pause.
* **Touch:** on-screen pads (left/right, jump, interact); tap the buttons on notifications.
* **Tips:** jump on a zombie's head to stun it. Coffee refills energy, snacks refill hearts. Each level is a checkpoint.

## Levels

1. **Open Space** · find your badge to open the door. *Mandatory meeting at 09:00*, *printer malfunction*.
2. **Meeting Room** · get out. *Incoming call* (accept = you freeze, ignore = the ringtone attracts zombies), *urgent feedback request*.
3. **Office Kitchen** · grab 3 emergency supplies. *Broken coffee machine* (hit it with `E`), *laptop battery at 1%*.
4. **The Escape** · the horde is behind you. *"Do you have 5 minutes?"* blocks the corridor. Then the **18:00 invite**, the rescue operation and the final message.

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
| Rescue team | `rescueTeam` (looks; names appear in the final credits if filled) |
| Difficulty | `difficulty` (hearts, speed, energy drain, horde speed) |

Level layouts are in `js/levels.js` (positions of desks, zombies, items and event triggers).

**Look:** illustrated characters and offices, UI in a punk / DIY zine style. Fonts are self-hosted in `assets/fonts/` (Anton, Space Grotesk, IBM Plex Mono; SIL Open Font License). The call is a generic "team chat" call: no app logos or copyrighted sounds.

## Deploy

It's a static site: no build command, publish directory = repository root.

* **Vercel:** import the repo, framework preset "Other", no build command.
* **Netlify:** import the repo (or drag the folder on app.netlify.com/drop), no build command, publish directory `.`.

## Structure

```
index.html            page + canvas
css/style.css         zine UI theme: palette, fonts, notes, stamps, buttons, layout
js/config.js          ALL the personalisation and texts
js/levels.js          the 4 level layouts
js/events.js          office events (one module each: start / update / choose / interact)
js/art/core.js        palette, drawing helpers, photo avatar
js/art/characters.js  rigged people and zombies (poses, expressions)
js/art/props.js       furniture, hazards, doors, pickups, van
js/art/rooms.js       environments: parallax layers, lighting, atmosphere
js/text.js            HTML text layer over the canvas
js/ui.js              buttons, notes, warning tape, canvas text
js/audio.js           Web Audio sound effects, ringtone, music
js/fx.js              particles, confetti, floating texts
js/input.js           keyboard, mouse, multi-touch pads
js/scenes/*.js        title → profile → levelintro ⇄ play (→ gameover) → invite → transmission → rescue → ending
js/main.js            loop, scene manager, transitions, scaling
assets/fonts/         self-hosted OFL fonts (+ LICENSE.md)
```

Debug: `index.html?debug` shows hitboxes, `index.html?level=3` jumps straight to a level.
