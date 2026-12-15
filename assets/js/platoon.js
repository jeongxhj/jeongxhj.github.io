// 메인 페이지의 군집주행 그림. 문구는 <html lang> 값(ko / en)에 따라 아래 TEXT 에서 고릅니다.
(function () {
  var TEXT = {
    en: {
      leader: 'Leader', leaderShort: 'L',
      carLabel: function (i, g) { return 'Car ' + i + ', error ' + g + ' of car 1'; },
      limit: 'Proven limit: ',
      chartLabel: 'Tracking error of each car relative to car 1',
      readout: function (picked, from, pct) {
        var names = from.map(function (i) { return i === 0 ? 'the leader' : 'car ' + i; });
        var list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
        return 'Car ' + picked + ' uses data from ' + list + (picked === 1 ? '.' : ', and its error is ' + pct + '% of car 1’s.');
      }
    },
    ko: {
      leader: '리더', leaderShort: 'L',
      carLabel: function (i, g) { return i + '번 차, 오차는 1번 차의 ' + g + '배'; },
      limit: '증명된 상한: ',
      chartLabel: '1번 차 대비 각 차량의 추종 오차',
      readout: function (picked, from, pct) {
        var list = from.map(function (i) { return i === 0 ? '리더' : i + '번 차'; }).join(', ');
        return picked + '번 차는 ' + list + '의 정보를 사용' + (picked === 1 ? '합니다.' : '하며, 오차는 1번 차의 ' + pct + '%입니다.');
      }
    }
  };
  var T = TEXT[document.documentElement.lang] || TEXT.en;
  var N = 10;                 // 리더를 뺀 차량 수
  var m = 2, picked = 6;      // 처음 보여줄 값: 앞차 2대, 6번 차 선택
  var plot = document.getElementById('plot');
  var readout = document.getElementById('readout');
  var buttons = document.querySelectorAll('.pick button');

  // 차량 1/(s(0.2s+1)), PD 보상 1.4s+2.6, 이득 k=0.5 로 50초를 계산하고 |e_i|/|e_1| 을 돌려줍니다
  function gains(m) {
    var tau = 0.2, alpha = 1.4, beta = 2.6, k = 0.5, dt = 0.01, i, j, n;
    var v = [], a = [], E = [], y = [];
    for (i = 0; i <= N; i++) { v[i] = a[i] = E[i] = 0; }
    for (n = 0; n < 5000; n++) {
      var t = n * dt;
      y[0] = t < 10 ? 0.25 * t : t < 20 ? 2.5 : t < 25 ? 2.5 + 0.1 * (t - 20) : 3;
      for (i = 1; i <= N; i++) y[i] = beta * v[i] + alpha * a[i];
      for (i = 1; i <= N; i++) {
        E[i] += Math.pow(y[i - 1] - y[i], 2) * dt;
        var u = 0;
        for (j = 1; j <= Math.min(m, i); j++) u += k * (y[i - j] - y[i]);
        var da = (u - a[i]) / tau;
        v[i] += a[i] * dt;
        a[i] += da * dt;
      }
    }
    return E.map(function (e, i) { return i ? Math.sqrt(e / E[1]) : null; });
  }
  var data = { 1: gains(1), 2: gains(2), 3: gains(3) };

  function draw() {
    var W = plot.clientWidth, small = W < 600;
    var left = small ? 30 : 40, col = (W - left) / (N + 1);
    var roadY = 62, roadH = 46, base = roadY + roadH + 46 + 140, H = base + 6, barH = 140;
    var cx = function (i) { return left + col * (i + 0.5); };
    var top = function (g) { return base - barH * g; };
    var g = data[m], carW = Math.min(col * 0.72, 54), carH = Math.min(carW * 0.5, 24), s = '';

    // 도로
    s += '<rect x="0" y="' + roadY + '" width="' + W + '" height="' + roadH + '" rx="4" fill="var(--road)"/>';
    // 눈금
    [0, 0.5, 1].forEach(function (t) {
      s += '<line x1="' + left + '" x2="' + W + '" y1="' + top(t) + '" y2="' + top(t) + '" stroke="var(--line)"/>' +
           '<text x="' + (left - 8) + '" y="' + (top(t) + 5) + '" text-anchor="end">' + t + '</text>';
    });
    // 선택한 차가 정보를 받는 앞차들
    for (var j = 1; j <= Math.min(m, picked); j++) {
      var x1 = cx(picked - j), x2 = cx(picked), lift = 14 + 13 * j;
      s += '<path d="M' + x2 + ' ' + (roadY + 8) + ' C' + x2 + ' ' + (roadY - lift) + ' ' + x1 + ' ' + (roadY - lift) + ' ' + x1 + ' ' + (roadY + 8) +
           '" fill="none" stroke="var(--accent)" stroke-width="2"/>';
    }
    // 차와 막대
    for (var i = 0; i <= N; i++) {
      var x = cx(i) - carW / 2, yy = roadY + (roadH - carH) / 2;
      var used = i < picked && i >= picked - Math.min(m, picked), on = i === picked || used;
      var fill = i === picked ? 'var(--accent)' : on ? '#7fb8bc' : '#a9b6bf';
      s += '<g class="car" data-i="' + i + '"' + (i ? ' tabindex="0" role="button" aria-label="' + T.carLabel(i, g[i].toFixed(2)) + '"' : '') + '>' +
           '<rect x="' + (cx(i) - col / 2) + '" y="' + roadY + '" width="' + col + '" height="' + (H - roadY) + '" fill="transparent"/>' +
           '<rect x="' + x + '" y="' + yy + '" width="' + carW + '" height="' + carH + '" rx="' + carH * 0.3 + '" fill="' + fill + '"/>' +
           '<rect x="' + (x + carW * 0.24) + '" y="' + (yy + carH * 0.16) + '" width="' + carW * 0.13 + '" height="' + carH * 0.68 + '" rx="2" fill="#fff" opacity=".85"/>' +
           '<rect x="' + (x + carW * 0.76) + '" y="' + (yy + carH * 0.2) + '" width="' + carW * 0.08 + '" height="' + carH * 0.6 + '" rx="2" fill="#fff" opacity=".85"/>' +
           '<text x="' + cx(i) + '" y="' + (roadY + roadH + 18) + '" text-anchor="middle">' + (i ? i : small ? T.leaderShort : T.leader) + '</text>';
      if (i && g[i] >= 0.005) {
        var bw = Math.min(24, col * 0.6), h = barH * g[i], r = Math.min(4, h);
        s += '<path fill="var(--accent)" d="M' + (cx(i) - bw / 2) + ' ' + base + 'v' + -(h - r) + 'q0 ' + -r + ' ' + r + ' ' + -r +
             'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r) + 'z"/>';
      }
      if (i && g[i] < 0.005) s += '<text x="' + cx(i) + '" y="' + (base - 6) + '" text-anchor="middle">0</text>';
      s += '</g>';
    }
    // 이론 상한 1/m
    var name = T.limit + (m === 1 ? '1' : '1/' + m);
    s += '<line x1="' + cx(1.5) + '" x2="' + W + '" y1="' + top(1 / m) + '" y2="' + top(1 / m) + '" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="6 4"/>' +
         '<text x="' + W + '" y="' + (top(1 / m) - 7) + '" text-anchor="end" style="fill:var(--ink)">' + name + '</text>';

    plot.innerHTML = '<svg height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + T.chartLabel + '">' + s + '</svg>';

    var from = [];
    for (var p = Math.min(m, picked); p >= 1; p--) from.push(picked - p);
    readout.textContent = T.readout(picked, from, Math.round(g[picked] * 100));
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.m === m)); });
  }

  function pick(e) {
    var c = e.target.closest && e.target.closest('.car');
    if (!c || !+c.dataset.i || +c.dataset.i === picked) return false;
    picked = +c.dataset.i;
    draw();
    return true;
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { m = +b.dataset.m; draw(); }); });
  plot.addEventListener('click', pick);
  plot.addEventListener('mouseover', pick);
  plot.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (pick(e)) plot.querySelector('[data-i="' + picked + '"]').focus();
  });
  window.addEventListener('resize', draw);
  draw();
})();
