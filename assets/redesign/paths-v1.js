(() => {
  'use strict';
  // Pricing controls are local. They never change a contact category or message.
  for (const box of document.querySelectorAll('.rd-calc')) {
    const plan = box.querySelector('select');
    const photo = box.querySelector('input');
    const status = box.querySelector('.rd-status');
    const manual = box.querySelector('textarea');
    let revision = 0;
    const render = () => {
      revision++;
      status.textContent = '';
      manual.hidden = true;
      manual.value = '';
      const total = Number(plan?.value ?? box.dataset.base) + (photo?.checked ? 15000 : 0);
      const link = box.querySelector('.rd-links a');
      const url = new URL(link.href);
      url.searchParams.set('estimate', [box.dataset.kind, plan?.selectedIndex ?? 0, photo?.checked ? 1 : 0].join('-'));
      link.href = url.href;
      box.querySelector('output').textContent = total.toLocaleString('ja-JP') + '円' + box.dataset.range;
    };
    box.querySelector('.rd-memo').addEventListener('click', async () => {
      const current = ++revision;
      const value = [
        'リダイフ　' + box.dataset.product,
        plan ? plan.selectedOptions[0].textContent : '1ページ',
        photo ? (photo.checked ? '岡山県内の撮影料 15,000円を含む' : '撮影なし') : '',
        '概算（税込）　' + box.querySelector('output').textContent,
        box.querySelector('p').innerText,
        '正式な金額は契約前のお見積もりでご確認ください'
      ].filter(Boolean).join('\n');
      try {
        await navigator.clipboard.writeText(value);
        if (revision === current) {
          manual.hidden = true;
          status.textContent = '概算をコピーしました';
        }
      } catch {
        if (revision !== current) return;
        status.textContent = '下の文章を選択してコピーできます';
        manual.hidden = false;
        manual.value = value;
        manual.select();
      }
    });
    box.addEventListener('change', render);
    window.addEventListener('pageshow', render);
    render();
    box.hidden = false;
  }

  const filter = document.querySelector('.rd-filter');
  if (filter) {
    const q = filter.querySelector('input');
    const options = [...filter.querySelectorAll('button')];
    const groups = [...document.querySelectorAll('main section[id$="-guides"]')];
    const normalize = v => v.normalize('NFKC').toLowerCase()
      .replace(/お問い合わせ|お問合せ|問い合わせ|問合せ/g,'問合')
      .replace(/ホームページ|ウェブサイト|webサイト/g,'サイト')
      .replace(/見積もり|見積り/g,'見積').replace(/クチコミ/g,'口コミ')
      .replace(/費用|料金|価格|値段/g,'金額')
      .replace(/インスタグラム|instagram/g,'インスタ')
      .replace(/ランディングページ/g,'lp')
      .replace(/グーグル/g,'google').replace(/エクセル/g,'excel');
    const hints = {
      'website-no-inquiries':'問合 相談 増えない 集客 来ない サイト',
      'gbp-hours-holiday':'休み 臨時休業 祝日 営業時間',
      'gbp-add-manager':'管理者 権限 スタッフ',
      'quote-follow-up':'追客 催促 返信 返事',
      'lp-cost-okayama':'lp 金額 見積 撮影',
      'seo-cost-okayama':'seo 相場 金額 見積'
    };
    function render() {
      const keys = normalize(q.value).trim().split(/\s+/);
      const active = options.find(btn => btn.getAttribute('aria-pressed') === 'true').dataset.group;
      let found = 0;
      for (const group of groups) {
        let matches = 0;
        for (const item of group.querySelectorAll('article')) {
          const key = item.querySelector('a').pathname.split('/guides/').pop().split('/')[0];
          const text = normalize([item.textContent,group.querySelector('h2').textContent,hints[key] || ''].join(' '));
          item.hidden = Boolean(active && active !== group.id) || !keys.every(k => text.includes(k));
          if (!item.hidden) matches++;
        }
        group.hidden = !matches;
        found += matches;
      }
      filter.querySelector('[role=status]').textContent = found ? found + '件の記事' : '該当する記事がありません　別の言葉か「すべて」をお試しください';
    }
    for (const btn of options) btn.addEventListener('click', () => {
      if (!btn.dataset.group) q.value = '';
      options.forEach(o => o.setAttribute('aria-pressed', String(o === btn)));
      render();
    });
    q.addEventListener('input', render);
    window.addEventListener('pageshow', render);
    filter.hidden = false;
    render();
  }

  const form = document.querySelector('[data-email-form]');
  if (!form) return;
  const query = new URLSearchParams(location.search);
  const type = query.get('service');
  const direct = query.get('intent') === 'consult' && ['map','follow'].includes(type);
  const category = form.elements.category;
  const field = form.elements.message;
  const panel = document.getElementById('email-form');
  const help = form.querySelector('.rd-help');
  const examples = new Map([
    ['Googleマップ整備','Googleマップの営業時間と写真を整理したいです'],
    ['見積もり後の追客管理','見積もり後の次回連絡日を担当者ごとに管理したいです'],
    ['ホームページ・LP制作','掲載する内容と制作費について相談したいです'],
    ['今のサイトのSEO・AIO・LLMO対策','検索結果やAIの回答で自社がどう紹介されるか知りたいです'],
    ['LP制作の相談','予約につなげるページを原稿から相談したいです'],
    ['LP制作の見積もり','写真撮影を含めたLP制作費を知りたいです'],
    ['デジタル顧問','毎月のサイト更新をどこまで頼めるか相談したいです'],
    ['業務改善ツール制作','毎月の転記や集計にかかる手間を減らしたいです']
  ]);
  if (direct || (type === 'lp' && ['consult','estimate'].includes(query.get('intent')))) {
    document.querySelector('.rd-entry').hidden = true;
  }
  if (direct) {
    document.querySelector('.split-hero').remove();
    const title = document.createElement('h1');
    title.className = 'lp-form-heading';
    panel.querySelector('h2').replaceWith(title);
    const setHeading = () => {
      const caption = category.value === 'Googleマップ整備' ? 'Googleマップ整備のご相談' :
        category.value === '見積もり後の追客管理' ? '追客管理のご相談' : 'サービスのご相談';
      title.textContent = caption;
      document.title = caption + '｜リダイフ';
      document.querySelector('.breadcrumb [aria-current]').textContent = caption;
    };
    setHeading();
    category.addEventListener('change', setHeading);
    window.addEventListener('pageshow', setHeading);
    const left = document.querySelector('.contact-left');
    const heading = document.createElement('h2');
    heading.textContent = 'ご相談の前に';
    const hint = document.createElement('p');
    hint.textContent = '今のお困りごとと希望をお聞かせください　顧客名や取引明細は不要です';
    const line = left.querySelector('#line');
    line.querySelector('h2').textContent = 'LINEでのご相談';
    line.querySelector('p').textContent = '希望するサービスとご相談内容をお送りください';
    line.querySelector('.btn').firstChild.textContent = 'LINEで相談する';
    line.querySelector('.link-arrow').firstChild.textContent = 'フォームで相談する';
    left.replaceChildren(heading,hint,line);
    form.querySelector('legend').firstChild.textContent = '店舗や会社の情報';
    panel.querySelector('[data-submit-label]').textContent = '相談内容を送信する';
  }
  const btn = help.querySelector('button');
  const status = help.querySelector('[role=status]');
  let inserted = false;
  const update = () => {
    const draft = examples.get(category.value) || '何から始めるとよいか費用も含めて相談したいです';
    field.placeholder = draft;
    btn.disabled = Boolean(field.value);
    status.textContent = '';
  };
  btn.addEventListener('click', () => {
    if (field.value || field.disabled || field.readOnly) return;
    field.value = examples.get(category.value) || field.placeholder;
    field.dispatchEvent(new Event('input', {bubbles: true}));
    inserted = true;
    status.textContent = '例文を入れました　内容は自由に変更できます';
    field.focus();
  });
  field.addEventListener('input', () => { inserted = false; update(); });
  category.addEventListener('change', () => {
    update();
    if (inserted && !field.disabled && !field.readOnly) {
      field.value = field.placeholder;
      status.textContent = '相談の種類に合わせて例文を変更しました';
    }
  });
  window.addEventListener('pageshow', update);
  document.addEventListener('redaifu:contact-success', () => { help.hidden = true; });
  help.hidden = false;
  update();
})();
