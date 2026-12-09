/* 맛보기 스킬 신청 (2026-12-08) — 이메일을 TinyEmail 공개 폼(명단 「MKJB Free Skill」)으로 보내고, 화면에 다운로드 버튼을 바로 보여 준다 */
(function () {
  'use strict';
  var API = 'https://api-form.tinyemail.com/ext/formservice/form-provider/b7adff57-a0e3-4948-9f98-489f54258508/cb208304-ff2f-4a63-bd02-5d69eea1b7ec';
  document.querySelectorAll('form[data-taste]').forEach(function (form) {
    var email = form.elements.email, agree = form.elements.agree, btn = form.querySelector('button');
    var err = form.querySelector('.tf-err'), ok = form.parentNode.querySelector('.tf-ok'), mail = ok.querySelector('.tf-mail');
    function fail(msg, el) { err.textContent = msg; el.focus(); }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = email.value.trim();
      err.textContent = '';
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v)) return fail('이메일 주소를 다시 확인해 주세요. (예: name@gmail.com)', email);
      if (!agree.checked) return fail('아래 네모 칸에 체크해 주시면 받으실 수 있어요.', agree);
      btn.disabled = true;
      function done(sent) {
        mail.textContent = sent ? '같은 파일을 ' + v + ' 로도 이메일로 보내 드려요. 몇 분 걸릴 수 있어요. 안 보이면 Gmail 업데이트·프로모션 탭이나 스팸함도 봐 주세요.'
          : '지금은 메일 신청이 안 됐어요. 파일은 위 버튼으로 받아 주세요.';
        if (!sent) ok.querySelector('.big').textContent = '아래 버튼으로 바로 받으세요';
        form.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true });
        var r = ok.getBoundingClientRect();
        if (r.top < 90 || r.bottom > window.innerHeight) ok.scrollIntoView({ block: 'center' });
      }
      if (form.elements.website.value) return done(true);
      var ctl = window.AbortController ? new AbortController() : null;
      var t = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { clearTimeout(t); done(r.ok); }, function () { clearTimeout(t); done(false); });
    });
  });
})();
