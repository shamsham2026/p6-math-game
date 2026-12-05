/**
 * Topic icons and question diagrams (P6 topics, plus weight, time, parallel lines, quadrilaterals, triangles).
 */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function iconSvg(inner) {
    return (
      '<span class="topic-icon" aria-hidden="true">' +
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" class="topic-icon-svg">' +
      inner +
      '</svg></span>'
    );
  }

  var ICONS = {
    mul:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<path d="M16 16 L32 32 M32 16 L16 32" class="ti-cross"/>',
    div:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<circle cx="24" cy="14" r="2.2" class="ti-dot"/>' +
      '<line x1="12" y1="24" x2="36" y2="24" class="ti-cross"/>' +
      '<circle cx="24" cy="34" r="2.2" class="ti-dot"/>',
    brackets:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="30" text-anchor="middle" class="ti-tiny" style="font-size:18px;font-weight:800">( )</text>',
    muladd:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<path d="M12 18 L20 26 M20 18 L12 26" class="ti-cross"/>' +
      '<path d="M31 17 L31 27 M26 22 L36 22" class="ti-cross"/>',
    weight:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<polygon points="24,12 20,20 28,20" class="ti-shape"/>' +
      '<line x1="10" y1="22" x2="38" y2="22" class="ti-cross"/>' +
      '<path d="M10 22 L6 32 L16 32 Z" class="ti-shape"/>' +
      '<path d="M38 22 L32 32 L42 32 Z" class="ti-shape"/>',
    time24:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<circle cx="24" cy="24" r="12" class="ti-shape" fill="none"/>' +
      '<line x1="24" y1="24" x2="24" y2="16" class="ti-cross"/>' +
      '<line x1="24" y1="24" x2="30" y2="26" class="ti-cross"/>' +
      '<text x="24" y="42" text-anchor="middle" class="ti-tiny">24</text>',
    parallel:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<line x1="12" y1="18" x2="36" y2="18" class="ti-cross"/>' +
      '<line x1="12" y1="30" x2="36" y2="30" class="ti-cross"/>' +
      '<path d="M20 18 l3 -3 l0 6 z" class="ti-bar"/>' +
      '<path d="M20 30 l3 -3 l0 6 z" class="ti-bar"/>',
    para:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<polygon points="14,32 30,32 36,16 20,16" class="ti-shape"/>',
    triangle:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<polygon points="24,12 12,34 36,34" class="ti-shape"/>',
    frac:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="21" text-anchor="middle" class="ti-tiny" style="font-size:15px;font-weight:800">1</text>' +
      '<line x1="15" y1="25" x2="33" y2="25" class="ti-cross"/>' +
      '<text x="24" y="39" text-anchor="middle" class="ti-tiny" style="font-size:15px;font-weight:800">2</text>',
    dec:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="31" text-anchor="middle" class="ti-tiny" style="font-size:16px;font-weight:800">0.5</text>',
    pct:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="32" text-anchor="middle" class="ti-tiny" style="font-size:20px;font-weight:800">%</text>',
    ratio:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="31" text-anchor="middle" class="ti-tiny" style="font-size:15px;font-weight:800">2:3</text>',
    speed:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<path d="M12 30 L34 18" class="ti-cross"/>' +
      '<path d="M34 18 l-8 1 l5 6 z" class="ti-bar"/>' +
      '<text x="24" y="42" text-anchor="middle" class="ti-tiny" style="font-size:9px;font-weight:700">km/h</text>',
    alg:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="33" text-anchor="middle" class="ti-tiny" style="font-size:22px;font-weight:800;font-style:italic">x</text>',
    circle:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<circle cx="24" cy="24" r="11" class="ti-shape" fill="none"/>' +
      '<circle cx="24" cy="24" r="1.8" class="ti-dot"/>' +
      '<line x1="24" y1="24" x2="35" y2="24" class="ti-cross"/>',
    vol:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<polygon points="24,12 34,17 34,29 24,34 14,29 14,17" class="ti-shape"/>' +
      '<line x1="24" y1="12" x2="24" y2="34" class="ti-cross"/>' +
      '<line x1="14" y1="17" x2="34" y2="29" class="ti-cross"/>' +
      '<line x1="34" y1="17" x2="14" y2="29" class="ti-cross"/>',
    stats:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<rect x="13" y="26" width="6" height="8" class="ti-shape"/>' +
      '<rect x="21" y="20" width="6" height="14" class="ti-shape"/>' +
      '<rect x="29" y="15" width="6" height="19" class="ti-shape"/>',
    avg:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<line x1="18" y1="16" x2="30" y2="16" class="ti-cross"/>' +
      '<text x="24" y="33" text-anchor="middle" class="ti-tiny" style="font-size:19px;font-weight:800;font-style:italic">x</text>',
    dec4:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="31" text-anchor="middle" class="ti-tiny" style="font-size:16px;font-weight:800">0.5</text>',
    frac4:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="21" text-anchor="middle" class="ti-tiny" style="font-size:15px;font-weight:800">1</text>' +
      '<line x1="15" y1="25" x2="33" y2="25" class="ti-cross"/>' +
      '<text x="24" y="39" text-anchor="middle" class="ti-tiny" style="font-size:15px;font-weight:800">2</text>',
    conv:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<text x="24" y="20" text-anchor="middle" class="ti-tiny" style="font-size:13px;font-weight:800">1/2</text>' +
      '<path d="M14 29 h20 m0 0 l-4 -3 m4 3 l-4 3" class="ti-cross" fill="none"/>' +
      '<text x="24" y="42" text-anchor="middle" class="ti-tiny" style="font-size:13px;font-weight:800">0.5</text>',
    capvol:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<path d="M24 13 C24 13 16 24 16 29 a8 8 0 0 0 16 0 C32 24 24 13 24 13 z" class="ti-shape"/>' +
      '<text x="24" y="34" text-anchor="middle" class="ti-tiny" style="font-size:10px;font-weight:800">L</text>',
    solids:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<polygon points="24,12 34,17 34,29 24,34 14,29 14,17" class="ti-shape"/>' +
      '<line x1="24" y1="12" x2="24" y2="34" class="ti-cross"/>' +
      '<line x1="14" y1="17" x2="34" y2="29" class="ti-cross"/>' +
      '<line x1="34" y1="17" x2="14" y2="29" class="ti-cross"/>',
    nets:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<rect x="20" y="12" width="8" height="8" class="ti-shape"/>' +
      '<rect x="12" y="20" width="8" height="8" class="ti-shape"/>' +
      '<rect x="20" y="20" width="8" height="8" class="ti-shape"/>' +
      '<rect x="28" y="20" width="8" height="8" class="ti-shape"/>' +
      '<rect x="20" y="28" width="8" height="8" class="ti-shape"/>',
    sym:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<polygon points="23,14 14,34 23,34" class="ti-shape"/>' +
      '<polygon points="25,14 34,34 25,34" class="ti-shape"/>' +
      '<line x1="24" y1="10" x2="24" y2="38" class="ti-cross" stroke-dasharray="3 2"/>',
    mixper:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<rect x="12" y="16" width="14" height="10" class="ti-shape" fill="none"/>' +
      '<circle cx="32" cy="30" r="6" class="ti-shape" fill="none"/>',
    cross:
      '<circle cx="24" cy="24" r="20" class="ti-bg"/>' +
      '<rect x="12" y="14" width="14" height="14" class="ti-shape" fill="none"/>' +
      '<rect x="22" y="22" width="14" height="14" class="ti-shape" fill="none"/>'
  };

  function topicIcon(id) {
    return iconSvg(ICONS[id] || ICONS.mul);
  }

  function feedbackIcon(ok) {
    if (ok) {
      return (
        '<span class="fb-icon" aria-hidden="true">' +
        '<svg viewBox="0 0 32 32" class="fb-svg">' +
        '<circle cx="16" cy="16" r="15" class="fb-circle ok"/>' +
        '<path d="M9 16.5 L14 21.5 L23 11" class="fb-check" fill="none"/>' +
        '</svg></span>'
      );
    }
    return (
      '<span class="fb-icon" aria-hidden="true">' +
      '<svg viewBox="0 0 32 32" class="fb-svg">' +
      '<circle cx="16" cy="16" r="15" class="fb-circle no"/>' +
      '<path d="M11 11 L21 21 M21 11 L11 21" class="fb-cross" fill="none"/>' +
      '</svg></span>'
    );
  }

  function pad2(n) {
    return global.U ? global.U.pad2(n) : (n < 10 ? '0' : '') + n;
  }

  function timeDigital(h, m) {
    var t = pad2(h) + ':' + pad2(m);
    return '<span class="time-digital" role="math" aria-label="' + esc(t) + '">' + esc(t) + '</span>';
  }

  function timeStack(h, m) {
    var hh = pad2(h);
    var mm = pad2(m);
    return (
      '<span class="time-stack" role="math" aria-label="' + esc(hh + ' 時 ' + mm + ' 分') + '">' +
      '<span class="time-stack__pair"><span class="time-stack__num">' + esc(hh) + '</span>' +
      '<span class="time-stack__lab">時</span></span>' +
      '<span class="time-stack__pair"><span class="time-stack__num">' + esc(mm) + '</span>' +
      '<span class="time-stack__lab">分</span></span>' +
      '</span>'
    );
  }

  function wrap(svg, aria, cls) {
    return '<div class="q-diagram' + (cls ? ' ' + cls : '') + '">' +
      '<svg viewBox="0 0 320 168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(aria || '圖') + '">' +
      svg + '</svg></div>';
  }

  function verticalMul(a, b) {
    var width = Math.max(String(a).length, String(b).length + 1);
    function row(s, op) {
      var t = String(s);
      while (t.length < width) t = ' ' + t;
      return '<div class="vcalc__row">' + (op ? '<span class="vcalc__op">' + op + '</span>' : '') + esc(t) + '</div>';
    }
    return '<div class="vcalc" aria-label="' + esc(a + ' 乘 ' + b) + '">' +
      row(a) + row(b, '×') + '<div class="vcalc__bar"></div></div>';
  }

  function divBracket(divisor, dividend) {
    return '<div class="dcalc" aria-label="' + esc(dividend + ' 除以 ' + divisor) + '">' +
      '<span class="dcalc__div">' + esc(divisor) + '</span>' +
      '<span class="dcalc__box">' + esc(dividend) + '</span></div>';
  }

  /**
   * 數線（number line）：由 min 到 max 的橫線，marks 為 [{pos, label}]。
   * label 為 null 時只畫一個「?」記號（不標答案位，學生要自行求出）。
   */
  function numberLineSvg(min, max, marks, o) {
    o = o || {};
    var x0 = 34, x1 = 286, y = 84;
    var span = max - min;
    function px(v) { return Math.round(x0 + (x1 - x0) * (v - min) / span); }
    var body = '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x1 + 6) + '" y2="' + y + '" stroke="#92400e" stroke-width="3"/>' +
      '<polygon points="' + (x1 + 6) + ',' + y + ' ' + (x1 - 6) + ',' + (y - 5) + ' ' + (x1 - 6) + ',' + (y + 5) + '" fill="#92400e"/>';
    (marks || []).forEach(function (m) {
      var x = px(m.pos);
      body += '<line x1="' + x + '" y1="' + (y - 10) + '" x2="' + x + '" y2="' + (y + 10) + '" stroke="#92400e" stroke-width="2.5"/>';
      if (m.label == null) {
        body += '<circle cx="' + x + '" cy="' + (y - 22) + '" r="11" fill="#e4572e"/>' +
          '<text x="' + x + '" y="' + (y - 18) + '" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="bold">?</text>';
      } else {
        body += dimText(x, y + 30, String(m.label));
      }
    });
    var aria = '數線由 ' + min + ' 到 ' + max;
    return wrap(body, aria);
  }

  /**
   * 棒形模型（bar model）：按 value 比例分段的橫條。
   * segments 為 [{label, value}]；label 文字由出題者決定，只顯示已知資料，絕不標答案。
   */
  function barModelSvg(segments, o) {
    o = o || {};
    var unit = o.unit || '';
    var total = 0;
    segments.forEach(function (s) { total += s.value; });
    var colors = ['rgba(125,211,252,0.55)', 'rgba(253,230,138,0.65)', 'rgba(167,243,208,0.6)', 'rgba(252,165,165,0.55)', 'rgba(196,181,253,0.55)'];
    var x0 = 30, w = 260, y = 62, h = 40;
    var x = x0;
    var body = '';
    var labelsBelow = '';
    segments.forEach(function (s, i) {
      var segW = Math.round(w * s.value / total);
      var fill = colors[i % colors.length];
      body += '<rect x="' + x + '" y="' + y + '" width="' + segW + '" height="' + h + '" fill="' + fill + '" stroke="#92400e" stroke-width="2.5"/>';
      var label = s.label + (unit ? ' ' + unit : '');
      if (segW >= 52) {
        body += '<text x="' + (x + segW / 2) + '" y="' + (y + h / 2 + 5) + '" text-anchor="middle" font-size="14" fill="#292524">' + esc(label) + '</text>';
      } else {
        labelsBelow += dimText(x + segW / 2, y + h + 20, label);
      }
      x += segW;
    });
    body += labelsBelow;
    var aria = '棒形模型：' + segments.map(function (s) { return s.label; }).join('、');
    return wrap(body, aria);
  }

  function analogClock(h24, m) {
    var cx = 160, cy = 86, r = 62;
    var h = ((h24 % 24) % 12);
    var ha = (h * 30 + m * 0.5);
    var ma = m * 6;
    function tip(len, ang) {
      var a = (ang - 90) * Math.PI / 180;
      return Math.round(cx + len * Math.cos(a)) + ' ' + Math.round(cy + len * Math.sin(a));
    }
    var ticks = '';
    for (var i = 0; i < 12; i++) {
      var inner = i % 3 === 0 ? r - 12 : r - 7;
      ticks += '<line x1="' + tip(inner, i * 30).split(' ')[0] + '" y1="' + tip(inner, i * 30).split(' ')[1] +
        '" x2="' + tip(r - 2, i * 30).split(' ')[0] + '" y2="' + tip(r - 2, i * 30).split(' ')[1] +
        '" stroke="#92400e" stroke-width="' + (i % 3 === 0 ? 3 : 2) + '"/>';
    }
    function numAt(n, ang) {
      var p = tip(r - 24, ang).split(' ');
      return '<text x="' + p[0] + '" y="' + (Number(p[1]) + 4) + '" text-anchor="middle" class="clock-num">' + n + '</text>';
    }
    var face =
      '<circle cx="160" cy="86" r="70" class="clock-face"/>' +
      '<circle cx="160" cy="86" r="66" fill="none" stroke="#b45309" stroke-width="3"/>' +
      ticks +
      numAt(12, 0) + numAt(3, 90) + numAt(6, 180) + numAt(9, 270) +
      '<line x1="160" y1="86" x2="' + tip(28, ha).split(' ')[0] + '" y2="' + tip(28, ha).split(' ')[1] + '" class="clock-hour"/>' +
      '<line x1="160" y1="86" x2="' + tip(46, ma).split(' ')[0] + '" y2="' + tip(46, ma).split(' ')[1] + '" class="clock-min"/>' +
      '<circle cx="160" cy="86" r="4" fill="#292524"/>';
    return wrap(face, '時鐘', 'q-diagram--clock');
  }

  function digitalFace(h, m) {
    var t = pad2(h) + ':' + pad2(m);
    var svg =
      '<rect x="70" y="36" width="180" height="96" rx="16" class="lcd-body"/>' +
      '<text x="160" y="100" text-anchor="middle" class="lcd-text">' + esc(t) + '</text>';
    return wrap(svg, '電子鐘 ' + t, 'q-diagram--lcd');
  }

  function balance(leftText, rightText, tilt) {
    var angle = tilt === 'left' ? -8 : tilt === 'right' ? 8 : 0;
    var qMark = tilt === 'ask' ? '<text x="160" y="28" text-anchor="middle" class="bal-q">?</text>' : '';
    var svg =
      qMark +
      '<polygon points="160,108 146,132 174,132" class="bal-base"/>' +
      '<rect x="154" y="78" width="12" height="36" class="bal-stand"/>' +
      '<g transform="rotate(' + angle + ' 160 78)">' +
      '<rect x="48" y="72" width="224" height="8" rx="4" class="bal-beam"/>' +
      '<line x1="70" y1="80" x2="70" y2="108" class="bal-string"/>' +
      '<line x1="250" y1="80" x2="250" y2="108" class="bal-string"/>' +
      '<path d="M40 108 h60 l-8 22 h-44 z" class="bal-pan"/>' +
      '<path d="M220 108 h60 l-8 22 h-44 z" class="bal-pan"/>' +
      '</g>' +
      '<text x="70" y="158" text-anchor="middle" class="bal-label">' + esc(leftText) + '</text>' +
      '<text x="250" y="158" text-anchor="middle" class="bal-label">' + esc(rightText) + '</text>';
    var aria = '天平，左邊 ' + leftText + '，右邊 ' + rightText;
    return wrap(svg, aria, 'q-diagram--balance');
  }

  function scale(value, max, step, unitLabel) {
    var x0 = 36, x1 = 284, y = 78;
    var ticks = '';
    var n = Math.round(max / step);
    for (var i = 0; i <= n; i++) {
      var x = Math.round(x0 + (x1 - x0) * (i / n));
      var major = i % 2 === 0 || step >= max;
      ticks += '<line x1="' + x + '" y1="' + (y - (major ? 16 : 10)) + '" x2="' + x + '" y2="' + (y + 8) + '" class="scale-tick"/>';
      if (major || n <= 10) {
        ticks += '<text x="' + x + '" y="' + (y + 28) + '" text-anchor="middle" class="scale-num">' + (i * step) + '</text>';
      }
    }
    var px = Math.round(x0 + (x1 - x0) * (value / max));
    var svg =
      '<text x="160" y="28" text-anchor="middle" class="scale-title">' + esc(unitLabel) + '</text>' +
      '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" class="scale-bar"/>' +
      ticks +
      '<polygon points="' + px + ',' + (y - 34) + ' ' + (px - 8) + ',' + (y - 48) + ' ' + (px + 8) + ',' + (y - 48) + '" class="scale-ptr"/>' +
      '<line x1="' + px + '" y1="' + (y - 34) + '" x2="' + px + '" y2="' + (y - 6) + '" class="scale-ptr-line"/>';
    return wrap(svg, '磅的刻度，單位 ' + unitLabel, 'q-diagram--scale');
  }

  function blocks(count) {
    var s = '';
    for (var i = 0; i < count; i++) {
      s += '<rect x="' + (i * 14) + '" y="0" width="12" height="12" rx="2" class="bal-block"/>';
    }
    return s;
  }

  function balanceBlocks(leftCount, rightCount, tilt) {
    var angle = tilt === 'left' ? -8 : tilt === 'right' ? 8 : 0;
    var svg =
      '<polygon points="160,108 146,132 174,132" class="bal-base"/>' +
      '<rect x="154" y="78" width="12" height="36" class="bal-stand"/>' +
      '<g transform="rotate(' + angle + ' 160 78)">' +
      '<rect x="48" y="72" width="224" height="8" rx="4" class="bal-beam"/>' +
      '<line x1="70" y1="80" x2="70" y2="100" class="bal-string"/>' +
      '<line x1="250" y1="80" x2="250" y2="100" class="bal-string"/>' +
      '<path d="M40 100 h60 l-8 18 h-44 z" class="bal-pan"/>' +
      '<path d="M220 100 h60 l-8 18 h-44 z" class="bal-pan"/>' +
      '<g transform="translate(' + (70 - leftCount * 7) + ',102)">' + blocks(leftCount) + '</g>' +
      '<g transform="translate(' + (250 - rightCount * 7) + ',102)">' + blocks(rightCount) + '</g>' +
      '</g>';
    return wrap(svg, '天平左邊 ' + leftCount + ' 個砝碼，右邊 ' + rightCount + ' 個砝碼', 'q-diagram--balance');
  }

  function arrowOn(x1, y1, x2, y2, doubleMark) {
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2;
    var ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    var d = 'M -5 -4 L 1 0 L -5 4';
    var extra = doubleMark ? '<path d="M 2 -4 L 8 0 L 2 4" fill="none" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/>' : '';
    return '<g transform="translate(' + mx.toFixed(1) + ' ' + my.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')">' +
      '<path d="' + d + '" fill="none" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/>' + extra + '</g>';
  }

  function linePair(mode) {
    var body = '';
    var aria = '兩條直線';
    if (mode === 'parallel-h') {
      body =
        '<line x1="36" y1="58" x2="284" y2="58" class="geo-line"/>' +
        '<line x1="36" y1="112" x2="284" y2="112" class="geo-line"/>' +
        arrowOn(36, 58, 284, 58, false) + arrowOn(36, 112, 284, 112, false);
      aria = '兩條水平的平行線';
    } else if (mode === 'parallel-s') {
      body =
        '<line x1="48" y1="130" x2="200" y2="40" class="geo-line"/>' +
        '<line x1="110" y1="140" x2="262" y2="50" class="geo-line"/>' +
        arrowOn(48, 130, 200, 40, false) + arrowOn(110, 140, 262, 50, false);
      aria = '兩條斜向的平行線';
    } else if (mode === 'parallel-v') {
      body =
        '<line x1="110" y1="24" x2="110" y2="148" class="geo-line"/>' +
        '<line x1="200" y1="24" x2="200" y2="148" class="geo-line"/>' +
        arrowOn(110, 148, 110, 24, false) + arrowOn(200, 148, 200, 24, false);
      aria = '兩條直向的平行線';
    } else if (mode === 'cross') {
      body =
        '<line x1="40" y1="132" x2="280" y2="36" class="geo-line geo-line--hot"/>' +
        '<line x1="40" y1="36" x2="280" y2="132" class="geo-line geo-line--hot"/>' +
        '<circle cx="160" cy="84" r="5" class="geo-dot"/>';
      aria = '兩條相交的直線';
    } else {
      body =
        '<line x1="36" y1="110" x2="284" y2="110" class="geo-line geo-line--hot"/>' +
        '<line x1="70" y1="140" x2="250" y2="28" class="geo-line geo-line--hot"/>';
      aria = '一條水平線和一條斜線，方向不同';
    }
    return wrap(body, aria);
  }

  function parallelDistance(equal) {
    var y2 = equal ? 118 : 132;
    var gapLabel = equal ? '3 cm' : '5 cm';
    var svg =
      '<line x1="40" y1="48" x2="280" y2="48" class="geo-line"/>' +
      '<line x1="40" y1="' + y2 + '" x2="280" y2="' + y2 + '" class="geo-line"/>' +
      '<line x1="90" y1="48" x2="90" y2="' + y2 + '" class="geo-dim"/>' +
      '<line x1="210" y1="48" x2="210" y2="' + (equal ? y2 : 100) + '" class="geo-dim"/>' +
      '<text x="78" y="' + Math.round((48 + y2) / 2) + '" class="geo-dim-text">3 cm</text>' +
      '<text x="218" y="' + (equal ? Math.round((48 + y2) / 2) : 78) + '" class="geo-dim-text">' + gapLabel + '</text>';
    return wrap(svg, equal ? '兩條平行線，兩處距離都是 3 厘米' : '兩條不平行的線，距離不相同');
  }

  var SHAPES = {
    para: [[58, 36], [132, 36], [112, 92], [38, 92]],
    rect: [[36, 36], [148, 36], [148, 96], [36, 96]],
    square: [[52, 28], [124, 28], [124, 100], [52, 100]],
    trap: [[62, 36], [118, 36], [150, 100], [30, 100]],
    tri: [[90, 24], [28, 108], [152, 108]],
    irreg: [[34, 30], [132, 22], [156, 78], [40, 112]]
  };

  var SHAPE_NAMES = {
    para: '平行四邊形',
    rect: '長方形',
    square: '正方形',
    trap: '梯形',
    tri: '三角形',
    irreg: '一般四邊形'
  };

  function shapeName(kind) { return SHAPE_NAMES[kind] || kind; }

  function isParallelogramKind(kind) {
    return kind === 'para' || kind === 'rect' || kind === 'square';
  }

  function sidesParallel(kind, i, j) {
    if (i === j) return false;
    var a = Math.min(i, j), b = Math.max(i, j);
    if (kind === 'tri' || kind === 'irreg') return false;
    if (kind === 'trap') return a === 0 && b === 2;
    return b - a === 2;
  }

  function parallelPairCount(kind) {
    if (kind === 'para' || kind === 'rect' || kind === 'square') return 2;
    if (kind === 'trap') return 1;
    return 0;
  }

  function shapeSvg(kind, opts) {
    opts = opts || {};
    var pts = SHAPES[kind];
    if (!pts) return '';
    var hi = {};
    (opts.highlight || []).forEach(function (i) { hi[i] = true; });
    var cxy = [0, 0];
    pts.forEach(function (p) { cxy[0] += p[0]; cxy[1] += p[1]; });
    cxy[0] /= pts.length;
    cxy[1] /= pts.length;
    var poly = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
    var svg = '<polygon points="' + poly + '" class="shape-fill"/>';
    var n = pts.length;
    for (var i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      svg += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" class="geo-line' +
        (hi[i] ? ' geo-line--hot' : '') + '"/>';
      if (opts.arrows && sidesParallel(kind, i, (i + 2) % n)) {
        var doubleMark = kind !== 'trap' && (i % 2 === 1);
        svg += arrowOn(p[0], p[1], q[0], q[1], doubleMark);
      }
      if (opts.lengths && opts.lengths[i]) {
        var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        var dx = mx - cxy[0], dy = my - cxy[1];
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var lx = Math.round(mx + dx / len * 18);
        var ly = Math.round(my + dy / len * 16);
        svg += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" class="geo-dim-text">' + esc(opts.lengths[i]) + '</text>';
      }
    }
    if (opts.letters) {
      for (var v = 0; v < n && v < opts.letters.length; v++) {
        var dxv = pts[v][0] - cxy[0], dyv = pts[v][1] - cxy[1];
        var lv = Math.sqrt(dxv * dxv + dyv * dyv) || 1;
        var tx = Math.round(pts[v][0] + dxv / lv * 16);
        var ty = Math.round(pts[v][1] + dyv / lv * 16 + 4);
        svg += '<text x="' + tx + '" y="' + ty + '" text-anchor="middle" class="vert-label">' + esc(opts.letters[v]) + '</text>';
      }
    }
    var aria = shapeName(kind);
    if (opts.mini) {
      return '<svg class="shape-svg" viewBox="0 0 180 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(aria) + '">' + svg + '</svg>';
    }
    return '<div class="q-diagram"><svg class="shape-svg shape-svg--lg" viewBox="0 0 180 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(aria) + '">' + svg + '</svg></div>';
  }

  function shapeCard(kind, caption) {
    return '<span class="shape-card">' + shapeSvg(kind, { mini: true }) +
      (caption ? '<span class="shape-card__name">' + esc(caption) + '</span>' : '') + '</span>';
  }

  /**
   * 3S2 三角形 SVG 繪圖：支援等邊、等腰、直角、等腰直角、不等邊，
   * 附帶旋轉角度、邊長標註及直角符號 ┐，避免純靠目測猜測。
   */
  function triangleSvg(kind, opts) {
    opts = opts || {};
    var rot = opts.rotate || 0;
    var rad = rot * Math.PI / 180;
    var cx = 160, cy = 84;

    function rotPt(x, y) {
      var dx = x - cx, dy = y - cy;
      return [
        Math.round((cx + dx * Math.cos(rad) - dy * Math.sin(rad)) * 10) / 10,
        Math.round((cy + dx * Math.sin(rad) + dy * Math.cos(rad)) * 10) / 10
      ];
    }

    var specs = {
      equilateral: {
        pts: [[160, 34], [116, 110], [204, 110]],
        labels: ['6 cm', '6 cm', '6 cm'],
        rightIdx: -1,
        aria: '等邊三角形，三條邊都是 6 cm'
      },
      isosceles: {
        pts: [[160, 28], [126, 116], [194, 116]],
        labels: ['7 cm', '4 cm', '7 cm'],
        rightIdx: -1,
        aria: '等腰三角形，兩條邊是 7 cm，底邊是 4 cm'
      },
      right: {
        pts: [[112, 42], [112, 114], [208, 114]],
        labels: ['5 cm', '7 cm', '9 cm'],
        rightIdx: 1,
        aria: '直角三角形，三邊分別為 5 cm、7 cm、9 cm，有一個直角'
      },
      iso_right: {
        pts: [[124, 42], [124, 114], [196, 114]],
        labels: ['6 cm', '6 cm', '8 cm'],
        rightIdx: 1,
        aria: '等腰直角三角形，兩條直角邊都是 6 cm，斜邊 8 cm'
      },
      scalene: {
        pts: [[108, 46], [198, 38], [182, 116]],
        labels: ['7 cm', '6 cm', '9 cm'],
        rightIdx: -1,
        aria: '不等邊三角形，三邊分別為 7 cm、6 cm、9 cm'
      }
    };

    var sp = specs[kind] || specs.equilateral;
    var pts = sp.pts.map(function (p) { return rotPt(p[0], p[1]); });
    var poly = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
    var body = '<polygon points="' + poly + '" class="shape-fill"/>';

    for (var i = 0; i < 3; i++) {
      var p = pts[i], q = pts[(i + 1) % 3];
      body += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" class="geo-line"/>';
      if (opts.showMarks !== false) {
        var mx = (p[0] + q[0]) / 2;
        var my = (p[1] + q[1]) / 2;
        var dx = mx - cx, dy = my - cy;
        var dlen = Math.sqrt(dx * dx + dy * dy) || 1;
        var lx = Math.round(mx + (dx / dlen) * 20);
        var ly = Math.round(my + (dy / dlen) * 18 + 4);
        body += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" class="geo-dim-text">' + esc(sp.labels[i]) + '</text>';
      }
    }

    if (sp.rightIdx >= 0 && opts.showMarks !== false) {
      var v = pts[sp.rightIdx];
      var pPrev = pts[(sp.rightIdx + 2) % 3];
      var pNext = pts[(sp.rightIdx + 1) % 3];
      function unit(a, b) {
        var vx = b[0] - a[0], vy = b[1] - a[1];
        var l = Math.sqrt(vx * vx + vy * vy) || 1;
        return [vx / l, vy / l];
      }
      var u1 = unit(v, pPrev);
      var u2 = unit(v, pNext);
      var sz = 12;
      var r1 = [v[0] + u1[0] * sz, v[1] + u1[1] * sz];
      var r2 = [v[0] + u1[0] * sz + u2[0] * sz, v[1] + u1[1] * sz + u2[1] * sz];
      var r3 = [v[0] + u2[0] * sz, v[1] + u2[1] * sz];
      body += '<polyline points="' + r1[0].toFixed(1) + ',' + r1[1].toFixed(1) + ' ' +
        r2[0].toFixed(1) + ',' + r2[1].toFixed(1) + ' ' +
        r3[0].toFixed(1) + ',' + r3[1].toFixed(1) + '" fill="none" stroke="#b45309" stroke-width="2.4"/>';
    }

    return wrap(body, sp.aria, 'q-diagram--triangle');
  }

  // ---------- 圖形與空間 / 度量：題目用圖 ----------
  // 以下繪圖全部用現有 .q-diagram / .geo-dim-text 等 CSS 類別，
  // 不新增樣式；數值一律由題目傳入，圖只顯示題目已給的數，
  // 問號邊只在「倒轉問」題型出現。

  function dimText(x, y, s, anchor) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" class="geo-dim-text">' + esc(s) + '</text>';
  }

  /** 圓形：r 半徑 / d 直徑 / semicircle 半圓；unknown 'r' 時半徑畫「？」。 */
  function circleSvg(o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var cx = 160, cy = o.semicircle ? 112 : 84, R = 56;
    var body = '';
    if (o.quarter) {
      // 四分一圓（90° 扇形）
      body += '<path d="M ' + cx + ' ' + cy + ' L ' + cx + ' ' + (cy - R) + ' A ' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="rgba(125,211,252,0.35)" stroke="#92400e" stroke-width="4"/>';
      body += '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - R) + '" stroke="#ea580c" stroke-width="3"/>';
      body += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#ea580c" stroke-width="3"/>';
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#ea580c"/>';
      if (o.r != null) body += dimText(cx + R / 2, cy + 22, o.unknown === 'r' ? '半徑 ？' : '半徑 ' + o.r + ' ' + unit);
      return wrap(body, '四分一圓形圖');
    }
    if (o.semicircle) {
      body += '<path d="M ' + (cx - R) + ' ' + cy + ' A ' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="rgba(125,211,252,0.35)" stroke="#92400e" stroke-width="4"/>';
      body += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#92400e" stroke-width="4"/>';
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#ea580c"/>';
      if (o.r != null) {
        body += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#ea580c" stroke-width="3"/>';
        body += dimText(cx + R / 2, cy - 8, o.unknown === 'r' ? '半徑 ？' : '半徑 ' + o.r + ' ' + unit);
      }
      if (o.d != null) body += dimText(cx, cy + 22, '直徑 ' + o.d + ' ' + unit);
    } else {
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="rgba(125,211,252,0.35)" stroke="#92400e" stroke-width="4"/>';
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#ea580c"/>';
      if (o.diameter) {
        body += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#ea580c" stroke-width="3"/>';
        body += dimText(cx, cy - 8, o.unknown === 'd' ? '直徑 ？' : '直徑 ' + o.d + ' ' + unit);
      } else {
        var ex = Math.round(cx + R * 0.82), ey = Math.round(cy - R * 0.57);
        body += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ex + '" y2="' + ey + '" stroke="#ea580c" stroke-width="3"/>';
        body += dimText(cx + 36, cy - 36, o.unknown === 'r' ? '半徑 ？' : '半徑 ' + o.r + ' ' + unit);
      }
    }
    return wrap(body, o.semicircle ? '半圓形圖' : '圓形圖');
  }

  /** 比較題用的小圓（只畫圖，尺寸文字由選項文字交代）。 */
  function circleMini() {
    return '<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="圓形">' +
      '<circle cx="32" cy="32" r="26" fill="rgba(125,211,252,0.35)" stroke="#92400e" stroke-width="3"/>' +
      '<line x1="32" y1="32" x2="58" y2="32" stroke="#ea580c" stroke-width="2.5"/>' +
      '<circle cx="32" cy="32" r="3" fill="#ea580c"/></svg>';
  }

  /** 長方形：長在上、闊在下；unknown 'length' / 'width' 時該邊畫「？」。 */
  function rectSvg(w, h, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var s = Math.min(200 / Math.max(w, 1), 92 / Math.max(h, 1));
    var rw = Math.max(26, Math.round(w * s)), rh = Math.max(20, Math.round(h * s));
    var x = Math.round((320 - rw) / 2), y = Math.round((168 - rh) / 2) - 6;
    var body = '<rect x="' + x + '" y="' + y + '" width="' + rw + '" height="' + rh + '" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="4"/>' +
      dimText(160, y - 8, o.unknown === 'length' ? '長 ？' : '長 ' + w + ' ' + unit) +
      dimText(160, y + rh + 20, o.unknown === 'width' ? '闊 ？' : '闊 ' + h + ' ' + unit);
    return wrap(body, '長方形，長 ' + w + '，闊 ' + h);
  }

  function squareSvg(a, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var s = Math.min(96 / Math.max(a, 1), 96 / Math.max(a, 1));
    var side = Math.max(24, Math.round(a * s));
    var x = Math.round((320 - side) / 2), y = Math.round((168 - side) / 2) - 6;
    var body = '<rect x="' + x + '" y="' + y + '" width="' + side + '" height="' + side + '" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="4"/>' +
      dimText(160, y - 8, o.unknown === 'edge' ? '邊長 ？' : '邊長 ' + a + ' ' + unit);
    return wrap(body, '正方形，邊長 ' + a);
  }

  /** 三角形（底 b、高 h）：虛線畫高，附直角記號。 */
  function triangleDim(b, h, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var body = '<polygon points="70,132 250,132 140,44" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="4" stroke-linejoin="round"/>' +
      '<line x1="140" y1="44" x2="140" y2="132" stroke="#78716c" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<polyline points="140,120 152,120 152,132" fill="none" stroke="#b45309" stroke-width="2.4"/>' +
      dimText(160, 152, o.unknown === 'base' ? '底 ？' : '底 ' + b + ' ' + unit) +
      dimText(158, 92, o.unknown === 'height' ? '高 ？' : '高 ' + h + ' ' + unit, 'start');
    return wrap(body, '三角形，底 ' + (o.unknown === 'base' ? '？' : b) + '，高 ' + (o.unknown === 'height' ? '？' : h));
  }

  /** 平行四邊形（底 b、高 h）：虛線畫高，附直角記號。 */
  function paraSvg(b, h, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var body = '<polygon points="90,44 210,44 250,124 130,124" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="4" stroke-linejoin="round"/>' +
      '<line x1="210" y1="44" x2="210" y2="124" stroke="#78716c" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<polyline points="198,124 198,112 210,112" fill="none" stroke="#b45309" stroke-width="2.4"/>' +
      dimText(170, 146, o.unknown === 'base' ? '底 ？' : '底 ' + b + ' ' + unit) +
      dimText(218, 92, o.unknown === 'height' ? '高 ？' : '高 ' + h + ' ' + unit, 'start');
    return wrap(body, '平行四邊形，底 ' + (o.unknown === 'base' ? '？' : b) + '，高 ' + (o.unknown === 'height' ? '？' : h));
  }

  /** 菱形（對角線 d1 橫、d2 直）：虛線畫兩條對角線。 */
  function rhombusSvg(d1, d2, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var s = Math.min(220 / Math.max(d1, 1), 96 / Math.max(d2, 1));
    var hw = Math.round(d1 * s / 2), hh = Math.round(d2 * s / 2);
    var cx = 160, cy = 84;
    var body = '<polygon points="' + cx + ',' + (cy - hh) + ' ' + (cx + hw) + ',' + cy + ' ' + cx + ',' + (cy + hh) + ' ' + (cx - hw) + ',' + cy + '" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="4" stroke-linejoin="round"/>' +
      '<line x1="' + (cx - hw) + '" y1="' + cy + '" x2="' + (cx + hw) + '" y2="' + cy + '" stroke="#78716c" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<line x1="' + cx + '" y1="' + (cy - hh) + '" x2="' + cx + '" y2="' + (cy + hh) + '" stroke="#78716c" stroke-width="2" stroke-dasharray="5 4"/>' +
      dimText(cx, cy + hh + 18, '對角線 ' + d1 + ' ' + unit) +
      dimText(cx + hw + 8, cy, '對角線 ' + d2 + ' ' + unit, 'start');
    return wrap(body, '菱形，對角線 ' + d1 + ' 和 ' + d2);
  }

  /** 梯形（上底 top、下底 bot、高 h）：虛線畫高。 */
  function trapSvg(top, bot, h, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var body = '<polygon points="120,44 200,44 260,124 60,124" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="4" stroke-linejoin="round"/>' +
      '<line x1="120" y1="44" x2="120" y2="124" stroke="#78716c" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<polyline points="120,112 132,112 132,124" fill="none" stroke="#b45309" stroke-width="2.4"/>' +
      dimText(160, 34, '上底 ' + top + ' ' + unit) +
      dimText(160, 146, '下底 ' + bot + ' ' + unit) +
      dimText(128, 92, '高 ' + h + ' ' + unit, 'start');
    return wrap(body, '梯形，上底 ' + top + '，下底 ' + bot + '，高 ' + h);
  }

  /**
   * 長方體（長 l 向後、闊 w 向右、高 h 向上）。
   * opts: unit / unknown 'l'|'w'|'h' / labels false（不標尺寸）/
   * onlyHeight（只標高）/ water 0..1（注水）/ baseShade（底面加深）/
   * labelText {bottom, side, depth}（正方體用「邊長」）。
   */
  function cuboidSvg(l, w, h, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var s = Math.min(170 / Math.max(w, 1), 82 / Math.max(h, 1), 120 / Math.max(l, 1));
    var fw = Math.max(30, Math.round(w * s)), fh = Math.max(24, Math.round(h * s));
    var dx = Math.max(18, Math.min(36, Math.round(l * s * 0.8))), dy = -Math.round(dx * 0.55);
    var totalW = fw + dx, totalH = fh - dy;
    var x0 = Math.round((320 - totalW) / 2), y0 = Math.round((168 - totalH) / 2) - 6;
    var yF = y0 - dy, x1 = x0 + fw;
    function lab(word, v, unk, custom) {
      if (custom != null) return custom;
      return unk ? word + ' ？' : word + ' ' + v + ' ' + unit;
    }
    var lt = o.labelText || {};
    var body = '';
    // 後面
    body += '<rect x="' + (x0 + dx) + '" y="' + y0 + '" width="' + fw + '" height="' + fh + '" fill="rgba(253,230,138,0.45)" stroke="#92400e" stroke-width="2.5"/>';
    // 頂面
    body += '<polygon points="' + x0 + ',' + yF + ' ' + x1 + ',' + yF + ' ' + (x1 + dx) + ',' + y0 + ' ' + (x0 + dx) + ',' + y0 + '" fill="' + (o.baseShade ? 'rgba(245,158,11,0.75)' : 'rgba(253,230,138,0.6)') + '" stroke="#92400e" stroke-width="2.5"/>';
    // 側面
    body += '<polygon points="' + x1 + ',' + yF + ' ' + (x1 + dx) + ',' + y0 + ' ' + (x1 + dx) + ',' + (y0 + fh) + ' ' + x1 + ',' + (yF + fh) + '" fill="rgba(253,230,138,0.35)" stroke="#92400e" stroke-width="2.5"/>';
    // 前面
    body += '<rect x="' + x0 + '" y="' + yF + '" width="' + fw + '" height="' + fh + '" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="3.5"/>';
    if (o.water != null) {
      var wh = Math.round(fh * Math.max(0, Math.min(1, o.water)));
      body += '<rect x="' + (x0 + 2) + '" y="' + (yF + fh - wh) + '" width="' + (fw - 4) + '" height="' + wh + '" fill="rgba(59,130,246,0.45)"/>';
      body += '<polygon points="' + x1 + ',' + (yF + fh - wh) + ' ' + (x1 + dx) + ',' + (y0 + fh - wh) + ' ' + (x1 + dx) + ',' + (y0 + fh) + ' ' + x1 + ',' + (yF + fh) + '" fill="rgba(59,130,246,0.35)"/>';
    }
    if (o.labels !== false) {
      // 高標籤放左邊會出界（闊長方體 x0 細），改為底下與闊並排，頂上標長。
      if (!o.onlyHeight) {
        body += dimText(x0 + fw / 2 + dx / 2, Math.max(14, y0 - 8), lab('長', l, o.unknown === 'l', lt.depth));
      }
      var bottomLab;
      if (o.onlyHeight) bottomLab = lab('高', h, o.unknown === 'h', lt.side);
      else if (lt.bottom != null) bottomLab = lt.bottom; // 正方體：底下只標「邊長」
      else bottomLab = lab('闊', w, o.unknown === 'w', lt.bottom) + '　' + lab('高', h, o.unknown === 'h', lt.side);
      body += dimText(160, yF + fh + 20, bottomLab);
    }
    return wrap(body, '長方體，長 ' + l + '，闊 ' + w + '，高 ' + h);
  }

  function cubeSvg(a, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var lt = { bottom: o.unknown === 'edge' ? '邊長 ？' : '邊長 ' + a + ' ' + unit, side: o.unknown === 'edge' ? '？' : a + ' ' + unit, depth: o.unknown === 'edge' ? '？' : a + ' ' + unit };
    return cuboidSvg(a, a, a, { unit: unit, labelText: lt, water: o.water, baseShade: o.baseShade, labels: o.labels });
  }

  function polyPoints(cx, cy, rx, ry, n, rotDeg) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var ang = ((rotDeg || -90) + i * 360 / n) * Math.PI / 180;
      pts.push([Math.round(cx + rx * Math.cos(ang)), Math.round(cy + ry * Math.sin(ang))]);
    }
    return pts;
  }

  function polyStr(pts) {
    return pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
  }

  function prismInner(n) {
    var front = polyPoints(128, 90, 46, 40, n, n === 4 ? -45 : -90);
    var dx = 40, dy = -18;
    var back = front.map(function (p) { return [p[0] + dx, p[1] + dy]; });
    var s = '<polygon points="' + polyStr(back) + '" fill="rgba(253,230,138,0.45)" stroke="#92400e" stroke-width="2.5"/>';
    for (var i = 0; i < n; i++) {
      s += '<line x1="' + front[i][0] + '" y1="' + front[i][1] + '" x2="' + back[i][0] + '" y2="' + back[i][1] + '" stroke="#92400e" stroke-width="2"/>';
    }
    s += '<polygon points="' + polyStr(front) + '" fill="rgba(125,211,252,0.5)" stroke="#92400e" stroke-width="3"/>';
    return s;
  }

  function pyramidInner(n) {
    var base = polyPoints(160, 122, 64, 18, n, -90);
    var apex = [160, 32];
    var s = '<polygon points="' + polyStr(base) + '" fill="rgba(253,230,138,0.5)" stroke="#92400e" stroke-width="2.5"/>';
    for (var i = 0; i < n; i++) {
      s += '<line x1="' + apex[0] + '" y1="' + apex[1] + '" x2="' + base[i][0] + '" y2="' + base[i][1] + '" stroke="#92400e" stroke-width="2.5"/>';
    }
    s += '<circle cx="160" cy="32" r="3.5" fill="#92400e"/>';
    return s;
  }

  function cylinderInner() {
    return '<rect x="118" y="52" width="84" height="78" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="3"/>' +
      '<ellipse cx="160" cy="52" rx="42" ry="12" fill="rgba(253,230,138,0.6)" stroke="#92400e" stroke-width="3"/>' +
      '<path d="M 118 130 A 42 12 0 0 0 202 130" fill="none" stroke="#92400e" stroke-width="3"/>';
  }

  function coneInner() {
    return '<path d="M 160 34 L 212 128 L 108 128 Z" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="160" cy="128" rx="52" ry="12" fill="rgba(253,230,138,0.6)" stroke="#92400e" stroke-width="3"/>';
  }

  function sphereInner() {
    return '<circle cx="160" cy="86" r="56" fill="rgba(125,211,252,0.4)" stroke="#92400e" stroke-width="3.5"/>' +
      '<ellipse cx="160" cy="86" rx="56" ry="17" fill="none" stroke="#92400e" stroke-width="2"/>';
  }

  function solidInner(name) {
    if (name === '正方體') return prismInner(4);
    if (name === '長方體') return null; // 長方體用 cuboidSvg（長闊高唔同）
    if (name === '圓柱') return cylinderInner();
    if (name === '圓錐') return coneInner();
    if (name === '球') return sphereInner();
    if (name === '三角柱') return prismInner(3);
    if (name === '四角柱') return prismInner(4);
    if (name === '五角柱') return prismInner(5);
    if (name === '六角柱') return prismInner(6);
    if (name === '三角錐') return pyramidInner(3);
    if (name === '四角錐') return pyramidInner(4);
    if (name === '五角錐') return pyramidInner(5);
    if (name === '六角錐') return pyramidInner(6);
    return '';
  }

  /** 畫一個立體圖形（不標尺寸）；opts.cut 加一條虛線切面。 */
  function solidSvg(name, opts) {
    opts = opts || {};
    var inner;
    if (name === '長方體') return cuboidSvg(9, 6, 4, { labels: false });
    if (name === '正方體') return cubeSvg(5, { labels: false });
    inner = solidInner(name);
    if (!inner) return '';
    if (opts.cut) inner += '<line x1="58" y1="86" x2="262" y2="86" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="7 5"/>';
    return wrap(inner, name);
  }

  /** 圓柱側面展開：圓柱 → 箭頭 → 長方形。 */
  function cylinderUnrollSvg() {
    var inner = '<g transform="translate(-52,6) scale(0.62)">' + cylinderInner() + '</g>' +
      '<line x1="128" y1="86" x2="168" y2="86" stroke="#b45309" stroke-width="3"/>' +
      '<polygon points="168,86 154,78 154,94" fill="#b45309"/>' +
      '<rect x="182" y="58" width="108" height="56" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="3.5"/>';
    return wrap(inner, '圓柱的側面展開');
  }

  /** 紙樣格：'#' 實格、'.' 空格（虛線框，睇到格位）。 */
  function netSvg(rows, cell) {
    cell = cell || 26;
    var w = 0;
    rows.forEach(function (r) { if (r.length > w) w = r.length; });
    var W = w * cell, H = rows.length * cell;
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="紙樣" style="display:inline-block;vertical-align:middle">';
    rows.forEach(function (r, ri) {
      for (var ci = 0; ci < r.length; ci++) {
        var x = ci * cell + 1.5, y = ri * cell + 1.5, sz = cell - 3;
        if (r[ci] === '#') s += '<rect x="' + x + '" y="' + y + '" width="' + sz + '" height="' + sz + '" rx="3" fill="#fcd34d" stroke="#92400e" stroke-width="2.5"/>';
        else s += '<rect x="' + x + '" y="' + y + '" width="' + sz + '" height="' + sz + '" rx="3" fill="none" stroke="#d6d3d1" stroke-width="1.5" stroke-dasharray="3 3"/>';
      }
    });
    return s + '</svg>';
  }

  /** 量杯：水位到刻度；mainLabel 寫在杯上，askLabel 寫在杯下（問號）。 */
  function jugSvg(mainLabel, askLabel) {
    var body = '<path d="M110 36 h100 v96 a8 8 0 0 1 -8 8 h-84 a8 8 0 0 1 -8 -8 z" fill="rgba(125,211,252,0.25)" stroke="#92400e" stroke-width="3.5"/>' +
      '<path d="M114 84 h92 v48 a6 6 0 0 1 -6 6 h-80 a6 6 0 0 1 -6 -6 z" fill="rgba(59,130,246,0.4)"/>' +
      '<line x1="210" y1="60" x2="222" y2="60" stroke="#78716c" stroke-width="2"/>' +
      '<line x1="210" y1="84" x2="222" y2="84" stroke="#78716c" stroke-width="2"/>' +
      '<line x1="210" y1="108" x2="222" y2="108" stroke="#78716c" stroke-width="2"/>' +
      '<line x1="210" y1="132" x2="222" y2="132" stroke="#78716c" stroke-width="2"/>' +
      dimText(160, 68, mainLabel) +
      dimText(160, 160, askLabel);
    return wrap(body, '量杯，' + mainLabel);
  }

  /** 排水法量杯：兩條水位線（原水位 base 毫升、放入石頭後 level 毫升）。 */
  function beakerSvg(baseMl, levelMl) {
    var body = '<rect x="122" y="24" width="76" height="124" fill="rgba(125,211,252,0.2)" stroke="#92400e" stroke-width="3.5"/>' +
      '<rect x="125" y="64" width="70" height="81" fill="rgba(59,130,246,0.4)"/>' +
      '<ellipse cx="160" cy="140" rx="20" ry="9" fill="#a8a29e" stroke="#78716c" stroke-width="2"/>' +
      '<line x1="122" y1="64" x2="198" y2="64" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6 4"/>' +
      '<line x1="122" y1="112" x2="198" y2="112" stroke="#78716c" stroke-width="2.5" stroke-dasharray="6 4"/>' +
      dimText(114, 68, levelMl + ' 毫升', 'end') +
      dimText(114, 116, baseMl + ' 毫升', 'end');
    return wrap(body, '量杯：原水位 ' + baseMl + ' 毫升，放入石頭後 ' + levelMl + ' 毫升');
  }

  /** 棒形圖：每條棒頂標數值，類別寫在底軸下。 */
  function barChartSvg(labels, values) {
    var max = Math.max.apply(null, values.concat([1]));
    var x0 = 40, x1 = 304, base = 136;
    var slot = (x1 - x0) / values.length, bw = Math.min(44, slot - 16);
    var fills = ['#f59e0b', '#fbbf24', '#f97316', '#fcd34d'];
    var body = '<line x1="' + x0 + '" y1="' + base + '" x2="' + x1 + '" y2="' + base + '" stroke="#292524" stroke-width="2.5"/>';
    values.forEach(function (v, i) {
      var hgt = Math.round((v / max) * 92);
      var x = Math.round(x0 + slot * i + (slot - bw) / 2);
      body += '<rect x="' + x + '" y="' + (base - hgt) + '" width="' + bw + '" height="' + hgt + '" fill="' + fills[i % fills.length] + '" stroke="#92400e" stroke-width="2"/>' +
        dimText(x + bw / 2, base - hgt - 6, String(v)) +
        dimText(x + bw / 2, base + 18, labels[i]);
    });
    return wrap(body, '棒形圖');
  }

  /** 象形圖：每類一行圓點符號。 */
  function pictogramSvg(labels, counts, symVal) {
    var body = '';
    labels.forEach(function (lab, i) {
      var y = 36 + i * 32;
      body += dimText(78, y + 4, lab, 'end');
      for (var j = 0; j < counts[i]; j++) {
        body += '<circle cx="' + (96 + j * 17) + '" cy="' + y + '" r="7" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>';
      }
      body += dimText(96 + counts[i] * 17 + 12, y + 4, '× ' + symVal, 'start');
    });
    return wrap(body, '象形圖，一個符號代表 ' + symVal + ' 個');
  }

  /** 圓形圖：佔 p% 的扇形 + 類別文字。 */
  function pieSvg(pct, label) {
    var cx = 138, cy = 84, R = 56;
    var ang = pct / 100 * 360;
    var a0 = -Math.PI / 2, a1 = a0 + ang * Math.PI / 180;
    var x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
    var x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
    var large = pct > 50 ? 1 : 0;
    var mid = a0 + (ang / 2) * Math.PI / 180;
    var tx = Math.round(cx + R * 0.55 * Math.cos(mid)), ty = Math.round(cy + R * 0.55 * Math.sin(mid));
    var body = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#fde68a" stroke="#92400e" stroke-width="3.5"/>' +
      '<path d="M ' + cx + ' ' + cy + ' L ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>' +
      dimText(tx, ty + 4, pct + '%') +
      dimText(214, 80, '「' + label + '」', 'start') +
      dimText(214, 100, pct + '%', 'start');
    return wrap(body, '圓形圖，「' + label + '」佔 ' + pct + '%');
  }

  /** 折線圖：五點連線，每點標數值，日子寫在底軸下。 */
  function lineChartSvg(days, values) {
    var max = Math.max.apply(null, values.concat([1]));
    var x0 = 52, x1 = 288, top = 34, base = 124;
    var pts = values.map(function (v, i) {
      return [Math.round(x0 + (x1 - x0) * i / (values.length - 1)), Math.round(base - (v / max) * (base - top))];
    });
    var body = '<polyline points="' + polyStr(pts) + '" fill="none" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/>';
    pts.forEach(function (p, i) {
      body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#ea580c"/>' +
        dimText(p[0], p[1] - 9, String(values[i])) +
        dimText(p[0], base + 18, days[i]);
    });
    body += '<line x1="' + (x0 - 12) + '" y1="' + base + '" x2="' + (x1 + 12) + '" y2="' + base + '" stroke="#292524" stroke-width="2"/>';
    return wrap(body, '折線圖');
  }

  /** L 形（大長方形剪去一角）：只標長闊，剪去的尺寸由題目文字交代。 */
  function lShapeSvg(L, W, a, b, o) {
    o = o || {};
    var unit = o.unit || '厘米';
    var s = Math.min(200 / Math.max(L, 1), 96 / Math.max(W, 1));
    var rw = Math.round(L * s), rh = Math.round(W * s), aw = Math.round(a * s), bh = Math.round(b * s);
    var x0 = Math.round((320 - rw) / 2), y0 = Math.round((168 - rh) / 2) - 6;
    var poly = [[x0, y0], [x0 + rw - aw, y0], [x0 + rw - aw, y0 + bh], [x0 + rw, y0 + bh], [x0 + rw, y0 + rh], [x0, y0 + rh]];
    var body = '<polygon points="' + polyStr(poly) + '" fill="rgba(125,211,252,0.45)" stroke="#92400e" stroke-width="4" stroke-linejoin="round"/>' +
      dimText(160, y0 - 8, '長 ' + L + ' ' + unit) +
      dimText(160, y0 + rh + 20, '闊 ' + W + ' ' + unit);
    return wrap(body, 'L 形圖形');
  }

  // ---------- 比較題選項用的小圖（只畫形，尺寸由選項文字交代） ----------
  function miniRect(w, h) {
    var s = Math.min(48 / Math.max(w, 1), 32 / Math.max(h, 1));
    var rw = Math.max(10, Math.round(w * s)), rh = Math.max(8, Math.round(h * s));
    var x = Math.round((64 - rw) / 2), y = Math.round((48 - rh) / 2);
    return '<svg width="64" height="48" viewBox="0 0 64 48" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="長方形"><rect x="' + x + '" y="' + y + '" width="' + rw + '" height="' + rh + '" fill="rgba(125,211,252,0.5)" stroke="#92400e" stroke-width="2.5"/></svg>';
  }

  function miniSquare(a) { return miniRect(a, a); }

  function miniTri() {
    return '<svg width="64" height="48" viewBox="0 0 64 48" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="三角形"><polygon points="8,40 56,40 32,10" fill="rgba(125,211,252,0.5)" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"/><line x1="32" y1="10" x2="32" y2="40" stroke="#78716c" stroke-width="1.5" stroke-dasharray="4 3"/></svg>';
  }

  function miniCuboid(l, w, h) {
    var s = Math.min(30 / Math.max(w, 1), 22 / Math.max(h, 1));
    var fw = Math.max(12, Math.round(w * s)), fh = Math.max(10, Math.round(h * s));
    var dx = 10, dy = -6, x0 = 12, y0 = 16;
    return '<svg width="64" height="48" viewBox="0 0 64 48" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="長方體">' +
      '<polygon points="' + x0 + ',' + y0 + ' ' + (x0 + fw) + ',' + y0 + ' ' + (x0 + fw + dx) + ',' + (y0 + dy) + ' ' + (x0 + dx) + ',' + (y0 + dy) + '" fill="rgba(253,230,138,0.6)" stroke="#92400e" stroke-width="2"/>' +
      '<polygon points="' + (x0 + fw) + ',' + y0 + ' ' + (x0 + fw + dx) + ',' + (y0 + dy) + ' ' + (x0 + fw + dx) + ',' + (y0 + dy + fh) + ' ' + (x0 + fw) + ',' + (y0 + fh) + '" fill="rgba(253,230,138,0.35)" stroke="#92400e" stroke-width="2"/>' +
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + fw + '" height="' + fh + '" fill="rgba(125,211,252,0.5)" stroke="#92400e" stroke-width="2.5"/></svg>';
  }

  function choiceLabel(miniSvg, label) {
    return '<span style="display:inline-block;text-align:center">' + miniSvg + '<br>' + esc(label) + '</span>';
  }

  global.Diagrams = {
    topicIcon: topicIcon,
    feedbackIcon: feedbackIcon,
    ICONS: ICONS,
    timeDigital: timeDigital,
    timeStack: timeStack,
    verticalMul: verticalMul,
    divBracket: divBracket,
    numberLineSvg: numberLineSvg,
    barModelSvg: barModelSvg,
    analogClock: analogClock,
    digitalFace: digitalFace,
    balance: balance,
    balanceBlocks: balanceBlocks,
    scale: scale,
    linePair: linePair,
    parallelDistance: parallelDistance,
    shapeSvg: shapeSvg,
    shapeCard: shapeCard,
    shapeName: shapeName,
    isParallelogramKind: isParallelogramKind,
    sidesParallel: sidesParallel,
    parallelPairCount: parallelPairCount,
    SHAPE_NAMES: SHAPE_NAMES,
    triangleSvg: triangleSvg,
    circleSvg: circleSvg,
    circleMini: circleMini,
    rectSvg: rectSvg,
    squareSvg: squareSvg,
    triangleDim: triangleDim,
    paraSvg: paraSvg,
    rhombusSvg: rhombusSvg,
    trapSvg: trapSvg,
    cuboidSvg: cuboidSvg,
    cubeSvg: cubeSvg,
    solidSvg: solidSvg,
    cylinderUnrollSvg: cylinderUnrollSvg,
    netSvg: netSvg,
    jugSvg: jugSvg,
    beakerSvg: beakerSvg,
    barChartSvg: barChartSvg,
    pictogramSvg: pictogramSvg,
    pieSvg: pieSvg,
    lineChartSvg: lineChartSvg,
    lShapeSvg: lShapeSvg,
    miniRect: miniRect,
    miniSquare: miniSquare,
    miniTri: miniTri,
    miniCircle: circleMini,
    miniCuboid: miniCuboid,
    choiceLabel: choiceLabel
  };
})(typeof window !== 'undefined' ? window : globalThis);
