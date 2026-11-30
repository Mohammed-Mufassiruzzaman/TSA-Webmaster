# Pitchlab — spec (source of truth for all workers)

Soccer analytics site + real-time multiplayer 1v1 game. Design DNA modeled on a dark,
dense sports-analytics site. Original name/logo: **pitchlab**. Never use the words
"databallr", "NBA", "basketball" anywhere.

Plain HTML/CSS/vanilla JS. NO frameworks, NO npm dependencies, NO build tools besides `build.mjs`.
No external CDNs, fonts or images. Everything is self-contained.

## File layout (all under `pitchlab/`)

```
public/index.html      home (hero game card + tool grid)        [Worker A]
public/stats.html      sortable player table w/ percentile cells [Worker A]
public/pvp.html        head-to-head player compare               [Worker A]
public/shotmap.html    xG shot map on an SVG pitch               [Worker A]
public/teams.html      league table + team ratings               [Worker A]
public/glossary.html   stat glossary                             [Worker A]
public/styles.css      all styles                                [Worker A]
public/app.js          renders shared header/nav + footer        [Worker A]
public/data.js         fictional dataset (window.PL_DATA)        [Worker A]
public/play.html       multiplayer game page                     [Worker B]
public/game.js         game client (canvas + websocket)          [Worker B]
src/worker.js          Worker fetch handler + Arena Durable Object [Worker B]
build.mjs              bundles public/* into dist/worker.js      [Worker B]
wrangler.jsonc         local dev config                          [Worker B]
```

## Design tokens (CSS custom properties in styles.css `:root`)

```
--bg: #1B212C;        page background
--bg-deep: #131720;   hero left panel, inputs
--surface: #232A39;   cards
--surface-2: #2A3244; hover
--border: rgba(255,255,255,0.07);
--text: #B0B5BF;      body text
--text-hi: #FAFAFA;   headings
--muted: #7A8191;
--accent: #FFCD57;    gold: buttons, active nav, highlights
--accent-2: #E89B2A;  gold gradient end
--live: #34D399;      green "online" dot
--home: #FFCD57;  --away: #5AB0FF;   (team colors in the game)
font-family: ui-sans-serif, system-ui, sans-serif;  base font-size 13px; numbers use font-variant-numeric: tabular-nums
radius: 8px cards, 6px buttons. Spacing on a 4px grid.
```

Feel: dark, dense, data-first. Tiny uppercase letter-spaced labels (11px, letter-spacing .12em, muted).
Big heavy uppercase section titles (clamp(28px,4vw,44px), weight 800) followed by a 1px line that
fills the rest of the row. Cards: --surface bg, 1px --border, hover lifts to --surface-2 with gold title.
Primary button: gold bg, #131720 text, uppercase, bold, letter-spacing .08em.
Must work at 375px wide: no horizontal page scroll (tables scroll inside their own wrapper).

## Shared header (app.js)

Every page has `<div id="site-header"></div>` at top of body and `<div id="site-footer"></div>` at bottom,
and loads `<script src="/app.js" defer></script>`. app.js fills them:

Row 1 (height 56px, border-bottom): logo (inline SVG: gold gradient circle with a dark pentagon
soccer-ball pattern) + wordmark "pitchlab" (bold, --text-hi with "lab" in gold); pill group
[Stats] [Play] [Compare] [Shot Map]; right side: a search input (placeholder "Search players…",
⌘K hint; typing + Enter goes to `/stats?q=<text>`) and a gold "Play 1v1" button → /play.
Row 2 (height 44px): league toggle pill [All | EPL-style | Liga-style] (cosmetic, fictional leagues
"Premier Circuit", "Liga Norte") then text tabs: Home, Stats, Compare, Shot Map, Teams, Glossary, Play.
Active tab (matched by location.pathname) has gold text + 2px gold underline.
On < 760px: row-1 pills and search hide; row 2 scrolls horizontally inside itself.
Footer: small muted text "pitchlab · fictional demo data · built on Cloudflare Workers".

## Data (data.js) — FICTIONAL, label it as such

`window.PL_DATA = { players: [...], teams: [...], shots: {...}, glossary: [...] }`
- 12 fictional teams in one league "Premier Circuit" (invented names, e.g. "Harbor City FC").
- 60 fictional players (invented names, mixed nationalities), each:
  `{id, name, team, pos:"FW"|"MF"|"DF"|"GK", age, min, goals, xg, npxg, assists, xa, shots, keyPasses, progPasses, progCarries, tackles, interceptions, pressures, passPct, dribbleSucc, aerialPct, impact}`
  Values must be realistic per position for a 38-game season (e.g. FW goals 4–28, xg close to goals;
  GK has ~0 goals). `impact` = invented "PIM+" impact metric (−3.0 … +5.0).
