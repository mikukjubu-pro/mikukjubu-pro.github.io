/* 레이어 스크롤 + 리듬 컷 엔진 v2 (라이브러리 없음)
   [data-scene]           고정 무대 구간. 진행도 p(0~1)를 CSS 변수 --p 로 넣는다.
   data-cuts=".25,.5,.75" 컷이 바뀌는 진행도(data-cuts-m = 휴대폰용). 지금 컷 번호를 data-now 로, [data-cut="1 2"] 요소엔 .on 을 붙인다(뚝 끊기는 전환은 CSS).
   [data-fx]              연속 움직임 "x:0,-10; y:0,5; s:1,1.4; o:1,0; r:.2,.8" (x·y = 자기 크기 %, r = 움직일 구간)
   [data-fx-m]            휴대폰(700px 이하)용 움직임
   transform·opacity 만 바꾼다. 「움직임 줄이기」면 아무것도 하지 않는다(html.rm → CSS 가 정지 화면으로). */
(() => {
  const H = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { H.classList.add('rm'); return; }
  const mobile = matchMedia('(max-width: 700px)');
  const parse = s => Object.fromEntries((s || '').split(';').map(p => p.split(':')).filter(p => p[1])
    .map(([k, v]) => [k.trim(), v.split(',').map(Number)]));
  let scenes = [];
  const build = () => scenes = [...document.querySelectorAll('[data-scene]')].map(s => ({
    s, cuts: ((mobile.matches && s.dataset.cutsM) || s.dataset.cuts || '').split(',').filter(Boolean).map(Number), now: -1,
    cutEls: [...s.querySelectorAll('[data-cut]')].map(e => [e, e.dataset.cut.split(' ')]),
    els: [...s.querySelectorAll('[data-fx]')].map(e => ({ e, f: parse((mobile.matches && e.dataset.fxM) || e.dataset.fx) }))
  }));
  const lerp = (a, b, t) => a + (b - a) * t, clamp = v => Math.min(1, Math.max(0, v));
  /* 움직임을 화면 점 단위로 맞춤(2026-12-13): 반 점 위치에 그리면 큰 글자·그림 가장자리가 지글거림 */
  const snap = v => Math.round(v * devicePixelRatio) / devicePixelRatio;
  /* 처음 열 때(2026-12-13): 첫 장면 그림이 하나씩 튀어나오면 「찌지직」 → 다 준비되면 html.ls-i 로 한꺼번에(CSS 가 3초 뒤엔 어차피 보여 줌) */
  const show = () => H.classList.add('ls-i');
  Promise.all([...document.querySelectorAll('.hero .frame img[src]:not([loading=lazy])')].map(i => i.decode ? i.decode().catch(() => {}) : 0)).then(show);
  setTimeout(show, 2500);
  /* 부드럽게 따라가기(2026-12-12): 휠은 한 번에 크게 뛰어서 움직임이 툭툭 끊김 → 진행도가 약 0.1초에 걸쳐 따라가게 */
  let queued = false, last = 0;
  function tick(ts) {
    queued = false;
    const vh = innerHeight, dt = last ? Math.min(.1, (ts - last) / 1000) : 1 / 60;
    last = ts;
    const k = 1 - Math.exp(-dt / .09);
    let moving = false;
    for (const sc of scenes) {
      const r = sc.s.getBoundingClientRect();
      if (r.bottom < -vh * .2 || r.top > vh * 1.2) { sc.p = undefined; continue; }
      const goal = clamp(-r.top / Math.max(1, r.height - vh));
      const p = sc.p === undefined || Math.abs(goal - sc.p) < .0005 ? goal : sc.p + (goal - sc.p) * k;
      if (p !== goal) moving = true;
      sc.p = p;
      sc.s.style.setProperty('--p', p.toFixed(4));
      const now = sc.cuts.filter(c => p >= c).length;
      if (now !== sc.now) {
        sc.now = now; sc.s.dataset.now = now;
        for (const [e, list] of sc.cutEls) e.classList.toggle('on', list.includes(String(now)));
      }
      for (const { e, f } of sc.els) {
        const [a, b] = f.r || [0, 1], t = clamp((p - a) / (b - a));
        let tf = '';
        if (f.x || f.y) tf += `translate3d(${f.x ? snap(lerp(f.x[0], f.x[1], t) * e.offsetWidth / 100) : 0}px,${f.y ? snap(lerp(f.y[0], f.y[1], t) * e.offsetHeight / 100) : 0}px,0)`;
        if (f.s) tf += ` scale(${lerp(f.s[0], f.s[1], t)})`;
        if (f.rot) tf += ` rotate(${lerp(f.rot[0], f.rot[1], t)}deg)`;
        if (tf) e.style.transform = tf;
        if (f.o) e.style.opacity = lerp(f.o[0], f.o[1], t);
      }
    }
    if (moving) req(); else last = 0;
  }
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  build();
  mobile.addEventListener('change', () => { build(); req(); });
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  tick(performance.now());
})();
