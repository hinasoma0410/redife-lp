(() => {
  'use strict';
  const root = document.querySelector('[data-quote-compare]');
  if (!root) return;
  const formatter = new Intl.NumberFormat('ja-JP');
  function yen(x) { return formatter.format(x) + '円'; }
  const sets = Array.from(root.querySelectorAll('fieldset'));
  const comparison = root.querySelector('[data-result]');
  function total(set) {
    const sum = set.querySelector('output');
    let missing = 0, invalid = false, amount = 0;
    for (const field of set.querySelectorAll('input')) {
      const text = field.value.normalize('NFKC').trim();
      const valid = /^(?:[0-9]{1,9}|[0-9]{1,3}(?:,[0-9]{3}){1,2})$/.test(text);
      field.setAttribute('aria-invalid', String(Boolean(text && !valid)));
      if (!text) missing += 1;
      else if (!valid) invalid = true;
      else amount += Number(text.replace(/,/g,'')) * Number(field.dataset.factor);
    }
    sum.textContent = invalid ? '9桁以内の整数で入力' : missing ? 'あと' + missing + '項目' : yen(amount);
    return invalid || missing ? null : amount;
  }
  function update() {
    const [a, b] = sets.map(total);
    comparison.textContent = a === null || b === null
      ? '2社分を入力すると、ここに差額が出ます。'
      : a === b ? '初年度の合計は同額です。' : (a < b ? 'A社' : 'B社') + 'のほうが初年度は' + yen(Math.abs(a - b)) + '低くなります。';
  }
  root.addEventListener('input', update);
  root.querySelector('button').addEventListener('click', () => {
    for (const field of root.querySelectorAll('input')) field.value = '';
    update();
    root.querySelector('input').focus();
  });
  root.hidden = false;
  update();
})();
