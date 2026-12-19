(() => {
  const $ = id => document.getElementById(id);
  const rent = $('rent'), shoe = $('shoe'), error = $('shoe-error');
  const guidance = $('guidance');
  const review = $('review'), entry = $('entry'), summary = $('summary');
  function sync() {
    const needed = rent.checked;
    $('size-row').hidden = !needed;
    guidance.hidden = !needed;
    shoe.disabled = !needed;
    shoe.required = needed;
    error.textContent = '';
    shoe.removeAttribute('aria-invalid');
  }
  [rent, $('own'), shoe].forEach(el => el.addEventListener('change',sync));
  review.addEventListener('click', () => {
    if (rent.checked && !shoe.value) {
      error.textContent = '貸し靴のサイズを選んでください。';
      shoe.setAttribute('aria-invalid','true');
      shoe.focus();
      return;
    }
    $('choice').textContent = rent.checked ? '貸し靴を使う' : '自分の靴を使う';
    $('selection').hidden = !rent.checked;
    $('size').textContent = rent.checked ? shoe.value : '';
    guidance.hidden = true;
    entry.hidden = true;
    summary.hidden = false;
    $('check-heading').focus();
  });
  $('edit').addEventListener('click', () => {
    summary.hidden = true;
    entry.hidden = false;
    sync();
    (rent.checked ? rent : $('own')).focus();
  });
  sync();
  review.hidden = false;
})();