- teams: `{name, short (3 letters), color, played:38, w,d,l, gf, ga, xg, xga}` consistent (w+d+l=38, pts=3w+d).
- shots: for 6 top FWs, 30–80 shots each `{x (0-105), y (0-68), xg (0.01-0.8), result:"goal"|"saved"|"missed"|"blocked"}`
  attacking the right goal (x mostly 75–104). Generate deterministically with a seeded PRNG in data.js.
- glossary: ~20 terms (xG, npxG, xA, progressive pass, PPDA, PIM+, percentile, per 90, …).
Every analytics page shows a small muted note: "Demo dataset — fictional players and clubs."

## Pages

**index.html**: Hero card (max-width 1380px, centered, 2 columns, stacks on mobile): left panel
--bg-deep: tiny label "FULL PITCH · 1V1", giant title "BREAKAWAY" with "1V1" in gold, one-line pitch
copy ("One ball, one keeper-less goal each, ninety seconds. First to 5. Score it, defend it."),
a stat row "● <n> PLAYERS ONLINE NOW" (green dot), a stat row "<n> GAMES PLAYED", then a full-width gold
"▶ PLAY BREAKAWAY" button → /play. Numbers come from `GET /api/stats` → `{online, games}`, polled every 5 s,
formatted with toLocaleString; show "—" until loaded. Right panel: an animated canvas or SVG of a
top-down pitch (dark green-navy stripes, white lines) with two dots and a ball moving (decorative loop).
Then section "SOCCER ANALYTICS" with a featured card grid (first card spans 2 cols with icon + big title),
then grouped tool lists exactly like this:
- Players: Stats (/stats), Compare (/pvp), Rankings (/stats?sort=impact)
- Shooting: Shot Map (/shotmap), xG Leaders (/stats?sort=xg)
- Teams: League Table (/teams)
- Play & Learn: Breakaway 1v1 (/play), Glossary (/glossary)
Each tool = card with inline-SVG icon, uppercase title, one-line description. Only link to pages that exist.

**stats.html**: filters row (position chips All/FW/MF/DF/GK, team select, min-minutes number input, text search
pre-filled from `?q=`), sortable table (click header; `?sort=key` sets initial desc sort). Each numeric cell shows
the value plus background tint by percentile within the current position group
(low = muted red rgba(239,68,68,.18), mid = transparent, high = gold rgba(255,205,87,.25)); show tiny percentile
number on hover (title attr). Sticky first column (player name + team short). Per-90 toggle.
Clicking a player name → `/pvp?a=<id>`.

