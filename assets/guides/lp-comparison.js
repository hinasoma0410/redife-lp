(() => {
  'use strict';
  const root = document.querySelector('[data-quote-compare]');
  if (!root || !root.querySelector('[data-example]')) return;
  const groups = Array.from(root.querySelectorAll('fieldset'));
  const fields = Array.from(root.querySelectorAll('input'));
  const sample = root.querySelector('[data-example]');
  const note = root.querySelector('[data-example-note]');
  const result = root.querySelector('[data-result]');
  const totals = root.querySelector('.term-totals');
  // 作業の扱いと見積額は別々に確認する。選択だけでは金額を変更しない。
  const choices = ['未確認', '含む', '別料金', '対象外'];
  const terms = [
    ['原稿の作成', choices, '打ち合わせの内容から、見出しと本文まで書いてもらえますか？'],
    ['写真の補正', choices, '用意した画像の明るさやサイズの調整はどこまで含みますか。'],
    ['問い合わせの受信確認', choices, 'フォームの設置後、通知が届くところまで確認してもらえますか？'],
    ['広告の成果計測', choices, '広告からの申し込み完了を測る設定まで含まれますか？'],
    ['公開用ファイルの引き渡し', choices, '公開後に受け取れるファイルと、移転する場合の費用を教えてください。'],
    ['公開前の修正', ['未確認', 'なし', '1回', '2回', '3回以上', '都度見積'], 'どの修正を1回と数えますか？上限を超えた場合の料金はいくらですか？'],
    ['最低契約期間', ['未確認', 'なし', '1〜6か月', '7〜12か月', '1年超'], 'いつから費用が発生し、最短でいつ解約できますか？'],
    ['解約後のページ', ['未確認', '継続可', '非公開', '条件付き', '対象外'], '契約が終わっても、同じURLでページを公開し続けられますか？']
  ];
  const selectorHost = root.querySelector('.quote-fields');
  const controls = terms.map(([name, items]) => {
    const row = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = name;
    row.append(title);
    const pair = ['A社', 'B社'].map(company => {
      const label = document.createElement('label');
      const select = document.createElement('select');
      select.autocomplete = 'off';
      select.setAttribute('aria-label', company + 'の' + name);
      for (const text of items) select.add(new Option(text, text));
      label.append(company, select);
      row.append(label);
      return select;
    });
    selectorHost.append(row);
    return pair;
  });

  const caution = root.querySelector('[data-caution]');
  function question() {
    const unknown = controls.findIndex(pair => pair.some(el => !el.selectedIndex));
    if (unknown >= 0) {
      const [a, b] = controls[unknown];
      const who = a.selectedIndex ? 'B社に' : b.selectedIndex ? 'A社に' : '両社に';
      return who + '確認しましょう。' + terms[unknown][2];
    }
    const differs = controls.findIndex(([a, b]) => a.value !== b.value);
    return '次の点を確認しましょう。' + (differs >= 0 ? terms[differs][2]
      : '公開後の変更をお願いするときの窓口と、料金を教えてください。');
  }

  function nextStep() {
    const messages = [];
    const longTerm = controls[6].map((el, idx) => el.value === '1年超' ? ['A社', 'B社'][idx] : '').filter(Boolean);
    if (longTerm.length) messages.push(longTerm.join('・') + 'の最低契約は1年超です。1年間の試算に加え、満了までの総額も確認してください。');
    if (controls.some(pair => pair.some(el => el.value === '別料金'))) {
      messages.push('「別料金」を選んでも、金額には自動で加算されません。');
    }
    caution.textContent = messages.join(' ');
    caution.hidden = !messages.length;
    const text = question();
    root.querySelector('[data-next]').textContent = text;
    return text;
  }

  const format = new Intl.NumberFormat('ja-JP');
  const yen = n => format.format(n) + '円';

  function calculate(group) {
    let missing = 0, invalid = false, initial = 0, annual = 0;
    for (const field of group.querySelectorAll('input')) {
      const value = field.value.normalize('NFKC').trim();
      const bad = value !== '' && !/^(?:[0-9]{1,9}|[0-9]{1,3}(?:,[0-9]{3}){1,2})$/.test(value);
      field.setAttribute('aria-invalid', String(bad));
      if (bad) field.setAttribute('aria-describedby', field.id + '-msg');
      else field.removeAttribute('aria-describedby');
      if (bad) invalid = true;
      else if (!value) missing++;
      else {
        const n = Number(value.replace(/,/g, ''));
        if (field.dataset.period === 'once') initial += n;
        else annual += n * (field.dataset.period === 'month' ? 12 : 1);
      }
    }
    const message = invalid ? '入力額を確認してください。' : missing ? '未入力 ' + missing + '項目' : '';
    const values = [initial + annual, initial + annual * 3];
    group.querySelectorAll('output').forEach((o, i) => {
      o.textContent = message ? '—' : yen(values[i]);
    });
    group.querySelector('[data-state]').textContent = message;
    return message ? null : values;
  }

  function update() {
    const [a, b] = groups.map(calculate);
    // 入力ミスが片側だけでも、同じ費目が左右でずれないようにする。
    const rows = groups.map(group => group.querySelectorAll('input'));
    rows[0].forEach((item, i) => {
      const pair = [item, rows[1][i]];
      const anyError = pair.some(f => f.getAttribute('aria-invalid') === 'true');
      for (const f of pair) {
        const hint = document.getElementById(f.id + '-msg');
        hint.hidden = !anyError;
        hint.classList.toggle('reserve-space', anyError && f.getAttribute('aria-invalid') !== 'true');
      }
    });
    notice.textContent = '';
    sample.disabled = fields.some(field => field.value.trim() !== '');
    totals.hidden = !a || !b;
    if (totals.hidden) totals.classList.remove('wide-amounts');
    root.querySelector('.calc-grid').classList.toggle('show-single', !!a !== !!b);
    if (!a || !b) {
      totals.querySelectorAll('td').forEach(td => { td.textContent = ''; });
      result.textContent = '2社分の入力がそろうと差額を表示します。';
      return;
    }
    totals.classList.toggle('wide-amounts', Math.max(...a, ...b) >= 10000000);
    const messages = [0, 1].map(i => {
      const term = i ? '3年間' : '1年間';
      for (const [name, amount] of [['a', a[i]], ['b', b[i]]]) {
        totals.querySelector('[data-total="' + name + (i ? 3 : 1) + '"]').textContent = yen(amount);
      }
      if (a[i] === b[i]) return term + 'では同額です。';
      return term + 'では' + (a[i] < b[i] ? 'A社' : 'B社') + 'が' + yen(Math.abs(a[i] - b[i])) + '安いです。';
    });
    result.textContent = (note.hidden ? '' : '入力例での試算\n') + messages.join('\n');
  }
  root.addEventListener('input', event => {
    if (!fields.includes(event.target)) return;
    if (fields.every(f => !f.value.trim())) note.hidden = true;
    update();
  });
  sample.addEventListener('click', () => {
    if (fields.some(f => f.value.trim())) return;
    const amounts = [240000, 0, 0, 12000, 60000, 0, 11000, 0];
    fields.forEach((f, i) => { f.value = format.format(amounts[i]); });
    note.hidden = false;
    // 作業範囲は入力例に含めず、利用者の選択を残す。
    update();
    result.setAttribute('tabindex', '-1');
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'center'});
  });
  root.querySelector('[data-clear]').addEventListener('click', () => {
    fields.forEach(f => { f.value = ''; });
    controls.flat().forEach(el => { el.selectedIndex = 0; });
    resetSheet();
    nextStep();
    note.hidden = true;
    update();
    fields[0].focus();
  });
  const paper = document.querySelector('#quote-paper');
  const notice = root.querySelector('[data-notice]');
  const feeNames = ['制作費・初期費用', '初回の追加費用', '月額', '年額', '1年間の総額', '3年間の総額'];

  function renderRows(selector, rows) {
    const body = paper.querySelector(selector + ' tbody');
    body.replaceChildren();
    for (const [title, a, b] of rows) {
      const tr = body.insertRow();
      const label = document.createElement('th');
      label.scope = 'row';
      label.textContent = title;
      tr.append(label);
      for (const cell of [a, b]) tr.insertCell().textContent = cell;
    }
  }

  function resetSheet() {
    document.body.classList.remove('printing-quote');
    paper.querySelectorAll('tbody, [data-paper-result], [data-paper-next], [data-paper-caution]').forEach(el => el.replaceChildren());
    paper.querySelector('[data-paper-sample]').hidden = true;
  }

  function showSheet() {
    update();
    const bad = fields.find(f => f.getAttribute('aria-invalid') === 'true');
    if (bad) {
      notice.textContent = '赤枠の金額を修正してから印刷してください。';
      bad.focus();
      return;
    }
    if (typeof window.print !== 'function') {
      notice.textContent = '印刷に対応したブラウザで開いてください。';
      return;
    }
    const costs = groups.map(group => {
      const row = Array.from(group.querySelectorAll('input'), f => {
        const n = f.value.normalize('NFKC').trim().replace(/,/g, '');
        return n ? yen(Number(n)) : '未確認';
      });
      for (const o of group.querySelectorAll('output')) row.push(o.textContent);
      return row;
    });
    renderRows('.sheet-money', feeNames.map((k, i) => [k, costs[0][i], costs[1][i]]));
    renderRows('.sheet-terms', controls.map(([a,b], i) => [terms[i][0], a.value, b.value]));
    paper.querySelector('[data-paper-sample]').hidden = note.hidden;
    paper.querySelector('[data-paper-result]').textContent = totals.hidden
      ? '未確認の金額を確かめてから総額を比べましょう。'
      : result.textContent.replace('入力例での試算\n', '').replace('\n', '・');
    paper.querySelector('[data-paper-next]').textContent = nextStep();
    paper.querySelector('[data-paper-caution]').textContent = caution.textContent ||
      '最低契約期間と別料金の有無を確認しましょう。';
    document.body.classList.add('printing-quote');
    try {
      window.print();
    } catch {
      resetSheet();
      notice.textContent = '印刷に対応したブラウザで開いてください。';
    }
  }

  window.addEventListener('afterprint', resetSheet);
  root.querySelector('[data-print]').addEventListener('click', showSheet);
  selectorHost.addEventListener('change', nextStep);
  nextStep();
  root.hidden = false;
  update();
})();
