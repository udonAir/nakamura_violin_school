/* リトミック 開講希望フォーム（/rythmique/morning-class/ 専用） */
(function () {
  'use strict';

  // src/booking.js / src/admin.js と同じ値。APIを作り直したら一緒に直す
  var API_BASE = 'https://tkokeft78i.execute-api.ap-northeast-1.amazonaws.com';

  var $ = function (s) { return document.querySelector(s); };

  function onSubmit(e) {
    e.preventDefault();
    var err = $('#in-error');
    err.textContent = '';

    var name = $('#in-name').value.trim();
    var email = $('#in-email').value.trim();
    // 名前か生年月日のどちらかが入っている行だけを、参加するお子様として扱う
    var children = [1, 2, 3]
      .map(function (n) {
        return { name: $('#in-child' + n).value.trim(), birthDate: $('#in-birth' + n).value };
      })
      .filter(function (c) { return c.name || c.birthDate; });

    if (!name) { err.textContent = '保護者のお名前を入力してください'; return; }
    if (!email || !$('#in-email').checkValidity()) {
      err.textContent = 'メールアドレスを正しく入力してください';
      return;
    }
    if (children.length === 0) {
      err.textContent = 'お子様のお名前と生年月日を入力してください';
      return;
    }
    if (children.some(function (c) { return !c.name || !c.birthDate; })) {
      err.textContent = 'お子様のお名前と生年月日は、両方とも入力してください';
      return;
    }

    var btn = $('#in-submit');
    btn.disabled = true;
    btn.textContent = '送信しています…';

    fetch(API_BASE + '/interest', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        guardianName: name,
        email: email,
        children: children,
        note: $('#in-note').value,
        website: $('#in-website').value
      })
    })
      .then(function (res) {
        if (res.ok) return;
        return res.json().catch(function () { return {}; }).then(function (d) {
          // 400 のときだけサーバーの文をそのまま出す（ほかは英語の定型文がありうる）
          throw new Error(res.status === 400 && d.message ? d.message : '');
        });
      })
      .then(function () {
        $('#in-form').hidden = true;
        $('#in-done').hidden = false;
        $('#in-done').scrollIntoView({ block: 'center' });
        $('#in-done').focus({ preventScroll: true });
      })
      .catch(function (e2) {
        // 通信できなかったときの例外は TypeError で、文面が英語になる
        err.textContent = (!(e2 instanceof TypeError) && e2.message) ||
          '送信できませんでした。時間をおいてもう一度お試しください';
        btn.disabled = false;
        btn.textContent = '開講希望を送る';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('#in-form').addEventListener('submit', onSubmit);
  });
})();
