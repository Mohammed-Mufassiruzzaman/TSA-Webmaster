/* pitchlab shared script.
 * Renders the shared header (#site-header) and footer (#site-footer) on every page,
 * and exposes small helpers on window.PL for the page scripts.
 */
(function () {
  'use strict';

  var PL = (window.PL = window.PL || {});

  PL.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  PL.qp = function (k) {
    try {
      return new URLSearchParams(window.location.search).get(k);
    } catch (e) {
      return null;
    }
  };

  PL.fmt = function (v, dp) {
    if (v == null || isNaN(v)) return '—';
    dp = dp || 0;
    return Number(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  };

  PL.sgn = function (v, dp) {
    return (v > 0 ? '+' : '') + PL.fmt(v, dp);
  };

  // Stat definitions shared by stats, pvp and the radar.
  // per90: count stat (shown per 90 minutes when asked). pct: already a percentage.
  PL.METRICS = [
    { key: 'goals', label: 'Goals', short: 'Gls', per90: true, dp: 0 },
    { key: 'xg', label: 'Expected goals', short: 'xG', per90: true, dp: 2 },
    { key: 'npxg', label: 'Non-penalty xG', short: 'npxG', per90: true, dp: 2 },
    { key: 'assists', label: 'Assists', short: 'Ast', per90: true, dp: 0 },
    { key: 'xa', label: 'Expected assists', short: 'xA', per90: true, dp: 2 },
    { key: 'shots', label: 'Shots', short: 'Sh', per90: true, dp: 0 },
    { key: 'keyPasses', label: 'Key passes', short: 'KP', per90: true, dp: 0 },
    { key: 'progPasses', label: 'Progressive passes', short: 'PrgP', per90: true, dp: 0 },
    { key: 'progCarries', label: 'Progressive carries', short: 'PrgC', per90: true, dp: 0 },
    { key: 'tackles', label: 'Tackles', short: 'Tkl', per90: true, dp: 0 },
    { key: 'interceptions', label: 'Interceptions', short: 'Int', per90: true, dp: 0 },
    { key: 'pressures', label: 'Pressures', short: 'Pres', per90: true, dp: 0 },
    { key: 'passPct', label: 'Pass completion %', short: 'Pass%', per90: false, dp: 1, pct: true },
    { key: 'dribbleSucc', label: 'Dribble success %', short: 'Drb%', per90: false, dp: 1, pct: true },
    { key: 'aerialPct', label: 'Aerial win %', short: 'Air%', per90: false, dp: 1, pct: true },
    { key: 'impact', label: 'PIM+ impact', short: 'PIM+', per90: false, dp: 1, signed: true }
  ];

  PL.metric = function (key) {
    for (var i = 0; i < PL.METRICS.length; i++) {
      if (PL.METRICS[i].key === key) return PL.METRICS[i];
    }
    return null;
  };

  // Value of a metric for a player, optionally per 90 minutes.
  PL.val = function (p, m, per90) {
    var v = p[m.key];
    if (per90 && m.per90) return p.min ? (v * 90) / p.min : 0;
    return v;
  };

  // Percentile (0..100) of v within arr. Ties count half.
  PL.pctRank = function (arr, v) {
    var n = arr.length;
    if (!n) return 50;
    var lt = 0;
    var eq = 0;
    for (var i = 0; i < n; i++) {
      if (arr[i] < v) lt++;
      else if (arr[i] === v) eq++;
    }
    return ((lt + eq / 2) / n) * 100;
  };

  PL.teamMap = function () {
    var map = {};
    window.PL_DATA.teams.forEach(function (t) { map[t.short] = t; });
    return map;
  };

  var LOGO =
    '<svg class="logo" viewBox="0 0 28 28" aria-hidden="true">' +
    '<defs><linearGradient id="pl-g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#FFCD57"/><stop offset="1" stop-color="#E89B2A"/></linearGradient></defs>' +
    '<circle cx="14" cy="14" r="13" fill="url(#pl-g)"/>' +
    '<path d="M14 8.2l4.1 3-1.6 4.8h-5L10 11.2z" fill="#131720"/>' +
    '<path d="M14 8.2V3.6M18.1 11.2l4.4-1.4M16.5 16l2.7 3.7M11.5 16l-2.7 3.7M10 11.2l-4.4-1.4" ' +
    'stroke="#131720" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';

  var PILLS = [['/stats', 'Stats'], ['/play', 'Play'], ['/pvp', 'Compare'], ['/shotmap', 'Shot Map']];
  var TABS = [['/', 'Home'], ['/stats', 'Stats'], ['/pvp', 'Compare'], ['/shotmap', 'Shot Map'],
    ['/teams', 'Teams'], ['/glossary', 'Glossary'], ['/play', 'Play']];
  var LEAGUES = [['All', 'All leagues'], ['EPL-style', 'Premier Circuit'], ['Liga-style', 'Liga Norte']];

  function currentPath() {
    var p = window.location.pathname.replace(/\/+$/, '').replace(/\.html$/, '');
    return p === '' || p === '/index' ? '/' : p;
  }

  function link(list, cur, cls) {
    return list.map(function (x) {
      var on = cur === x[0];
      return '<a href="' + x[0] + '" class="' + cls + (on ? ' active' : '') + '"' +
        (on ? ' aria-current="page"' : '') + '>' + x[1] + '</a>';
    }).join('');
  }

  function renderHeader() {
    var el = document.getElementById('site-header');
    if (!el) return;
    var cur = currentPath();
    var leagues = LEAGUES.map(function (l, i) {
      return '<button type="button" class="seg-btn' + (i === 0 ? ' active' : '') + '" aria-pressed="' +
        (i === 0 ? 'true' : 'false') + '" title="' + l[1] + '">' + l[0] + '</button>';
    }).join('');
    el.innerHTML =
      '<header class="hdr">' +
        '<div class="hdr-row1"><div class="wrap">' +
          '<a class="brand" href="/" aria-label="pitchlab home">' + LOGO +
            '<span>pitch<span class="lab">lab</span></span></a>' +
          '<nav class="hdr-pills" aria-label="Main">' + link(PILLS, cur, '') + '</nav>' +
          '<form class="hsearch" action="/stats" method="get" role="search">' +
            '<input class="input" id="hsearch-input" type="search" name="q" autocomplete="off" ' +
              'placeholder="Search players…" aria-label="Search players">' +
            '<kbd aria-hidden="true">⌘K</kbd>' +
          '</form>' +
          '<a class="btn btn-primary btn-play" href="/play">Play 1v1</a>' +
        '</div></div>' +
        '<div class="hdr-row2"><div class="wrap">' +
          '<div class="seg league" role="group" aria-label="League">' + leagues + '</div>' +
          '<nav class="hdr-tabs" aria-label="Pages">' + link(TABS, cur, '') + '</nav>' +
        '</div></div>' +
      '</header>';

    el.addEventListener('click', function (e) {
      var b = e.target.closest('.league .seg-btn');
      if (!b) return;
      PL.$$('.league .seg-btn', el).forEach(function (x) {
        var on = x === b;
        x.classList.toggle('active', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        var input = document.getElementById('hsearch-input');
        if (input && input.offsetParent !== null) {
          e.preventDefault();
          input.focus();
        }
      }
    });
  }

  function renderFooter() {
    var el = document.getElementById('site-footer');
    if (!el) return;
    el.innerHTML = '<footer class="ftr"><div class="wrap">pitchlab · fictional demo data · built on Cloudflare Workers</div></footer>';
  }

  PL.$ = function (sel, root) { return (root || document).querySelector(sel); };
  PL.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  renderHeader();
  renderFooter();
})();
