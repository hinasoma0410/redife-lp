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
  const format = new Intl.NumberFormat('ja-JP');
  const yen = n => format.format(n) + '円';

  function calculate(group) {
    let missing = 0, invalid = false, initial = 0, annual = 0;
    for (const field of group.querySelectorAll('input')) {
      const value = field.value.normalize('NFKC').trim();
      const bad = value !== '' && !/^(?:[0-9]{1,9}|[0-9]{1,3}(?:,[0-9]{3}){1,2})$/.test(value);
      field.setAttribute('aria-invalid', String(bad));
      document.getElementById(field.getAttribute('aria-describedby')).hidden = !bad;
      if (bad) invalid = true;
      else if (!value) missing++;
      else {
        const n = Number(value.replace(/,/g, ''));
        if (field.dataset.period === 'once') initial += n;
        else annual += n * (field.dataset.period === 'month' ? 12 : 1);
      }
    }
    const message = invalid ? '入力額を確認してください' : missing ? '未入力 ' + missing + '項目' : '';
    const values = [initial + annual, initial + annual * 3];
    group.querySelectorAll('output').forEach((o, i) => {
      o.textContent = message ? '—' : yen(values[i]);
    });
    group.querySelector('[data-state]').textContent = message;
    return message ? null : values;
  }

  function update() {
    const [a, b] = groups.map(calculate);
    sample.disabled = fields.some(field => field.value.trim() !== '');
    totals.hidden = !a || !b;
    if (!a || !b) {
      totals.querySelectorAll('td').forEach(td => { td.textContent = ''; });
      result.textContent = '2社分の入力がそろうと差額を表示します。';
      return;
    }
    const messages = [0, 1].map(i => {
      const term = i ? '3年間' : '1年間';
      for (const [name, amount] of [['a', a[i]], ['b', b[i]]]) {
        totals.querySelector('[data-total="' + name + (i ? 3 : 1) + '"]').textContent = yen(amount);
      }
      if (a[i] === b[i]) return term + 'では同額です。';
      return term + 'では' + (a[i] < b[i] ? 'A社' : 'B社') + 'が' + yen(Math.abs(a[i] - b[i])) + '安くなります。';
    });
    result.textContent = (note.hidden ? '' : '入力例での試算\n') + messages.join('\n');
  }
  root.addEventListener('input', () => {
    if (fields.every(f => !f.value.trim())) note.hidden = true;
    update();
  });
  sample.addEventListener('click', () => {
    if (fields.some(f => f.value.trim())) return;
    const amounts = [240000, 0, 0, 12000, 60000, 0, 11000, 0];
    fields.forEach((f, i) => { f.value = format.format(amounts[i]); });
    note.hidden = false;
    update();
    result.setAttribute('tabindex', '-1');
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'center'});
  });
  root.querySelector('[data-clear]').addEventListener('click', () => {
    fields.forEach(f => { f.value = ''; });
    note.hidden = true;
    update();
    fields[0].focus();
  });
  root.hidden = false;
  update();
})();
