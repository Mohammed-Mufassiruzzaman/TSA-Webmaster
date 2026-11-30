/* pitchlab demo dataset: window.PL_DATA
 * Every player, club, shot and league here is FICTIONAL.
 * Generated with a seeded PRNG (mulberry32), so every page load sees the same numbers.
 * players[].team is the club's 3-letter short code (see teams[].short).
 */
(function () {
  'use strict';

  var state = 20261130;
  function rng() {
    state = (state + 0x6D2B79F5) | 0;
    var t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function R(a, b) { return a + (b - a) * rng(); }
  function RI(a, b) { return Math.floor(R(a, b + 1)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }

  var LEAGUE = 'Premier Circuit';

  var TEAM_DEFS = [
    ['Harbor City FC', 'HCF', '#4FB6A8'],
    ['Northgate United', 'NGU', '#E0574F'],
    ['Ashford Rovers', 'ASH', '#9B7BE6'],
    ['Vale Park Town', 'VPT', '#7CC36B'],
    ['Kestrel FC', 'KES', '#F2A65A'],
    ['Morrow Athletic', 'MOR', '#5AB0FF'],
    ['Ironbridge FC', 'IRO', '#B0B5BF'],
    ['Saltmarsh Wanderers', 'SAL', '#E07BB0'],
    ['Cloudmere City', 'CLM', '#66D1E8'],
    ['Brackenfield FC', 'BRA', '#C98A4B'],
    ['Eastwick Albion', 'EAS', '#8FD16A'],
    ['Lantern Hill FC', 'LHF', '#D9667A']
  ];

  var FIRST = ['Mateo', 'Kofi', 'Lars', 'Ravi', 'Tomas', 'Yusuf', 'Ilya', 'Diego', 'Sami', 'Anton',
    'Felix', 'Omar', 'Jonas', 'Eero', 'Benji', 'Rafa', 'Nikolai', 'Kwame', 'Pieter', 'Hugo',
    'Dario', 'Ezra', 'Amir', 'Tobias', 'Sota', 'Luca', 'Malik', 'Arvid', 'Noel', 'Teo'];
  var LAST = ['Varga', 'Mensah', 'Lindqvist', 'Rao', 'Novak', 'Demir', 'Petrov', 'Ortega', 'Haddad', 'Kovac',
    'Brandt', 'Nasser', 'Berg', 'Salo', 'Adeyemi', 'Duarte', 'Sokolov', 'Owusu', 'Visser', 'Laurent',
    'Ricci', 'Okafor', 'Farah', 'Keller', 'Tanaka', 'Moretti', 'Aziz', 'Holm', 'Quinn', 'Vidal'];

  // 5 players per club: GK, two DF, MF, FW (60 in total)
  var POS_SLOTS = ['GK', 'DF', 'DF', 'MF', 'FW'];

  var players = [];
  var nextId = 0;
  TEAM_DEFS.forEach(function (td) {
    POS_SLOTS.forEach(function (pos) {
      var i = nextId;
      nextId += 1;
      var q = rng(); // rough quality, 0..1
      var p = {
        id: nextId,
        name: FIRST[i % 30] + ' ' + LAST[(7 * i + Math.floor(i / 30)) % 30],
        team: td[1],
        pos: pos,
        age: RI(19, 34),
        min: pos === 'GK' ? RI(2500, 3420) : RI(1100, 3300)
      };
      if (pos === 'FW') {
        p.goals = clamp(Math.round(4 + 22 * q + R(-2, 2)), 4, 28);
        p.xg = r1(p.goals * R(0.85, 1.15));
        p.npxg = r1(p.xg * R(0.84, 0.94));
        p.shots = Math.round(p.xg / R(0.12, 0.17));
        p.assists = clamp(Math.round(1 + 8 * q + R(-1, 1)), 0, 14);
        p.xa = r1(p.assists * R(0.7, 1.05));
        p.keyPasses = RI(18, 45);
        p.progPasses = RI(55, 120);
        p.progCarries = RI(80, 170);
        p.tackles = RI(8, 25);
        p.interceptions = RI(4, 12);
        p.pressures = RI(200, 380);
        p.passPct = r1(R(70, 82));
        p.dribbleSucc = r1(R(40, 60));
        p.aerialPct = r1(R(35, 60));
      } else if (pos === 'MF') {
        p.goals = clamp(Math.round(1 + 8 * q * R(0.6, 1)), 1, 9);
        p.xg = r1(p.goals * R(0.6, 1.1) + R(0.2, 1.2));
        p.npxg = r1(p.xg * R(0.9, 0.98));
        p.shots = Math.round(p.xg / R(0.09, 0.13)) + RI(5, 15);
        p.assists = RI(3, 14);
        p.xa = r1(p.assists * R(0.8, 1.1));
        p.keyPasses = RI(35, 75);
        p.progPasses = RI(160, 320);
        p.progCarries = RI(70, 140);
        p.tackles = RI(35, 70);
        p.interceptions = RI(25, 55);
        p.pressures = RI(250, 400);
        p.passPct = r1(R(80, 90));
        p.dribbleSucc = r1(R(45, 62));
        p.aerialPct = r1(R(30, 50));
      } else if (pos === 'DF') {
        p.goals = RI(0, 3);
        p.xg = r1(p.goals * R(0.6, 1.1) + R(0.3, 1.4));
        p.npxg = r1(p.xg * R(0.9, 0.98));
        p.shots = Math.round(p.xg / 0.09) + RI(2, 10);
        p.assists = RI(0, 4);
        p.xa = r1(p.assists * 0.9 + R(0.3, 1.2));
        p.keyPasses = RI(8, 25);
        p.progPasses = RI(100, 220);
        p.progCarries = RI(40, 110);
        p.tackles = RI(60, 105);
        p.interceptions = RI(45, 85);
        p.pressures = RI(300, 500);
        p.passPct = r1(R(78, 90));
        p.dribbleSucc = r1(R(30, 55));
        p.aerialPct = r1(R(52, 74));
      } else {
        // GK
        p.goals = 0;
        p.xg = 0;
        p.npxg = 0;
        p.shots = 0;
        p.assists = RI(0, 1);
        p.xa = r1(p.assists * R(0.2, 0.6));
        p.keyPasses = RI(0, 3);
        p.progPasses = RI(120, 260);
        p.progCarries = RI(0, 6);
        p.tackles = 0;
        p.interceptions = RI(0, 4);
        p.pressures = RI(10, 40);
        p.passPct = r1(R(60, 80));
        p.dribbleSucc = 0;
        p.aerialPct = r1(R(40, 60));
      }
      p.impact = r1(clamp((p.pos === 'GK' ? -1.2 + 2.6 * q : -2.6 + 6.2 * q) + R(-0.8, 0.8), -3, 5));
      players.push(p);
    });
  });

  // Shot maps for the six top forwards. Shots are generated first so their
  // goals, xG and shot counts agree with the list they are drawn from.
  var shots = {};
  players
    .filter(function (p) { return p.pos === 'FW'; })
    .sort(function (a, b) { return b.goals - a.goals; })
    .slice(0, 6)
    .forEach(function (p) {
      var n = RI(30, 80);
      var target = Math.min(p.xg, n * 0.42);
      var raw = [];
      var total = 0;
      var k;
      for (k = 0; k < n; k++) {
        var x = 75 + RI(0, 29);
        var y = R(12, 56);
        var d = Math.sqrt((105 - x) * (105 - x) + (y - 34) * (y - 34));
        var v = (0.55 * Math.exp(-d / 8) + 0.02) * R(0.6, 1.4);
        raw.push({ x: x, y: y, v: v });
        total += v;
      }
      var scale = target / total;
      var goals = 0;
      var xgSum = 0;
      var list = raw.map(function (s) {
        var xg = r2(clamp(s.v * scale, 0.01, 0.8));
        var result;
        if (rng() < xg) {
          result = 'goal';
          goals += 1;
        } else {
          var u = rng();
          result = u < 0.38 ? 'saved' : (u < 0.83 ? 'missed' : 'blocked');
        }
        xgSum += xg;
        return { x: s.x, y: s.y, xg: xg, result: result };
      });
      shots[p.id] = list;
      p.shots = n;
      p.goals = goals;
      p.xg = r1(xgSum);
      p.npxg = r1(p.xg * 0.92);
    });

  var teams = TEAM_DEFS.map(function (td) {
    var mine = players.filter(function (p) { return p.team === td[1]; });
    var listedGoals = mine.reduce(function (s, p) { return s + p.goals; }, 0);
    var s = rng(); // club strength, 0..1
    var gf = listedGoals + RI(20, 40) + Math.round(s * 10);
    var ga = Math.round(72 - 30 * s + R(-6, 6));
    var d = RI(6, 11);
    var w = clamp(Math.round(38 * (0.2 + 0.55 * s) + R(-2, 2)), 6, 38 - d - 3);
    var l = 38 - w - d;
    return {
      name: td[0],
      short: td[1],
      color: td[2],
      played: 38,
      w: w,
      d: d,
      l: l,
      gf: gf,
      ga: ga,
      xg: r1(gf * R(0.9, 1.1)),
      xga: r1(ga * R(0.9, 1.1))
    };
  });

  var glossary = [
    { term: 'xG (expected goals)', def: 'The chance a shot becomes a goal, estimated from where it was taken and how. 0.05 is a long-range hopeful effort; 0.8 is a tap-in.' },
    { term: 'npxG', def: 'Non-penalty xG. Strips out spot kicks so a striker is judged on open play.' },
    { term: 'xA (expected assists)', def: 'The xG of the shots a player’s passes set up. Measures chance creation, not just the final pass.' },
    { term: 'xGA (expected goals against)', def: 'The xG of the shots a team concedes. Shows defensive quality beyond the goals that happened to go in.' },
    { term: 'Key pass', def: 'A pass that leads directly to a shot.' },
    { term: 'Progressive pass', def: 'A completed pass that moves the ball at least 10 metres toward the opponent’s goal, or into the box.' },
    { term: 'Progressive carry', def: 'A run with the ball that takes it significantly toward the opponent’s goal.' },
    { term: 'PPDA', def: 'Passes allowed per defensive action: the opponent’s passes in their own build-up zone divided by the team’s pressing actions there. Lower means a more aggressive press.' },
    { term: 'PIM+', def: 'pitchlab’s invented all-round impact metric. Blends scoring, creating, defending and carrying, scaled so 0 is an average starter. Range −3.0 to +5.0.' },
    { term: 'Percentile', def: 'A player’s rank within a group, from 0 to 100. The 80th percentile means better than 80% of the group.' },
    { term: 'Per 90', def: 'A count stat scaled to 90 minutes: value × 90 ÷ minutes played. Makes players with different minutes comparable.' },
    { term: 'Goals minus xG', def: 'Goals scored minus expected goals. Positive means finishing above the quality of chances taken.' },
    { term: 'xG per shot', def: 'Average xG of a player’s shots. High means good shot selection.' },
    { term: 'Pass completion %', def: 'Share of attempted passes that reach a teammate.' },
    { term: 'Dribble success %', def: 'Share of take-ons that get past the defender.' },
    { term: 'Aerial win %', def: 'Share of aerial duels won.' },
    { term: 'Tackle', def: 'Taking the ball off an opponent by challenging them directly.' },
    { term: 'Interception', def: 'Cutting out a pass that was aimed at an opponent.' },
    { term: 'Pressure', def: 'A defensive action within a few metres of an opponent on the ball, trying to win it back.' },
    { term: 'Shot map', def: 'A plot of every shot, placed where it was taken and sized by xG.' }
  ];

  window.PL_DATA = {
    fictional: true,
    league: LEAGUE,
    players: players,
    teams: teams,
    shots: shots,
    glossary: glossary
  };
})();
