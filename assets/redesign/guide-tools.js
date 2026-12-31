(() => {
  'use strict';
  const when = document.querySelector('#opening-date');
  if (when) {
    const output = document.getElementById('calendar-status');
    const cells = [...document.querySelectorAll('#schedule tbody th[scope=row]')];
    const steps = [49, 42, 35, 21, 7, 0];
    if (cells.length === steps.length) {
      const labels = cells.map(cell => cell.textContent);
      const weekdays = '日月火水木金土';
      const format = day => day.getUTCFullYear() + '年' + (day.getUTCMonth()+1) + '月' +
        day.getUTCDate() + '日（' + weekdays[day.getUTCDay()] + '）';
      let rollover;
      function render() {
        window.clearTimeout(rollover);
        const stamp = when.valueAsNumber;
        const valid = when.validity.valid && Number.isFinite(stamp);
        const times = steps.map(offset => new Date(stamp - offset * 86400000));
        cells.forEach((cell, i) => {
          cell.textContent = labels[i];
          if (!valid) return;
          const d = document.createElement('time');
          d.dateTime = times[i].toISOString().slice(0,10);
          d.textContent = format(times[i]);
          cell.append(d);
        });
        if (!valid) {
          output.textContent = when.value || when.validity.badInput ?
            '日付を西暦4桁の年月日でご確認ください。' : '公開希望日を選ぶと表に日付が入ります。';
          return;
        }
        const today = new Date();
        // Refresh even when the page stays in the foreground past local midnight.
        const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        rollover = window.setTimeout(render, midnight.getTime() - today.getTime() + 50);
        const start = Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
        output.textContent = '準備開始の目安は、' + format(times[0]) + 'です。' +
          (times[0].getTime() < start ? '\n開始の目安を過ぎています。公開範囲と日程を制作会社にご相談ください。' :
           [0,6].includes(times[0].getUTCDay()) ? '\n土日にあたるため、営業日をご確認ください。' : '');
      }
      when.addEventListener('input',render);
      when.addEventListener('change',render);
      document.getElementById('clear-date').addEventListener('click',() => {
        when.value = '';
        render();
        when.focus();
      });
      window.addEventListener('pageshow',render);
      document.addEventListener('visibilitychange',() => { if (!document.hidden) render(); });
      window.addEventListener('focus',render);
      when.closest('.guide-tool').hidden = false;
      render();
    }
  }

  const count = document.getElementById('move-count');
  if (count) {
    const money = value => value.toLocaleString('ja-JP')+'円';
    const display = document.getElementById('cost-result');
    const breakdown = document.getElementById('cost-detail');
    function compare() {
      const n = Number(count.value);
      const extra = Math.max(0, n - 10);
      const a = 660000 + extra * 5500;
      const b = 726000;
      display.textContent = n + '件なら、' + (a === b ? '同額です。' :
        (a < b ? 'A' : 'B') + '案が' + money(Math.abs(a-b)) + '安くなります。');
      breakdown.textContent = 'A案・' + money(a) + '（追加' + extra + '件）\nB案・' + money(b);
    }
    count.addEventListener('change',compare);
    window.addEventListener('pageshow',compare);
    compare();
    count.closest('.guide-tool').hidden = false;
  }
})();
