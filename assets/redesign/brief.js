(() => {
  'use strict';
  // Accept only a listed combination of options for this route. No free text from the URL.
  const url = new URL(location.href);
  const ids = url.searchParams.getAll('estimate');
  if (ids.length !== 1) return;
  const plans = [
  {
    "code": "web-0-0",
    "summary": "ホームページ制作　スタート　3ページ　撮影なし　税込198,000円〜",
    "note": "有料サービスとドメインやサーバーの費用は別料金です",
    "anchor": "#prepare-new",
    "topic": "new",
    "service": "web"
  },
  {
    "code": "web-0-1",
    "summary": "ホームページ制作　スタート　3ページ　岡山県内の撮影込み　税込213,000円〜",
    "note": "有料サービスとドメインやサーバーの費用は別料金です",
    "anchor": "#prepare-new",
    "topic": "new",
    "service": "web"
  },
  {
    "code": "web-1-0",
    "summary": "ホームページ制作　店舗・サービス　8ページまで　撮影なし　税込275,000円〜",
    "note": "有料サービスとドメインやサーバーの費用は別料金です",
    "anchor": "#prepare-new",
    "topic": "new",
    "service": "web"
  },
  {
    "code": "web-1-1",
    "summary": "ホームページ制作　店舗・サービス　8ページまで　岡山県内の撮影込み　税込290,000円〜",
    "note": "有料サービスとドメインやサーバーの費用は別料金です",
    "anchor": "#prepare-new",
    "topic": "new",
    "service": "web"
  },
  {
    "code": "web-2-0",
    "summary": "ホームページ制作　会社　10ページ以上　撮影なし　税込330,000円〜",
    "note": "有料サービスとドメインやサーバーの費用は別料金です",
    "anchor": "#prepare-new",
    "topic": "new",
    "service": "web"
  },
  {
    "code": "web-2-1",
    "summary": "ホームページ制作　会社　10ページ以上　岡山県内の撮影込み　税込345,000円〜",
    "note": "有料サービスとドメインやサーバーの費用は別料金です",
    "anchor": "#prepare-new",
    "topic": "new",
    "service": "web"
  },
  {
    "code": "lp-0-0",
    "summary": "LP制作　1ページ　撮影なし　税込100,000円〜",
    "note": "予約機能の開発やドメインなどは別料金です",
    "anchor": "#email-form",
    "topic": "LP制作の相談",
    "service": "lp"
  },
  {
    "code": "lp-0-1",
    "summary": "LP制作　1ページ　岡山県内の撮影込み　税込115,000円〜",
    "note": "予約機能の開発やドメインなどは別料金です",
    "anchor": "#email-form",
    "topic": "LP制作の相談",
    "service": "lp"
  },
  {
    "code": "google-map-0-0",
    "summary": "Googleマップ整備　Googleマップ整備のみ　撮影なし　税込30,000円",
    "note": "ホームページやLPの制作費は含みません",
    "anchor": "#email-form",
    "topic": "Googleマップ整備",
    "service": "map"
  },
  {
    "code": "google-map-0-1",
    "summary": "Googleマップ整備　Googleマップ整備のみ　岡山県内の撮影込み　税込45,000円",
    "note": "ホームページやLPの制作費は含みません",
    "anchor": "#email-form",
    "topic": "Googleマップ整備",
    "service": "map"
  },
  {
    "code": "google-map-1-0",
    "summary": "Googleマップ整備　HPまたはLP制作を依頼　撮影なし　税込0円",
    "note": "ホームページやLPの制作費は含みません",
    "anchor": "#email-form",
    "topic": "Googleマップ整備",
    "service": "map"
  },
  {
    "code": "google-map-1-1",
    "summary": "Googleマップ整備　HPまたはLP制作を依頼　岡山県内の撮影込み　税込15,000円",
    "note": "ホームページやLPの制作費は含みません",
    "anchor": "#email-form",
    "topic": "Googleマップ整備",
    "service": "map"
  },
  {
    "code": "advisor-0-0",
    "summary": "デジタル顧問　3か月　税込90,000円",
    "note": "最低3か月で以降は1か月更新です　記事制作は別料金です",
    "anchor": "#prepare-advisor",
    "topic": "advisor",
    "service": "advisor"
  },
  {
    "code": "advisor-1-0",
    "summary": "デジタル顧問　6か月　税込180,000円",
    "note": "最低3か月で以降は1か月更新です　記事制作は別料金です",
    "anchor": "#prepare-advisor",
    "topic": "advisor",
    "service": "advisor"
  },
  {
    "code": "advisor-2-0",
    "summary": "デジタル顧問　12か月　税込360,000円",
    "note": "最低3か月で以降は1か月更新です　記事制作は別料金です",
    "anchor": "#prepare-advisor",
    "topic": "advisor",
    "service": "advisor"
  }
];
  const entry = plans.find(p => p.code === ids[0]);
  if (!entry || entry.anchor !== url.hash) return;
  const home = document.getElementById('topic');
  const choice = home || document.getElementById('category');
  const field = document.getElementById('message');
  const review = document.getElementById('rd-review');
  if (!choice || !field || !review) return;
  if (!home && (url.searchParams.get('service') !== entry.service || url.searchParams.get('intent') !== 'consult')) return;
  const button = review.querySelector('button');
  const status = review.querySelector('[role=status]');
  const memo = entry.summary + 'で検討しています\n正式な費用と進め方を教えてください';
  const [conditions, price] = entry.summary.split('　税込');
  const summary = review.querySelector('span');
  for (const part of conditions.split('　')) {
    const line = document.createElement('span');
    line.textContent = part;
    summary.append(line);
  }
  review.querySelector('strong').textContent = price;
  review.querySelector('small').textContent = entry.note;
  let applied = null;
  let oldValue = '';
  let dismissed = false;
  function render() {
    if (choice.value !== entry.topic) {
      if (!review.hidden) {
        if (applied !== null && field.value === applied && !field.disabled) {
          field.value = oldValue;
          field.dispatchEvent(new Event('input', {bubbles:true}));
        }
      }
      review.hidden = true;
      return;
    }
    if (dismissed) return;
    review.hidden = false;
    button.disabled = field.value.includes(entry.summary) || field.disabled;
    button.textContent = button.disabled ? '試算内容を追加済み' :
      (field.value.trim() ? '相談文の末尾に試算内容を追加' : '試算内容を相談文に入れる');
  }
  button.addEventListener('click', () => {
    if (button.disabled || field.readOnly || field.disabled || choice.value !== entry.topic) return;
    const next = field.value ? field.value + '\n\n' + entry.summary : memo;
    if (next.length > field.maxLength) {
      status.textContent = '文字数の上限を超えるため追加できません　入力内容はそのままです';
      return;
    }
    oldValue = field.value;
    applied = next;
    field.value = next;
    field.dispatchEvent(new Event('input', {bubbles:true}));
    status.textContent = '相談文に追加しました　内容は変更できます';
    const name = document.getElementById('name');
    if (!home && entry.service === 'lp' && !oldValue.trim() && name && !name.value.trim()) {
      name.focus();
    } else {
      field.focus();
      field.setSelectionRange(next.length,next.length);
    }
  });
  field.addEventListener('input', () => {status.textContent = '';render()});
  choice.addEventListener('change', render);
  window.addEventListener('topicchange', render);
  window.addEventListener('pageshow', render);
  document.addEventListener('redaifu:contact-success',()=>{dismissed=true;review.hidden=true});
  render();
})();
