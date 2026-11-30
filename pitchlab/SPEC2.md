# Take-On — spec v2 (replaces the Breakaway game; source of truth)

Half-pitch soccer "iso": one goal at the top of the screen, attackers vs defenders, make-it-take-it.
Modes 1s / 2s / 3s. Server-authoritative on the existing `Arena` Durable Object.
Never write "databallr", "NBA", "basketball", "court", "dunk" in user-facing text. Brand: **pitchlab take-on**.
Plain JS, no npm deps. three.js is vendored at `/vendor/three.module.min.js`.

## Ownership (do not edit files you don't own)
- **A — server**: `src/worker.js` (rewrite the Arena; keep the static routing that exists).
- **B — game client core + 2D**: `public/game.html`, `public/game-core.js`, `public/render2d.js`.
- **C — 3D renderer**: `public/render3d.js`.
- **D — lobby + site**: `public/play.html`, `public/lobby.js`, edits to `public/index.html` and `public/app.js`.

## Geometry (shared constants; units ≈ 0.1 m; y grows DOWN, goal at TOP y=0)
```
W = 680, H = 525                       half pitch; bottom edge y=H is the halfway line
GOAL_L = 303.5, GOAL_R = 376.5         goal mouth on y=0 (posts); crossbar height Z_BAR = 24
BOX   = x 138.5..541.5, y 0..165       penalty box  (shot from OUTSIDE the box = 2 points)
SIX   = x 248.5..431.5, y 0..55
SPOT  = (340,110); ARC radius 91.5 around SPOT, drawn only where y > 165
CLEAR_Y = 330                          dashed "clear line"
CHECK = (340, 430)                     restart spot for the team on offense
PLAYER_R = 9, BALL_R = 3.5
```
Team 0 = gold `#FFCD57`, team 1 = blue `#5AB0FF`. "You" ring = cyan `#3DD9EB`.

## Rules
- Target score: 11 for 1s, 16 for 2s/3s. Game clock cap 6:00 (then higher score wins, tie = draw).
- Goal inside box = 1 point, shot released outside the box = 2 points ("+2").
- **Make-it-take-it**: after a goal the scoring team restarts with the ball at CHECK (defenders reset to y=330 between).
- After a **miss** (wide/over/saved by nothing): dead ball 1.0 s, other team restarts at CHECK. No clear needed.
- After a **live turnover** (steal, slide, block recovery, interception, loose-ball pickup by the other team):
  the new offense must **clear** — carry the ball to y > CLEAR_Y — before a shot counts. Shooting while `clr` is on
  is refused with fx `CLEAR IT`. When cleared: fx `CLEARED`.
- **Shot clock** 12 s per possession (resets on change of possession or a shot). Expiry → fx `CLOCK`, turnover at CHECK.
- Ball carrier leaving the pitch (x<0, x>W, y>H, or y<0 outside the mouth) → fx `OUT`, turnover at CHECK.
- Dead-ball phases: after goal 1.2 s, after miss/turnover-reset 1.0 s; all players freeze and are placed:
  offense carrier at CHECK, other offense at (340±120, 400), defenders at (340 + spread, 330).

## Movement & actions (server, 30 Hz tick)
Base speed 120 u/s, accel to target velocity with lerp factor 0.25 per tick. Facing = movement direction (keep last).
Carrier speed ×0.92. Ball while carried sits at carrier + facing × 12.

Input buttons bitmask: `1=SPACE 2=J 4=K 8=L 16=I 32=U`. Server detects press/release edges per player.

**Offense, ball carrier**
- SPACE hold → charge shot (`st=8`, speed ×0.5). Meter `m = min(heldSeconds/0.9, 1)`. Release:
  if held < 0.15 s → **shot fake** (any defender who pressed block in the last 0.35 s gets stunned 0.6 s, fx `BIT`).
  else → shot (see Shooting). Green window m ∈ [0.74, 0.84].
- J / L → **cross** left / right: 0.22 s lateral burst at 210 u/s (x−/x+), `st=2`, cooldown 0.7 s.
  Ankles: any defender within 45 u who is in tackle/slide state, or whose vx has the opposite sign to the cross and |vx|>40
  → stunned 0.9 s (`st=7`), fx `ANKLES!` at that defender.
