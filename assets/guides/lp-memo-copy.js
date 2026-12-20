(() => {
  'use strict';
  // ボタンを押した欄の例文だけをコピーする。金額やフォームの値は扱わない。
  for (const group of document.querySelectorAll('[data-copy-note]')) {
    const source = group.closest("section")?.querySelector(".article-memo, .article-email");
    const button = group.querySelector('button');
    const status = group.querySelector('[role="status"]');
    const fallback = group.querySelector('textarea');
    if (!source || !button || !status || !fallback) continue;
    button.addEventListener('click', async () => {
      const value = source.innerText.trim();
      fallback.hidden = true;
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(value);
        status.textContent = 'コピーしました。';
        if (group.closest('#memo')) document.dispatchEvent(new Event('redaifu:lp-memo-copied'));
      } catch {
        status.textContent = '下の文を選択してコピーしてください。';
        fallback.value = value;
        fallback.hidden = false;
        fallback.focus();
        fallback.select();
      }
    });
    group.hidden = false;
  }
})();
