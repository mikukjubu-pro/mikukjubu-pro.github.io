/* mikukjubu.com 홈(ko·en) — 위쪽 줄 접기 · 휴대폰 메뉴 · 노을·밤 그림 늦게 받기 · 아래 구역 가볍게 나타나기 · 문의 폼 대체 링크
   home-scroll.js 다음에 읽는다(그쪽이 「움직임 줄이기」면 html.rm 을 붙여 둠). 영어판엔 맛보기 줄(.bar)이 없다. */
(() => {
  const H = document.documentElement, rm = H.classList.contains('rm');
  const top = document.querySelector('.top'), bar = top.querySelector('.bar');
  const setBar = () => H.style.setProperty('--barh', (bar ? bar.offsetHeight : 0) + 'px');
  setBar(); addEventListener('resize', setBar);

  // 맛보기 줄: 조금만 내려도 위로 접고 네비만 남김
  let slim = null;
  const onScroll = () => { const s = scrollY > 40; if (s !== slim) top.classList.toggle('slim', slim = s); H.classList.toggle('slimtop', s); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // 휴대폰·좁은 화면 메뉴
  const nav = top.querySelector('.nav'), burger = nav.querySelector('.burger');
  const setOpen = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => setOpen(false)));

  // 노을·밤 그림은 첫 화면이 다 뜬 뒤에 받음(첫 화면 무게 줄이기). 빨리 내리면 그때 바로 받음
  let lateDone = false;
  const late = () => { if (lateDone) return; lateDone = true;
    document.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); };
  if (!rm) {
    if (document.readyState === 'complete') setTimeout(late, 200); else addEventListener('load', () => setTimeout(late, 200));
    addEventListener('scroll', function f() { if (scrollY > innerHeight * .6) { late(); removeEventListener('scroll', f); } }, { passive: true });
  }

  // 아래 구역: 화면에 들어올 때 한 번 살짝 올라오며 나타남
  const rv = document.querySelectorAll('.rv');
  if (rm || !('IntersectionObserver' in window)) rv.forEach(e => e.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(e => io.observe(e));
  }

  // 문의 폼(AidaForm)이 8초 안에 안 뜨면 새 창 링크를 보여 줌
  setTimeout(() => { const box = document.querySelector('[data-aidaform-app]');
    const fb = document.querySelector('.af-fb'); if (box && fb && !box.querySelector('iframe')) fb.hidden = false; }, 8000);
})();