- K → **drag-back**: 0.22 s at 230 u/s directly away from the nearest defender (or +y if none), `st=3`, cooldown 0.9 s.
- I → **drive**: 1.0 s at 175 u/s, `st=1`, cooldown 2.5 s.
- U → **pass** (2s/3s): to the teammate closest to the move direction (nearest if no input). Ball 400 u/s along the ground.
**Offense, off ball**: I = sprint (same as drive); U = call for the ball (bot carriers pass to a caller within 0.5 s).
**Defense**
- J → **tackle**: 0.18 s lunge at 240 u/s toward the ball. At the end, if dist(defender, ball) < 20: success 60 %
  (85 % if the carrier is charging a shot) → defender takes the ball (live turnover), fx `STRIPPED`.
  On failure: lockout 0.5 s (`st=9`, speed ×0.3). Cooldown 1.2 s.
- K → **slide**: 0.4 s at 270 u/s in the move direction (toward ball if no input), `st=5`. If it passes within 15 u of the
  ball, the ball goes loose with velocity = slide dir × 160, fx `SLIDE!`. Either way the slider is down 0.7 s after
  (`st=7`). No contact → fx `WHIFF`. Cooldown 2 s.
- SPACE or L or I → **block** stance 0.45 s (`st=6`, speed ×0.4), cooldown 0.7 s. Blocks shots (see below) and
  intercepts passes passing within 16 u.
- **Walled**: carrier moving > 80 u/s collides with a defender moving < 35 u/s (not stunned) → carrier velocity zeroed and
  pushed out, fx `WALLED` (max once per 1.5 s).
