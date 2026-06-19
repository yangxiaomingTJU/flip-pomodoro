// ===== 翻钟逻辑 =====
(function () {
  let is24h = true;
  let prevDigits = ['', '', '', ''];

  const units = {
    hoursTens: document.getElementById('hoursTens'),
    hoursOnes: document.getElementById('hoursOnes'),
    minsTens: document.getElementById('minsTens'),
    minsOnes: document.getElementById('minsOnes'),
  };
  const colon = document.getElementById('colon');
  const timeFormatBtn = document.getElementById('timeFormat');
  const ampmEl = document.getElementById('ampm');

  // 点击切换 12/24 小时制
  timeFormatBtn.addEventListener('click', () => {
    is24h = !is24h;
    timeFormatBtn.textContent = is24h ? '24H' : '12H';
    prevDigits = ['', '', '', ''];
    updateClock();
  });

  // 触发单个数字位的翻牌动画
  function flipUnit(unitEl, newVal) {
    const card = unitEl.querySelector('.flip-card');
    const top = card.querySelector('.top span');
    const bottom = card.querySelector('.bottom span');
    const topFlip = card.querySelector('.top-flip');
    const bottomFlip = card.querySelector('.bottom-flip');

    const currentVal = top.textContent;
    if (currentVal === newVal) return;

    // 设置翻牌内容
    topFlip.querySelector('span').textContent = currentVal;
    bottomFlip.querySelector('span').textContent = newVal;

    // 移除旧动画 class
    topFlip.classList.remove('flip');
    bottomFlip.classList.remove('flip');

    // 强制重排以重启动画
    void topFlip.offsetWidth;

    // 添加动画
    topFlip.classList.add('flip');
    bottomFlip.classList.add('flip');

    // 动画结束后更新静态层
    setTimeout(() => {
      top.textContent = newVal;
      bottom.textContent = newVal;
      topFlip.classList.remove('flip');
      bottomFlip.classList.remove('flip');
    }, 600);
  }

  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    let mins = now.getMinutes();
    let ampm = '';

    if (!is24h) {
      ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      if (hours === 0) hours = 12;
    }

    ampmEl.textContent = ampm;

    const h = String(hours).padStart(2, '0');
    const m = String(mins).padStart(2, '0');
    const digits = [h[0], h[1], m[0], m[1]];
    const unitKeys = ['hoursTens', 'hoursOnes', 'minsTens', 'minsOnes'];

    for (let i = 0; i < 4; i++) {
      if (digits[i] !== prevDigits[i]) {
        flipUnit(units[unitKeys[i]], digits[i]);
      }
    }

    prevDigits = digits;
  }

  // 冒号闪烁
  function blinkColon() {
    colon.classList.toggle('blink');
  }

  // 初始化显示
  function initClock() {
    const now = new Date();
    let hours = now.getHours();
    if (!is24h) {
      hours = hours % 12 || 12;
    }
    const h = String(hours).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const digits = [h[0], h[1], m[0], m[1]];
    const unitKeys = ['hoursTens', 'hoursOnes', 'minsTens', 'minsOnes'];

    for (let i = 0; i < 4; i++) {
      const card = units[unitKeys[i]].querySelector('.flip-card');
      card.querySelector('.top span').textContent = digits[i];
      card.querySelector('.bottom span').textContent = digits[i];
      card.querySelector('.top-flip span').textContent = digits[i];
      card.querySelector('.bottom-flip span').textContent = digits[i];
    }
    prevDigits = digits;
  }

  initClock();
  updateClock();
  setInterval(updateClock, 1000);
  setInterval(blinkColon, 1000);

  // 暴露给外部
  window.flipClock = { updateClock, initClock };
})();
