(() => {
  const button = document.getElementById('wc-copy');
  const example = document.getElementById('wc-example');
  const status = document.getElementById('wc-status');
  if (!button || !example || !status || !navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText([...example.children].map(p => p.textContent).join('\n'));
      status.textContent = 'コピーしました。';
    } catch {
      status.textContent = '文例を選択してコピーしてください。';
    }
  });
})();