Player–player overlap is always resolved (push apart).
**Loose ball**: rolls, velocity ×0.96 per tick. Any non-stunned player within 13 u picks it up (the last owner can't for 0.4 s).
Pass in flight is caught by the target within 14 u, intercepted by a defender (or blocker) within 14/16 u of the ball.

## Shooting (resolved at release, server RNG)
```
d = distance(shooter, (340,0));  base = clamp(0.95 - d/600, 0.15, 0.9)
contest: nearest defender at distance c, "between" if dot(unit(def-shooter), unit(goal-shooter)) > 0.5
  contestF = between ? clamp(1 - (60 - c)/60 * 0.7, 0.3, 1) : 1
q = 1 - min(1, |m - 0.79| / 0.35)
label = m in [0.74,0.84] ? "GREEN" : (m < 0.74 ? "EARLY" : "LATE")      → fx at shooter
p = base * contestF * (0.45 + 0.55*q);  if GREEN: p = min(0.97, p + 0.35)
Block first: a defender in block stance (st=6) within 26 u and dot > 0.6 → 75 % BLOCKED (fx "BLOCKED", or "SWATTED"
  if the shot was GREEN): ball goes loose with velocity away from goal ≈ 150 u/s (no clear rule change until picked up).
Else roll made = rand < p.
pts = shooter outside BOX ? 2 : 1
Ball flies in a straight line at 520 u/s to a target on y = -6:
  made → x in [GOAL_L+6, GOAL_R-6], peak z random 2..20
  miss → 50 % wide: x = GOAL_L - 8..40 or GOAL_R + 8..40, else over: x in mouth, z peaks at 30..45
ball.z follows a parabola over the flight (z=0 at both ends for made/wide, ends at peak for over).
On arrival: made → score, fx "GOAL" (or "+2" when pts=2) at (340,20), msg `score`; miss → fx "MISS".
Both send `shot` {x,y of release, made, pts, tm}.
```

## Matchmaking (Arena)
- `mode=queue&size=N` (N=1,2,3): humans grouped by size. A match starts when 2N humans are queued, or after 15 s with
  ≥1 human: bots fill empty seats. Ranked if both teams have ≥1 human at start.
- `mode=cpu&size=N`: you (+ N−1 bot teammates) vs N bots, immediately. Unranked.
- `mode=room&size=N&code=XXXX` ("each other"): first joiner is host. Humans are placed on the team with fewer humans.
  Auto-start when 2N humans are in; host can send `{t:"go"}` to start now (bots fill). >2N → error "Room full".
- `mode=lobby`: chat + stats only (no game).
- Team assignment for queue: alternate humans across teams.
- A human who disconnects mid-match is replaced by a bot (fx `LEFT` at their position); if no humans remain the match
  stops without counting. Leavers in a ranked match are recorded as a loss.
- Bot names: "Rookie", "Pitchbot", "Nutmeg", "Rabona", "Volley", "Trivela" (pick unused).

## Elo (DO storage)
Key `elo:<lowercased name>` default 1200. K = 24. Team rating = average. expected = 1/(1+10^((Rb−Ra)/400)).
Applied at end of ranked matches to human players only (bots don't change). `start` includes `winProb` for your team.
`GET /api/leaders` → `[{name, elo}]` top 20 (store a small `leaders` array in storage, update at match end).

## Bot AI (server)
Reaction delay ~0.2 s; speed ×0.9.
- Carrier: move toward a point 70 u in front of goal, weaving; if a defender is within 35 u: 30 %/s cross away from the
  defender's side, 15 %/s drag-back; drive when the lane is open; if `clr` move straight to y > 340 first.
  Shoot when inside the box with no defender "between" within 30 u, or dist < 120, or shot clock < 3 s:
  hold SPACE for a duration giving m ≈ 0.79 + normal(0, 0.07).
  2s/3s: pass to an open teammate (no defender within 40 u) 25 % of the time when pressured.
- Off-ball offense: drift to open spots (x 200..480, y 120..300) away from defenders.
- Defense: guard the carrier: stand on the line carrier→goal at 24 u from the carrier; block stance when the carrier is
  charging and within 40 u; tackle when within 20 u (1.5 %/tick); slide rarely (0.3 %/tick when within 30 u).
  Extra defenders guard nearest unguarded attacker.

## WebSocket protocol `/ws?mode=&size=&code=&name=` (JSON)
Client → server:
- `{t:"in", x, y, b}` x,y ∈ [−1,1] (screen right / screen down), b = button bitmask. Sent every 33 ms and on change.
- `{t:"ping", c}` → `{t:"pong", c}`   · `{t:"go"}` (room host) · `{t:"chat", text}` (≤140 chars, ≥1 s apart) · `{t:"leave"}`
Server → client:
- `{t:"hello", online, games, you: name}` then `{t:"chatlog", items:[{n,text,ts}]}` (last 30)
- `{t:"wait", mode, size, sec, humans, need, code?, host?}` every 1 s while queued
- `{t:"start", you, size, target, ranked, winProb, W, H, players:[{n, tm, bot, elo}]}` (`you` = your player index)
- `{t:"s", k, pl:[[x,y,vx,vy,st,face]...], b:[x,y,z,owner], sc:[a,b], off, clr, pc, gc, cm}` every tick.
  owner = player index or −1. off = team on offense. clr = 1 if must clear. pc = shot clock s, gc = game clock s
  (1 decimal). cm = charging meter of the carrier 0..1 or −1. face in radians (2 dp). Positions 1 dp.
  st codes: 0 normal, 1 drive, 2 cross, 3 drag-back, 4 tackle, 5 slide, 6 block, 7 stunned/down, 8 charging, 9 lockout.
- `{t:"fx", k, x, y}` labels: GREEN EARLY LATE ANKLES! BLOCKED SWATTED WALLED STRIPPED SLIDE! WHIFF BIT CLEAR IT
  CLEARED CLOCK OUT GOAL +2 MISS LEFT
- `{t:"shot", x, y, made, pts, tm}` · `{t:"score", sc, by, pts}`
- `{t:"end", sc, winner (team or −1), ranked, elo?: {before, after}}` then the socket stays open (chat) until the client leaves.
- `{t:"chat", n, text, ts}` broadcast to every socket · `{t:"stats", online, games, queue:{1,2,3}}` every 5 s
- `{t:"error", msg}`
Names: ≤16 chars of `[A-Za-z0-9 _-]`, default "Player". Chat text: strip control chars, ≤140 chars; clients must
render it with textContent (never innerHTML).
`GET /api/stats` → `{online, games, queue:{"1":n,"2":n,"3":n}}`. Routes: `/game` → game.html,
`/play3d` → 302 to `/play?view=3d`.

## Client: game page `/game?mode=queue|cpu|room|practice|learn&size=1&code=&view=2d|3d` (B)
Full-screen, no site header, background `#0E1117`. `game-core.js` (ES module) owns networking, input, interpolation
(render 100 ms behind, lerp between snapshots), HUD DOM, local practice sim, sound; it dynamically imports
`/render2d.js` or `/render3d.js` and can switch live (HUD "3D"/"2D" button, updates URL with history.replaceState).
Name from localStorage `pl_name` (try/catch), default "Player".

**Renderer interface (both renderers export exactly this):**
```js
export function createRenderer(container /* HTMLElement, fills it */, info /* {W,H,size} */) {
  return {
    frame(view) {},   // every requestAnimationFrame
    fx(evt) {},       // {k, x, y} floating label at pitch coords
    resize() {},
    destroy() {},     // remove canvas, cancel nothing else, free GPU resources
  };
}
view = {
  now,                                   // performance.now()
  players: [{ i, x, y, vx, vy, face, st, team, name, you, carrier, bot }],
  ball: { x, y, z, owner },
  off, clr,                              // team on offense, must-clear flag
  meter: { i, m } | null,                // charging player index and 0..1
  green: [0.74, 0.84],
  shots: [{ x, y, made }],               // last 30 resolved shots
  youTeam,
}
```
**HUD (game-core, DOM over the renderer):**
- Top-left: `‹` back (→ /play), view toggle button ("3D" when in 2D, "2D" when in 3D), fullscreen toggle.
- Top-center scoreboard: `[● YOU-team score] [shot clock big, gray; small "To 11" under] [score  opp name]`;
  a 2px bar under the team on offense (white for your team, red `#E5484D` for the other). Your side shows "YOU" in 1s, "Your team" in 2s/3s;
  other side shows the opponent's name in 1s, "Them" otherwise. Under it a tiny green line `60 fps · 27 ms` (fps + ping).
- Top-right: sound toggle (WebAudio oscillator blips: kick, whistle on goal), chat toggle (panel with chat log + input).
- Bottom-left: controls hint text for your current role:
  offense carrier `WASD move · SPACE hold shoot · tap fake · J / L cross · K drag-back · I drive` (+ `· U pass` in 2s/3s),
  off ball `WASD move · I sprint · U call for it`, defense `WASD move · J tackle · SPACE / L / I block · K slide`.
- `learn` mode: on-screen keycaps panel bottom-center (W A S D arrows, SPACE "Hold shoot · tap fake", J "Cross ←",
  K "Drag-back", L "Cross →", I "Drive") that highlight while pressed, with role label "OFFENSE"/"DEFENSE" above.
- Waiting (queue/room): right side panel 360px: "● Finding an opponent", big timer `0:07`, "Bots fill empty seats after 15 s",
  [Cancel] (→ /play); for rooms: code + copy-link button + host-only [Start now]. Meanwhile a chip on the pitch
  "Searching 0:07 · Move to play" and the LOCAL practice sim runs (you + ball + goal; shooting uses the same meter and a
  simplified p = base*(0.45+0.55q) roll; no defenders). `practice` and `learn` modes are local-only (no websocket).
- End overlay: "You win" / "You lose" / "Draw", final score, Elo change if ranked (e.g. `1313 → 1329 (+16)`),
  [Play again] (same params) [Back to lobby].
- Keyboard: WASD + arrows move, SPACE/J/K/L/I/U buttons; prevent page scroll. Touch: joystick left; buttons right
  (Shoot, Cross ←, Cross →, Drag, Drive, Pass) mapped to the same bits.

## 2D renderer `render2d.js` (B)
Canvas, devicePixelRatio ≤ 2, fits the half pitch (contain) with top margin for the goal. Look: near-black pitch
`#16191F` with very subtle mowing stripes and a soft radial vignette, thin gold lines `#C9A227` at 70 % for touchline,
box, six-yard box, penalty spot, arc, halfway line (bottom edge) with the center-circle half; goal drawn above y=0 as a
white net box with posts; brand text "pitchlab take-on" in gold bold above the top-left of the pitch. Dashed clear line
at CLEAR_Y only while `clr` (with a small "CLEAR IT" label at the right end).
Players: top-down stylized figures (shoulders/torso ellipse in team color, darker shorts, head circle, two arm stubs
rotated by `face`, shirt number), size ~2.2×PLAYER_R; stunned = tilted + grey; slide = elongated; block = arms out.
Cyan ring under you; white ▼ above you; small ▼ in team color above the carrier. Movement trails: last 45 positions per
player as a fading line (light grey for team 0, red `#E5484D` for team 1). Ball: white circle, shadow offset by z.
Shot meter: vertical bar 6×40 px right of the charging player with a green band for the window and a moving marker.
Shot markers: made = gold star, missed = red dot at release spot. fx labels: bold italic uppercase text that rises 30 px
and fades over 0.9 s; colors ANKLES!/WALLED/STRIPPED red `#E5484D`, GREEN green `#22C55E`, EARLY/LATE amber, GOAL/+2 gold,
others white; GOAL also shows a large "+1"/"+2" near the goal.

## 3D renderer `render3d.js` (C)
three.js from `/vendor/three.module.min.js`. Bright daytime stadium (contrast to the 2D dark look): grass pitch with
mowing stripes (CanvasTexture), white lines matching the geometry, full goal (posts, bar, net) at y=0, stands on three
sides with pale stone/white tiers and gold trim, soft sky. Map pitch (x, y, z) → three (X = x/10 − 34, Z = y/10 − 26.25,
Y = z/10). Players: stylized low-poly athletes (legs, torso, arms, head; team-colored shirt, white/dark shorts) facing
`face`, simple run bob when moving; stunned = lean/fall; slide = lying low. Name tag sprites (sizeAttenuation false),
"YOU" tag + cyan ring under you. Ball with pentagon texture rolling by distance. Camera: elevated broadcast view from
behind the halfway line looking at the goal, following ball x softly; mouse wheel / buttons zoom.
Shot meter as a sprite bar beside the charging player. fx labels as floating sprites (same colors as 2D).
Shot markers on the grass (gold star decal for made, red disc for miss). Trails optional.

## Lobby `/play` (D) — party-style layout (site header from app.js stays)
Left sidebar (desktop): Play [2D | 3D toggle], Party, Rankings, Learn to play, Shoot around; links to the analytics pages.
Center: "Your team" card (big initial avatar, name input, Elo from /api/leaders or "1200"), "Invite friends" dashed card
(creates a room code, shows link `/game?mode=room&size=N&code=XXXX&view=..` + copy), "Have a code? [ ] Join".
Tabs under it: Lobby chat (connect `/ws?mode=lobby&name=`, live chat, input "Message the lobby", Enter sends) | Rankings
(top 20 from /api/leaders).
Right panel: "Opponent" segmented: CPU (Co-op) · Online (Ranked) · Each other (Invite first); "Size": 1s 1v1 · 2s 2v2 ·
3s 3v3; helper text e.g. "Ranked on the 2s ladder. The matchmaker fills the open seat."; big primary button
"Find 2s" (Online) / "Play CPU" / "Create room"; secondary [Learn to play] [Shoot around]; live "● N players online ·
N games played" and queue counts. Primary button color for this page: light cyan `#67D4F5` with dark text (like the
reference), everything else per the site tokens. Selections persist in localStorage (try/catch). Mobile: single column.
Also: index.html hero becomes "HALF PITCH · 1V1" / title "TAKE-ON" with "3D" in gold / copy "One ball, one defender, one
goal. First to 11. Score it, keep it." / button "▶ PLAY TAKE-ON" → /play; the tool cards for the game point to
/play and /play?view=3d with Take-On names. app.js nav label "Play" stays.