**pvp.html**: two player selects (`?a=&b=` prefill; defaults: top two by impact). Header cards for each player,
then rows of mirrored horizontal bars per stat (per 90) — winner's bar gold, loser's muted; and an SVG radar
(8 axes, percentiles) with both players overlaid (gold vs blue #5AB0FF).

**shotmap.html**: player select (the 6 with shot data). SVG half-pitch (105x68 scale, show right half), shots as
circles sized by xG, gold filled = goal, outlined = other; legend; summary tiles (shots, goals, xG, goals−xG,
xG/shot). Hover tooltip with xG and result.

**teams.html**: league table sorted by points with columns Pos, Team (color dot), P, W, D, L, GF, GA, GD, Pts,
xG, xGA, xGD; plus a scatter SVG of xG vs xGA per team (labels = short names).

**glossary.html**: searchable list of terms (term in --text-hi, definition in --text), filter input at top.

**play.html** (Worker B): uses styles.css + app.js header. See protocol below.

## Multiplayer — Worker + Durable Object (Worker B)

Single Durable Object class `Arena`, binding name `ARENA`, one global instance (`idFromName("global")`).
It does matchmaking, runs every match in memory, counts online players, persists `games` total in
`this.ctx.storage` (key "games"). Use standard `ws.accept()` (not hibernation) — match loops run on setInterval.

Routes in `src/worker.js` default export `fetch`:
- `GET /api/stats` → forward to Arena → JSON `{online, games}` with `cache-control: no-store`.
- `GET /ws?mode=quick|bot|room&code=ABCD&name=Foo` (Upgrade: websocket) → forward to Arena. Reject non-upgrade with 426.
- Static: `/` → index.html, `/stats` `/pvp` `/shotmap` `/teams` `/glossary` `/play` → `<name>.html`,
  `/<file>.css|.js|.svg` → that file. Correct content-type (text/html; charset=utf-8, text/css, application/javascript,
  image/svg+xml). Unknown path → 404 with a styled minimal HTML page linking home.
- Add headers: `x-content-type-options: nosniff`, `referrer-policy: strict-origin-when-cross-origin`.
Static files come from a global `ASSETS` object `{ "/index.html": "<file text>", ... }` that `build.mjs` prepends.

`build.mjs` (node, no deps): read every file in `public/`, JSON.stringify contents into
`const ASSETS = {...};`, then append the text of `src/worker.js`, write `dist/worker.js`.
`src/worker.js` must therefore be ONE ES module file that uses the global `ASSETS` and exports
`default { fetch }` and `export class Arena`.

`wrangler.jsonc`: name "pitchlab", main "dist/worker.js", compatibility_date "2026-11-01",
durable_objects bindings [{name:"ARENA", class_name:"Arena"}], migrations [{tag:"v1", new_sqlite_classes:["Arena"]}].

### Game rules (server-authoritative)
Field W=1000, H=600 (units). Goals: openings on left (x=0) and right (x=W) walls for y in [210, 390].
Player radius 18, max speed 300 u/s, accelerates toward input direction (accel 2400 u/s², simple velocity
lerp is fine). Ball radius 10, velocity damping ×0.985 per tick at 30 Hz, max speed 1100.
Player–ball collision: push ball out of overlap and add the player's velocity component. Kick: when input `k`
is true and dist(player, ball) < 18+10+14, ball velocity = unit(ball−player) × 750 (cooldown 300 ms).
Player–player collision: separate them. Walls: everything stays inside [0,W]×[0,H] and bounces (ball ×−0.8),
except the ball may cross x<0 / x>W inside the goal mouth → goal.
Side 0 (gold/"home") starts at (250,300), attacks RIGHT goal. Side 1 (blue/"away") at (750,300), attacks LEFT.
Goal by side s → score[s]++, broadcast `goal`, 1.5 s pause, reset positions, ball at center.
Match ends at 5 goals or 90 s clock → broadcast `end`, increment & persist games, close sockets after 2 s.
If an opponent disconnects mid-match, the other player wins by forfeit (`end` with `reason:"forfeit"`).

### Matchmaking
- `mode=quick`: if someone is waiting in quick queue, pair them; else wait. After 8 s waiting with no human,
  start a match vs a bot.
- `mode=bot`: start vs bot immediately.
- `mode=room&code=XXXX` (4 uppercase letters/digits): first joiner waits in that room, second joiner starts the match.
  More than 2 → send `{t:"error", msg:"Room full"}` and close.
Bot AI: move toward a point behind the ball relative to the goal it attacks, kick when in range and roughly
facing the goal; cap bot speed at 85% of max; small reaction randomness. Bot counts as not online.
`online` = number of open player websockets.

### WebSocket protocol (JSON text frames)
Client → server: `{t:"in", x:-1..1, y:-1..1, k:true|false}` (sent at ~30 Hz or on change). Also `{t:"ping"}` → reply `{t:"pong"}`.
Server → client:
- `{t:"hello", online, games}` on connect
- `{t:"wait", mode, code?}` while queued
- `{t:"start", side:0|1, names:[n0,n1], W:1000, H:600, goalTop:210, goalBot:390, dur:90}`
- `{t:"s", p:[[x,y],[x,y]], b:[x,y], sc:[s0,s1], tm:<seconds left, 1 decimal>}` every tick (30 Hz), numbers rounded to 1 decimal
- `{t:"goal", by:0|1, sc:[s0,s1]}`
- `{t:"end", sc:[s0,s1], winner:0|1|-1, reason:"score"|"time"|"forfeit"}`
- `{t:"error", msg}`
Names: sanitize to ≤16 chars of [A-Za-z0-9 _-], default "Player"; bot name "Pitchbot".

### play.html + game.js
Layout matches the site: page title area with tiny label "FULL PITCH · 1V1" and big "BREAKAWAY 1V1".
Lobby panel: name input (saved in localStorage, wrapped in try/catch), buttons [Quick match] [Play bot]
[Create room] (generates 4-char code) and a "Join room" code input + button. Shows live online/games counts.
Game panel: canvas scaled to fit width (keep 1000:600 aspect), drawn with striped pitch, white lines, goals,
players as circles in --home/--away with a ring around YOUR player and the name above, ball white.
Scoreboard bar above canvas: names, score, clock. Overlays for "Waiting for opponent… (room code ABCD — share
this link: /play?room=ABCD)", "GOAL!", and end screen ("You win / You lose / Draw" + [Play again] [Back to lobby]).
`/play?room=ABCD` auto-joins that room once a name exists. Controls: WASD/arrows move, Space/K kicks.
Touch: on-screen joystick (left) + kick button (right) shown on touch devices. Interpolate between server states
for smoothness (render ~100 ms behind or lerp toward latest). ws URL: `${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws?...`.

## Addendum: 3D view [Worker C]
`public/play3d.html` + `public/game3d.js` (ES module) render the same live match in 3D with three.js
vendored at `public/vendor/three.module.min.js`. Route `/play3d` → play3d.html; `/vendor/*` served as files
(.js → application/javascript, .txt → text/plain). play.html shows a 2D | 3D toggle linking to /play3d.
The homepage hero and tool grid also link "Breakaway 3D" (/play3d).
