/* アンケート（アンケートのページ。2026-11-30 ko-dai さんの指示「お客さんのリアルな声を聞ける口コミやアンケートのページを作成したい」）
   ・送り先は受け口（コード.gs の survey）。受け口が、シートのタブ「アンケート」に足し、お店にメールで知らせる
   ・匿名でよい（お名前・メールは任意）。必須は「ご利用の方法」と「全体の満足度」だけ
   ・送るときに「受付の印（rid）」を付ける。返事が途中で切れて送り直しても、1件にしかならない
   ・★送ったあとの「Googleの口コミを書く」は、満足度にかかわらず全員に同じように出す（よい答えの人だけに出すのは Google の決まりで禁止） */
(function () {
  'use strict';
  var A = window.BaguruApi;
  var form = document.getElementById('sv-form');
  if (!A || !form) return;
  var done = document.getElementById('sv-done');
  var msg = form.querySelector('.form-msg');
  var btn = form.querySelector('button[type=submit]');
  var label = btn.textContent, rid = A.rid();
  var TEL = (window.BAGURU && window.BAGURU.tel) || '';
  var ITEMS = ['taste', 'volume', 'service', 'atmosphere', 'speed', 'price'];
  var MSG = {
    need_use: 'ご利用の方法を選んでください。',
    need_overall: '全体の満足度を選んでください。',
    bad_email: 'メールアドレスの形が違います（入れなくてもかまいません）。',
    busy: 'ただいま混み合っています。少し時間を置いて、もう一度お試しください。',
    bad_input: '送れませんでした。お手数ですが、ページを開き直して、もう一度お試しください。',
    not_saved: '送れませんでした。少し時間を置いて、もう一度お試しください。',
    not_ready: 'アンケートはただいま準備中です。お手数ですが、少し時間を置いてお試しください。',
    unknown_action: 'アンケートはただいま準備中です。お手数ですが、少し時間を置いてお試しください。',
    offline: 'つながりませんでした。電波の良い所で、もう一度お試しください。',
    no_answer: 'つながりませんでした。時間を置いて、もう一度お試しください。'
  };
  function say(t) { msg.textContent = t || ''; msg.hidden = !t; if (t) msg.scrollIntoView({ block: 'center', behavior: 'smooth' }); }

  // 項目ごとの満足度：5〜1 の小さなボタンを作る（同じ形を6つ並べるので、ここで作る）
  form.querySelectorAll('.sv-row').forEach(function (row) {
    var name = 'i-' + row.getAttribute('data-item'), q = row.querySelector('.sv-q').textContent, h = '';
    for (var n = 5; n >= 1; n--) {
      h += '<label class="chip"><input type="radio" name="' + name + '" value="' + n + '" aria-label="' + q + ' ' + n + '"><span>' + n + '</span></label>';
    }
    row.querySelector('.sv-five').innerHTML = h;
  });

  function picked(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function val(name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; }

  form.addEventListener('change', function () { rid = A.rid(); });   // 中身を変えたら、新しい印で送る
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = {
      action: 'survey', rid: rid, website: val('website'),
      use: picked('use'), visit: val('visit'), overall: Number(picked('overall')) || 0,
      menus: Array.prototype.map.call(form.querySelectorAll('input[name=menus]:checked'), function (c) { return c.value; }),
      good: val('good'), bad: val('bad'), again: picked('again'), found: val('found'), age: val('age'),
      name: val('name'), email: val('email')
    };
    ITEMS.forEach(function (k) { v[k] = Number(picked('i-' + k)) || 0; });
    if (!v.use) return say(MSG.need_use);
    if (!v.overall) return say(MSG.need_overall);
    if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return say(MSG.bad_email);
    if (!A.ready()) return say(MSG.not_ready);
    say('');
    btn.disabled = true; btn.textContent = '送っています…';
    A.post(v).then(function () {
      form.reset(); rid = A.rid();
      form.hidden = true;
      done.hidden = false;
      done.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }).catch(function (err) {
      say((MSG[err.code] || MSG.no_answer) + (TEL && (err.code === 'no_answer') ? '（お電話：' + TEL + '）' : ''));
    }).then(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
