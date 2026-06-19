// ===== 番茄钟逻辑 =====
(function () {
  const WORK_DURATION = 25 * 60;   // 25 分钟
  const SHORT_BREAK = 5 * 60;      // 5 分钟
  const LONG_BREAK = 15 * 60;      // 15 分钟
  const LONG_BREAK_INTERVAL = 4;   // 每 4 个番茄后长休息

  let timeLeft = WORK_DURATION;
  let isRunning = false;
  let isWorkPhase = true;
  let completedPomodoros = 0;
  let intervalId = null;

  const timeDisplay = document.getElementById('pomodoroTime');
  const labelDisplay = document.getElementById('pomodoroLabel');
  const startBtn = document.getElementById('pomoStart');
  const resetBtn = document.getElementById('pomoReset');
  const countDisplay = document.getElementById('pomoCount');

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateDisplay() {
    timeDisplay.textContent = formatTime(timeLeft);
    labelDisplay.textContent = isWorkPhase ? '专注时间' : '休息时间';
    countDisplay.textContent = `🍅 × ${completedPomodoros}`;
    startBtn.textContent = isRunning ? '暂停' : '开始';
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.8);

      // 第二声
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.value = 1100;
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0.3, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc2.start(ctx.currentTime);
        osc2.stop(ctx.currentTime + 0.6);
      }, 300);
    } catch (e) {
      // 忽略音频错误
    }
  }

  function onPhaseEnd() {
    isRunning = false;
    clearInterval(intervalId);
    intervalId = null;

    playBeep();

    if (isWorkPhase) {
      completedPomodoros++;
      // 通知
      window.electronAPI?.showNotification('番茄钟', '专注结束！休息一下吧 🍅');

      // 切换到休息
      isWorkPhase = false;
      if (completedPomodoros % LONG_BREAK_INTERVAL === 0) {
        timeLeft = LONG_BREAK;
      } else {
        timeLeft = SHORT_BREAK;
      }
    } else {
      // 通知
      window.electronAPI?.showNotification('番茄钟', '休息结束！开始新的专注 🎯');

      // 切换回工作
      isWorkPhase = true;
      timeLeft = WORK_DURATION;
    }

    updateDisplay();
  }

  function tick() {
    if (timeLeft <= 0) {
      onPhaseEnd();
      return;
    }
    timeLeft--;
    updateDisplay();
  }

  startBtn.addEventListener('click', () => {
    if (isRunning) {
      // 暂停
      isRunning = false;
      clearInterval(intervalId);
      intervalId = null;
    } else {
      // 开始
      isRunning = true;
      intervalId = setInterval(tick, 1000);
    }
    updateDisplay();
  });

  resetBtn.addEventListener('click', () => {
    isRunning = false;
    clearInterval(intervalId);
    intervalId = null;
    isWorkPhase = true;
    timeLeft = WORK_DURATION;
    updateDisplay();
  });

  // 初始显示
  updateDisplay();

  // 暴露给外部
  window.pomodoro = { updateDisplay };
})();
