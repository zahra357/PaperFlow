/* ============================================================
 * PaperFlow — Animated SVG Charts (Vanilla JS, no chart library)
 * دونات گرد با فاصله (مطابق نمونهٔ Rounded Spaced Donut)، میله‌ای،
 * خطی/سطحی، حلقهٔ پیشرفت و اسپارک‌لاین — همه با انیمیشن و Tooltip
 * ============================================================ */
(function (global) {
  'use strict';
  var J = global.PFJalali;
  var PALETTE = ['#6366F1', '#0EA5E9', '#22C55E', '#F59E0B', '#EF4444', '#EC4899',
    '#8B5CF6', '#14B8A6', '#F97316', '#06B6D4', '#84CC16', '#D946EF'];
  var registry = [];
  var UID = 0;

  function fa(n) { return J.faDigits(n); }
  function fmt(n) {
    if (n === null || n === undefined) return '—';
    var s = Math.round(n * 100) / 100;
    return fa(String(s).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
  }
  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }
  function svgEl(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function animate(duration, step, done) {
    var start = performance.now();
    function frame(now) {
      var t = Math.min((now - start) / duration, 1);
      step(ease(t));
      if (t < 1) requestAnimationFrame(frame);
      else if (done) done();
    }
    requestAnimationFrame(frame);
  }
  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------- tooltip ---------- */
  function makeTip(wrapper) {
    var tip = document.createElement('div');
    tip.className = 'pf-chart-tip';
    wrapper.appendChild(tip);
    return {
      show: function (html, x, y) {
        tip.innerHTML = html;
        tip.style.opacity = '1';
        var r = wrapper.getBoundingClientRect();
        var tx = Math.min(Math.max(x - r.left, 10), r.width - 10);
        tip.style.left = tx + 'px';
        tip.style.top = (y - r.top - 14) + 'px';
      },
      hide: function () { tip.style.opacity = '0'; },
    };
  }
  function register(el, renderFn) {
    if (el.__pfRender) {
      var i = registry.findIndex(function (r) { return r.el === el; });
      if (i >= 0) registry.splice(i, 1);
    }
    el.__pfRender = renderFn;
    registry.push({ el: el, render: renderFn });
  }
  function refreshAll() {
    registry = registry.filter(function (r) { return document.contains(r.el); });
    registry.forEach(function (r) { r.render(true); });
  }

  /* ============================================================
   * DONUT — rounded, spaced slices (Rounded Spaced Donut style)
   * ============================================================ */
  function donut(el, opts) {
    var o = Object.assign({
      series: [], labels: [], colors: PALETTE, size: 62, borderRadius: 9, spacing: 6, percentLabels: true,
      height: 245, centerTitle: null, centerSub: '', legend: true, formatter: fmt, unit: '',
    }, opts);
    var disabled = {};

    function render(instant) {
      el.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.className = 'pf-donut-wrap';
      el.appendChild(wrap);
      var W = 320, cx = W / 2, cy = W / 2;
      var rOut = 146, rIn = rOut * (o.size / 100);
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + W, class: 'pf-donut-svg', role: 'img' });
      svg.style.maxWidth = Math.min(o.height, 340) + 'px';
      wrap.appendChild(svg);
      var tip = makeTip(wrap);

      var data = o.series.map(function (v, i) {
        return { value: v, label: o.labels[i] || '', color: o.colors[i % o.colors.length], on: !disabled[i], idx: i };
      }).filter(function (d) { return d.on && d.value > 0; });
      var total = data.reduce(function (s, d) { return s + d.value; }, 0);

      var centerTitle = svgEl('text', { x: cx, y: cy - 4, 'text-anchor': 'middle', class: 'pf-donut-center' });
      var centerSub = svgEl('text', { x: cx, y: cy + 24, 'text-anchor': 'middle', class: 'pf-donut-centersub' });
      centerSub.textContent = o.centerSub || '';

      if (!total) {
        var empty = svgEl('circle', { cx: cx, cy: cy, r: (rOut + rIn) / 2, fill: 'none', stroke: cssVar('--pf-border', '#e2e8f0'), 'stroke-width': rOut - rIn, opacity: 0.4 });
        svg.appendChild(empty);
        centerTitle.textContent = '۰';
        centerSub.textContent = 'داده‌ای نیست';
        svg.appendChild(centerTitle); svg.appendChild(centerSub);
        buildLegend();
        return;
      }

      var TAU = Math.PI * 2;
      var rMid = (rOut + rIn) / 2;
      var padAngle = (o.spacing / 2) / rMid;
      var angle = -0.0; // start at 12 o'clock
      var slices = data.map(function (d) {
        var sweep = (d.value / total) * TAU;
        var s = { d: d, a0: angle + padAngle, a1: angle + sweep - padAngle };
        angle += sweep;
        return s;
      });

      function pt(r, a) { return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
      function slicePath(s, progress) {
        var a0 = s.a0, a1 = Math.min(s.a1, s.a0 + (s.a1 - s.a0) * progress);
        var theta = a1 - a0;
        if (theta <= 0.004) return '';
        var thick = rOut - rIn;
        var rc = Math.min(o.borderRadius, thick / 2 - 0.5, Math.sin(Math.min(theta / 2, Math.PI / 2)) * rIn * 0.85);
        var d1 = Math.asin(Math.min(rc / (rIn + rc), 0.999));
        var d2 = Math.asin(Math.min(rc / (rOut - rc), 0.999));
        if (theta < 2 * Math.max(d1, d2) + 0.01) { // slice too small → plain sector
          var p1 = pt(rOut, a0), p2 = pt(rOut, a1), p3 = pt(rIn, a1), p4 = pt(rIn, a0);
          var la = theta > Math.PI ? 1 : 0;
          return 'M' + p1 + 'A' + rOut + ' ' + rOut + ' 0 ' + la + ' 1 ' + p2 + 'L' + p3 +
            'A' + rIn + ' ' + rIn + ' 0 ' + la + ' 0 ' + p4 + 'Z';
        }
        var la2 = (theta - 2 * d2) > Math.PI ? 1 : 0;
        var la1 = (theta - 2 * d1) > Math.PI ? 1 : 0;
        var oStart = pt(rOut, a0 + d2), oEnd = pt(rOut, a1 - d2);
        var eTop = pt((rOut - rc) * Math.cos(d2), a1);
        var eBot = pt((rIn + rc) * Math.cos(d1), a1);
        var iEnd = pt(rIn, a1 - d1), iStart = pt(rIn, a0 + d1);
        var sBot = pt((rIn + rc) * Math.cos(d1), a0);
        var sTop = pt((rOut - rc) * Math.cos(d2), a0);
        return 'M' + oStart +
          'A' + rOut + ' ' + rOut + ' 0 ' + la2 + ' 1 ' + oEnd +
          'A' + rc + ' ' + rc + ' 0 0 1 ' + eTop +
          'L' + eBot +
          'A' + rc + ' ' + rc + ' 0 0 1 ' + iEnd +
          'A' + rIn + ' ' + rIn + ' 0 ' + la1 + ' 0 ' + iStart +
          'A' + rc + ' ' + rc + ' 0 0 1 ' + sBot +
          'L' + sTop +
          'A' + rc + ' ' + rc + ' 0 0 1 ' + oStart + 'Z';
      }

      var paths = slices.map(function (s) {
        var p = svgEl('path', { fill: s.d.color, class: 'pf-slice', cursor: 'pointer' });
        p.style.transition = 'transform .25s cubic-bezier(.34,1.56,.64,1), filter .2s';
        svg.appendChild(p);
        var mid = (s.a0 + s.a1) / 2;
        if (o.percentLabels && s.d.value/total >= .09) {
          var xy = pt(rMid,mid);
          var pct = svgEl('text',{x:xy[0],y:xy[1]+5,fill:'white','text-anchor':'middle','font-size':14,'font-weight':700,'pointer-events':'none'});
          pct.textContent = fa((100*s.d.value/total).toFixed(1))+'٪';
          svg.appendChild(pct);
        }
        p.addEventListener('mouseenter', function () {
          p.style.transform = 'translate(' + (Math.sin(mid) * 7) + 'px,' + (-Math.cos(mid) * 7) + 'px)';
          p.style.filter = 'brightness(1.08) drop-shadow(0 4px 10px ' + s.d.color + '66)';
          centerTitle.textContent = o.formatter(s.d.value) + (o.unit ? ' ' + o.unit : '');
          centerSub.textContent = s.d.label + ' · ' + fa(Math.round(s.d.value / total * 100)) + '٪';
        });
        p.addEventListener('mousemove', function (ev) {
          tip.show('<b>' + s.d.label + '</b><br>' + o.formatter(s.d.value) + (o.unit ? ' ' + o.unit : '') +
            ' <span class="pf-tip-pct">(' + fa(Math.round(s.d.value / total * 100)) + '٪)</span>', ev.clientX, ev.clientY);
        });
        p.addEventListener('mouseleave', function () {
          p.style.transform = ''; p.style.filter = '';
          tip.hide(); setCenter();
        });
        if (o.onSliceClick) p.addEventListener('click', function () { o.onSliceClick(s.d.idx, s.d); });
        return p;
      });

      function setCenter() {
        centerTitle.textContent = o.centerTitle !== null ? o.centerTitle : o.formatter(total);
        centerSub.textContent = o.centerSub || '';
      }
      svg.appendChild(centerTitle); svg.appendChild(centerSub);

      if (instant || reducedMotion()) {
        slices.forEach(function (s, i) { paths[i].setAttribute('d', slicePath(s, 1)); });
        setCenter();
      } else {
        var totalSweep = TAU;
        animate(1100, function (t) {
          var reach = totalSweep * t;
          slices.forEach(function (s, i) {
            var local = Math.max(0, Math.min(1, (reach - s.a0) / (s.a1 - s.a0)));
            paths[i].setAttribute('d', slicePath(s, local));
          });
          centerTitle.textContent = o.formatter(Math.round(total * t));
        }, setCenter);
      }
      buildLegend();

      function buildLegend() {
        if (!o.legend) return;
        var lg = document.createElement('div');
        lg.className = 'pf-legend';
        o.series.forEach(function (v, i) {
          var item = document.createElement('button');
          item.type = 'button';
          item.className = 'pf-legend-item' + (disabled[i] ? ' off' : '');
          item.innerHTML = '<span class="pf-legend-dot" style="background:' + o.colors[i % o.colors.length] + '"></span>' +
            '<span>' + (o.labels[i] || '') + '</span><b>' + o.formatter(v) + '</b>';
          item.addEventListener('click', function () {
            disabled[i] = !disabled[i];
            render(true);
          });
          lg.appendChild(item);
        });
        el.appendChild(lg);
      }
    }
    register(el, render);
    render(false);
  }

  /* ============================================================
   * BARS — vertical (grouped/stacked) with grow animation
   * ============================================================ */
  function bars(el, opts) {
    var o = Object.assign({
      labels: [], values: null, series: null, colors: PALETTE, height: 280,
      stacked: false, formatter: fmt, unit: '', maxTicks: 5, labelEvery: 0,
    }, opts);
    function render(instant) {
      el.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.className = 'pf-chart-wrap';
      el.appendChild(wrap);
      var W = Math.max(el.clientWidth || 600, 320), H = o.height;
      var padL = 44, padR = 12, padT = o.dataLabels ? 28 : 14, padB = 34;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: H, class: 'pf-bars-svg' });
      wrap.appendChild(svg);
      var tip = makeTip(wrap);
      var series = o.series || [{ name: '', values: o.values || [], color: null }];
      var n = o.labels.length;
      var totals = o.labels.map(function (_, i) {
        return o.stacked ? series.reduce(function (s, sr) { return s + (sr.values[i] || 0); }, 0)
          : Math.max.apply(null, series.map(function (sr) { return sr.values[i] || 0; }));
      });
      var maxV = Math.max.apply(null, totals.concat([1]));
      var niceMax = niceCeil(maxV);
      var iw = W - padL - padR, ih = H - padT - padB;
      var gridColor = cssVar('--pf-border', '#e2e8f0');
      var textColor = cssVar('--pf-muted', '#64748b');
      // grid + y ticks
      for (var g = 0; g <= 4; g++) {
        var yv = niceMax * g / 4;
        var y = padT + ih - (yv / niceMax) * ih;
        svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: gridColor, 'stroke-dasharray': g ? '4 5' : '0', opacity: g ? 0.7 : 1 }));
        var tt = svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: textColor, 'font-size': 11 });
        tt.textContent = fmt(yv);
        svg.appendChild(tt);
      }
      var groupW = iw / Math.max(n, 1);
      var barW = o.compact ? Math.min(groupW * .64,94) : Math.min(o.stacked ? groupW * 0.55 : (groupW * 0.7) / series.length, 46);
      var uid = ++UID;
      var defs = svgEl('defs', {});
      svg.appendChild(defs);
      var every = o.labelEvery || Math.ceil(n / Math.max(Math.floor(iw / 70), 1));
      var rects = [];
      o.labels.forEach(function (label, i) {
        var gx = padL + groupW * i + groupW / 2;
        if (i % every === 0) {
          var xl = svgEl('text', { x: gx, y: H - 10, 'text-anchor': 'middle', fill: textColor, 'font-size': 11 });
          xl.textContent = label;
          svg.appendChild(xl);
        }
        var stackY = padT + ih;
        series.forEach(function (sr, si) {
          var v = sr.values[i] || 0;
          var color = sr.color || o.colors[(o.series ? si : i) % o.colors.length];
          var gid = 'pfgrad' + uid + '_' + i + '_' + si;
          var grad = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 });
          grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': color }));
          grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 0.55 }));
          defs.appendChild(grad);
          var h = (v / niceMax) * ih;
          var x = o.stacked ? gx - barW / 2 : gx - (barW * series.length) / 2 + si * barW;
          var yFinal = o.stacked ? stackY - h : padT + ih - h;
          if (o.stacked) stackY -= h;
          var r = svgEl('rect', {
            x: x + 1.5, width: Math.max(barW - 3, 3), y: padT + ih, height: 0,
            rx: Math.min(6, barW / 2.6), fill: 'url(#' + gid + ')', class: 'pf-bar', cursor: 'pointer',
          });
          r.dataset.finalY = yFinal; r.dataset.finalH = h;
          svg.appendChild(r);
          if (o.dataLabels) {
            var valueLabel = svgEl('text',{x:x+barW/2,y:yFinal-7,fill:textColor,'text-anchor':'middle','font-size':12,'font-weight':700});
            valueLabel.textContent = o.formatter(v);
            svg.appendChild(valueLabel);
          }
          rects.push(r);
          r.addEventListener('mousemove', function (ev) {
            tip.show('<b>' + String(label).replaceAll("&","&amp;").replaceAll("<","&lt;") + '</b>' + (sr.name ? ' · ' + sr.name : '') + '<br>' + o.formatter(v) + (o.unit ? ' ' + o.unit : ''), ev.clientX, ev.clientY);
            r.style.filter = 'brightness(1.12)';
          });
          r.addEventListener('mouseleave', function () { tip.hide(); r.style.filter = ''; });
        });
      });
      function apply(t) {
        rects.forEach(function (r) {
          var h = +r.dataset.finalH * t;
          var yF = +r.dataset.finalY;
          var base = o.stacked ? yF + +r.dataset.finalH : padT + ih;
          r.setAttribute('height', Math.max(h, 0));
          r.setAttribute('y', base - h);
        });
      }
      if (instant || reducedMotion()) apply(1);
      else animate(900, apply);
      if (o.series && o.series.length > 1) {
        var lg = document.createElement('div');
        lg.className = 'pf-legend';
        o.series.forEach(function (sr, si) {
          var item = document.createElement('span');
          item.className = 'pf-legend-item static';
          item.innerHTML = '<span class="pf-legend-dot" style="background:' + (sr.color || o.colors[si % o.colors.length]) + '"></span>' + sr.name;
          lg.appendChild(item);
        });
        el.appendChild(lg);
      }
    }
    register(el, render);
    render(false);
    observeResize(el, render);
  }

  function niceCeil(v) {
    if (v <= 5) return 5;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var u = v / p;
    var m = u <= 1 ? 1 : u <= 2 ? 2 : u <= 2.5 ? 2.5 : u <= 5 ? 5 : 10;
    return m * p;
  }

  /* ============================================================
   * LINE / AREA — smooth, animated draw
   * ============================================================ */
  function line(el, opts) {
    var o = Object.assign({
      labels: [], series: [], height: 260, area: true, formatter: fmt, unit: '', smooth: true,
    }, opts);
    function render(instant) {
      el.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.className = 'pf-chart-wrap';
      el.appendChild(wrap);
      var W = Math.max(el.clientWidth || 600, 320), H = o.height;
      var padL = 40, padR = 14, padT = 14, padB = 30;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: H });
      wrap.appendChild(svg);
      var tip = makeTip(wrap);
      var n = o.labels.length;
      var maxV = niceCeil(Math.max.apply(null, [1].concat.apply([], o.series.map(function (s) { return s.values; }))));
      var iw = W - padL - padR, ih = H - padT - padB;
      var gridColor = cssVar('--pf-border', '#e2e8f0');
      var textColor = cssVar('--pf-muted', '#64748b');
      for (var g = 0; g <= 4; g++) {
        var y = padT + ih - ih * g / 4;
        svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: gridColor, 'stroke-dasharray': g ? '4 5' : '0', opacity: g ? 0.7 : 1 }));
        var tt = svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: textColor, 'font-size': 11 });
        tt.textContent = fmt(maxV * g / 4);
        svg.appendChild(tt);
      }
      var every = Math.ceil(n / Math.max(Math.floor(iw / 76), 1));
      o.labels.forEach(function (lb, i) {
        if (i % every !== 0 && i !== n - 1) return;
        var x = padL + (n === 1 ? iw / 2 : iw * i / (n - 1));
        var t = svgEl('text', { x: x, y: H - 8, 'text-anchor': 'middle', fill: textColor, 'font-size': 11 });
        t.textContent = lb;
        svg.appendChild(t);
      });
      var uid = ++UID;
      var defs = svgEl('defs', {});
      svg.appendChild(defs);
      var guide = svgEl('line', { y1: padT, y2: padT + ih, stroke: textColor, 'stroke-dasharray': '3 4', opacity: 0 });
      svg.appendChild(guide);

      function xPos(i) { return padL + (n === 1 ? iw / 2 : iw * i / (n - 1)); }
      function yPos(v) { return padT + ih - (v / maxV) * ih; }

      o.series.forEach(function (sr, si) {
        var color = sr.color || PALETTE[si % PALETTE.length];
        var pts = sr.values.map(function (v, i) { return [xPos(i), yPos(v)]; });
        var dPath = smoothPath(pts, o.smooth);
        var areaPath = dPath + 'L' + xPos(n - 1) + ' ' + (padT + ih) + 'L' + xPos(0) + ' ' + (padT + ih) + 'Z';
        var gid = 'pfarea' + uid + '_' + si;
        var grad = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 });
        grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': 0.35 }));
        grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 0.02 }));
        defs.appendChild(grad);
        var areaEl = null;
        if (o.area) {
          areaEl = svgEl('path', { d: areaPath, fill: 'url(#' + gid + ')', opacity: 0 });
          svg.appendChild(areaEl);
        }
        var pathEl = svgEl('path', { d: dPath, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        svg.appendChild(pathEl);
        var dots = pts.map(function (p, i) {
          var c = svgEl('circle', { cx: p[0], cy: p[1], r: 0, fill: cssVar('--pf-card', '#fff'), stroke: color, 'stroke-width': 2.5 });
          svg.appendChild(c);
          return c;
        });
        var len = pathEl.getTotalLength ? pathEl.getTotalLength() : 1000;
        if (instant || reducedMotion()) {
          if (areaEl) areaEl.setAttribute('opacity', 1);
          dots.forEach(function (c) { c.setAttribute('r', n > 40 ? 0 : 3.5); });
        } else {
          pathEl.style.strokeDasharray = len;
          pathEl.style.strokeDashoffset = len;
          animate(1200, function (t) {
            pathEl.style.strokeDashoffset = len * (1 - t);
            if (areaEl) areaEl.setAttribute('opacity', t);
            dots.forEach(function (c, i) {
              var appear = i / Math.max(n - 1, 1) <= t;
              c.setAttribute('r', appear ? (n > 40 ? 0 : 3.5) : 0);
            });
          }, function () { pathEl.style.strokeDasharray = 'none'; });
        }
        sr.__pts = pts; sr.__color = color; sr.__dots = dots;
      });

      var overlay = svgEl('rect', { x: padL, y: padT, width: iw, height: ih, fill: 'transparent' });
      svg.appendChild(overlay);
      overlay.addEventListener('mousemove', function (ev) {
        var r = svg.getBoundingClientRect();
        var scale = W / r.width;
        var mx = (ev.clientX - r.left) * scale;
        var idx = Math.round((mx - padL) / (iw / Math.max(n - 1, 1)));
        idx = Math.min(Math.max(idx, 0), n - 1);
        guide.setAttribute('x1', xPos(idx)); guide.setAttribute('x2', xPos(idx));
        guide.setAttribute('opacity', 0.6);
        var html = '<b>' + o.labels[idx] + '</b>';
        o.series.forEach(function (sr) {
          html += '<br><span class="pf-tip-dot" style="background:' + sr.__color + '"></span>' +
            (sr.name ? sr.name + ': ' : '') + o.formatter(sr.values[idx]) + (o.unit ? ' ' + o.unit : '');
          sr.__dots.forEach(function (c, i) { c.setAttribute('r', i === idx ? 5.5 : (n > 40 ? 0 : 3.5)); });
        });
        tip.show(html, r.left + xPos(idx) / scale, r.top + padT / scale + 20);
      });
      overlay.addEventListener('mouseleave', function () {
        guide.setAttribute('opacity', 0); tip.hide();
        o.series.forEach(function (sr) { sr.__dots.forEach(function (c) { c.setAttribute('r', n > 40 ? 0 : 3.5); }); });
      });
      if (o.series.length > 1) {
        var lg = document.createElement('div');
        lg.className = 'pf-legend';
        o.series.forEach(function (sr, si) {
          var item = document.createElement('span');
          item.className = 'pf-legend-item static';
          item.innerHTML = '<span class="pf-legend-dot" style="background:' + (sr.color || PALETTE[si % PALETTE.length]) + '"></span>' + sr.name;
          lg.appendChild(item);
        });
        el.appendChild(lg);
      }
    }
    register(el, render);
    render(false);
    observeResize(el, render);
  }

  function smoothPath(pts, smooth) {
    if (pts.length < 2) return 'M' + (pts[0] || [0, 0]);
    if (!smooth) return 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L');
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + c1[0] + ' ' + c1[1] + ' ' + c2[0] + ' ' + c2[1] + ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  }

  /* ============================================================
   * RING — progress ring with rounded caps
   * ============================================================ */
  function ring(el, opts) {
    var o = Object.assign({ value: 0, color: '#22C55E', size: 170, width: 15, label: '', sub: '' }, opts);
    function render(instant) {
      el.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.className = 'pf-ring-wrap';
      el.appendChild(wrap);
      var S = o.size, c = S / 2, r = c - o.width / 2 - 3;
      var svg = svgEl('svg', { viewBox: '0 0 ' + S + ' ' + S, width: S, height: S });
      wrap.appendChild(svg);
      svg.appendChild(svgEl('circle', { cx: c, cy: c, r: r, fill: 'none', stroke: cssVar('--pf-border', '#e2e8f0'), 'stroke-width': o.width, opacity: 0.55 }));
      var circ = 2 * Math.PI * r;
      var arc = svgEl('circle', {
        cx: c, cy: c, r: r, fill: 'none', stroke: o.color, 'stroke-width': o.width,
        'stroke-linecap': 'round', 'stroke-dasharray': circ, 'stroke-dashoffset': circ,
        transform: 'rotate(-90 ' + c + ' ' + c + ')',
      });
      arc.style.filter = 'drop-shadow(0 3px 8px ' + o.color + '55)';
      svg.appendChild(arc);
      var txt = svgEl('text', { x: c, y: c + 2, 'text-anchor': 'middle', class: 'pf-ring-text' });
      var sub = svgEl('text', { x: c, y: c + 24, 'text-anchor': 'middle', class: 'pf-ring-sub' });
      sub.textContent = o.sub;
      svg.appendChild(txt); svg.appendChild(sub);
      var pct = Math.round(o.value * 100);
      function apply(t) {
        arc.setAttribute('stroke-dashoffset', circ * (1 - o.value * t));
        txt.textContent = fa(Math.round(pct * t)) + '٪';
      }
      if (instant || reducedMotion()) apply(1);
      else animate(1100, apply);
      if (o.label) {
        var lb = document.createElement('div');
        lb.className = 'pf-ring-label';
        lb.textContent = o.label;
        wrap.appendChild(lb);
      }
    }
    register(el, render);
    render(false);
  }

  /* ============================================================
   * HBARS — horizontal ranking bars
   * ============================================================ */
  function hbars(el, opts) {
    var o = Object.assign({ items: [], formatter: fmt, unit: '' }, opts);
    function render(instant) {
      el.innerHTML = '';
      var max = Math.max.apply(null, o.items.map(function (i) { return i.value; }).concat([1]));
      var list = document.createElement('div');
      list.className = 'pf-hbars';
      el.appendChild(list);
      o.items.forEach(function (item, i) {
        var row = document.createElement('div');
        row.className = 'pf-hbar-row';
        row.innerHTML =
          '<div class="pf-hbar-head"><span>' + item.label + '</span><b>' + o.formatter(item.value) + (o.unit ? ' ' + o.unit : '') + '</b></div>' +
          '<div class="pf-hbar-track"><div class="pf-hbar-fill" style="background:linear-gradient(90deg,' +
          (item.color || PALETTE[i % PALETTE.length]) + ',' + (item.color || PALETTE[i % PALETTE.length]) + 'bb)"></div></div>';
        list.appendChild(row);
        var fill = row.querySelector('.pf-hbar-fill');
        var w = (item.value / max) * 100;
        if (instant || reducedMotion()) fill.style.width = w + '%';
        else {
          fill.style.width = '0%';
          setTimeout(function () {
            fill.style.transition = 'width .9s cubic-bezier(.22,1,.36,1) ' + (i * 90) + 'ms';
            fill.style.width = w + '%';
          }, 30);
        }
      });
    }
    register(el, render);
    render(false);
  }

  /* ---------- sparkline ---------- */
  function spark(el, opts) {
    var o = Object.assign({ values: [], color: '#6366F1', height: 42 }, opts);
    function render(instant) {
      el.innerHTML = '';
      var W = Math.max(el.clientWidth || 120, 60), H = o.height;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: H, preserveAspectRatio: 'none' });
      el.appendChild(svg);
      var vals = o.values.length ? o.values : [0, 0];
      var max = Math.max.apply(null, vals.concat([1]));
      var pts = vals.map(function (v, i) {
        return [4 + (W - 8) * i / Math.max(vals.length - 1, 1), H - 5 - (v / max) * (H - 12)];
      });
      var uid = ++UID;
      var defs = svgEl('defs', {});
      var grad = svgEl('linearGradient', { id: 'pfspark' + uid, x1: 0, y1: 0, x2: 0, y2: 1 });
      grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': o.color, 'stop-opacity': 0.35 }));
      grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': o.color, 'stop-opacity': 0 }));
      defs.appendChild(grad); svg.appendChild(defs);
      var dPath = smoothPath(pts, true);
      svg.appendChild(svgEl('path', { d: dPath + 'L' + pts[pts.length - 1][0] + ' ' + H + 'L' + pts[0][0] + ' ' + H + 'Z', fill: 'url(#pfspark' + uid + ')' }));
      var p = svgEl('path', { d: dPath, fill: 'none', stroke: o.color, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
      svg.appendChild(p);
      var last = pts[pts.length - 1];
      var dot = svgEl('circle', { cx: last[0], cy: last[1], r: 3.5, fill: o.color });
      svg.appendChild(dot);
      if (!instant && !reducedMotion() && p.getTotalLength) {
        var len = p.getTotalLength();
        p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
        animate(900, function (t) { p.style.strokeDashoffset = len * (1 - t); }, function () { p.style.strokeDasharray = 'none'; });
      }
    }
    register(el, render);
    render(false);
  }

  function observeResize(el, render) {
    if (!window.ResizeObserver) return;
    var lastW = el.clientWidth;
    var ro = new ResizeObserver(function () {
      var w = el.clientWidth;
      if (Math.abs(w - lastW) > 24) { lastW = w; render(true); }
    });
    ro.observe(el);
  }

  document.addEventListener('pf:theme-changed', function () { refreshAll(); });

  global.PFCharts = {
    PALETTE: PALETTE, donut: donut, bars: bars, line: line, ring: ring, hbars: hbars, spark: spark,
    fmt: fmt, refreshAll: refreshAll,
  };
})(window);