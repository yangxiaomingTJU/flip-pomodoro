// ===== Tab 切换 + 窗口控制 =====
(function () {
  const tabs = document.querySelectorAll('.tab');
  const flipClockMode = document.getElementById('flipClockMode');
  const pomodoroMode = document.getElementById('pomodoroMode');
  const closeBtn = document.getElementById('closeBtn');

  // Tab 切换
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const mode = tab.dataset.mode;
      if (mode === 'clock') {
        flipClockMode.classList.remove('hidden');
        pomodoroMode.classList.add('hidden');
        // 刷新时钟
        window.flipClock?.initClock?.();
      } else {
        flipClockMode.classList.add('hidden');
        pomodoroMode.classList.remove('hidden');
        window.pomodoro?.updateDisplay?.();
      }
    });
  });

  // 关闭按钮 → 隐藏到托盘
  closeBtn.addEventListener('click', () => {
    window.electronAPI?.hideWindow?.();
  });
})();
