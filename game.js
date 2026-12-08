(() => {
  // --- Данные ---
  const SKINS = [
    { id: 'default', name: 'Классика', price: 0, cls: 'skin-default', text: 'НЕ НАЖИМАТЬ' },
    { id: 'toxic', name: 'Токсик', price: 67, cls: 'skin-toxic', text: 'ХВАТИТ!' },
    { id: 'gold', name: 'Богач', price: 150, cls: 'skin-gold', text: 'КУПИ ЛУЧШЕ' },
    { id: 'emo', name: 'Грустный', price: 300, cls: 'skin-emo', text: 'МНЕ БОЛЬНО' },
    { id: 'cursed', name: 'Проклятый', price: 500, cls: 'skin-cursed', text: 'ПОЖАЛЕЙ' },
  ];

  const UPGRADES = [
    { id: 'freeze', name: 'Антистресс', desc: 'Кнопка перестает убегать', basePrice: 100, max: 1 },
    { id: 'multiplier', name: 'X2 Монеты', desc: 'Дает в 2 раза больше монет', basePrice: 250, max: 1 },
  ];

  const ACHIEVEMENTS = [
    { id: 'tap1', name: 'Непослушный', desc: 'Нажми 1 раз', icon: '👆', type: 'taps', target: 1 },
    { id: 'tap67', name: 'Настойчивый', desc: 'Нажми 67 раз', icon: '🔥', type: 'taps', target: 67 },
    { id: 'tap500', name: 'Токсичный', desc: 'Нажми 500 раз', icon: '☢️', type: 'taps', target: 500 },
    { id: 'run10', name: 'Убегатор', desc: 'Заставь кнопку убежать 10 раз', icon: '🏃', type: 'runs', target: 10 },
    { id: 'skin2', name: 'Модник', desc: 'Купи 2 скина', icon: '🎨', type: 'skins', target: 2 },
  ];

  // --- Состояние ---
  const DEFAULT_STATE = {
    taps: 0, coins: 0, runs: 0, ownedSkins: ['default'], equippedSkin: 'default',
    upgrades: { freeze: 0, multiplier: 0 }, unlockedAch: []
  };
  let state = load();

  function load() {
    try { return { ...DEFAULT_STATE, ...JSON.parse(localStorage.getItem('dontPressGame')) }; } catch (e) { return { ...DEFAULT_STATE }; }
  }
  function save() { localStorage.setItem('dontPressGame', JSON.stringify(state)); }

  // --- DOM ---
  const els = {
    coins: document.getElementById('coins'), taps: document.getElementById('taps'),
    stage: document.getElementById('stage'), mainBtn: document.getElementById('mainBtn'),
    messageBox: document.getElementById('messageBox'), floatLayer: document.getElementById('floatLayer'),
    shopGrid: document.getElementById('shopGrid'), upgradeGrid: document.getElementById('upgradeGrid'),
    achGrid: document.getElementById('achGrid'), toast: document.getElementById('toast'),
  };

  // --- Вспомогательные функции ---
  function toast(msg) {
    els.toast.textContent = msg; els.toast.classList.add('show');
    setTimeout(() => els.toast.classList.remove('show'), 2000);
  }
  function floatText(txt, x, y) {
    const rect = els.stage.getBoundingClientRect();
    const el = document.createElement('div'); el.className = 'float-txt'; el.textContent = txt;
    el.style.left = (x - rect.left) + 'px'; el.style.top = (y - rect.top) + 'px';
    els.floatLayer.appendChild(el); setTimeout(() => el.remove(), 800);
  }

  // --- Логика кнопки ---
  const messages = [
    "Пожалуйста, не нажимай меня...", "Ты серьезно?", "Эй, это было больно!", "Я же просила!",
    "Ты что, издеваешься?", "Хватит! У меня есть чувства!", "Если нажмешь еще раз, я обижусь...",
    "Ну всё, ты напросился. Я убегаю!", "Догоняй, если сможешь!", "Ты невыносим!",
    "Ладно, забирай свои монеты, только отстань!", "Может, хватит уже?", "Я вызываю полицию мемов!"
  ];

  els.mainBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    
    state.taps++;
    const reward = state.upgrades.multiplier > 0 ? 2 : 1;
    state.coins += reward;
    floatText(`+${reward} 🪙`, e.clientX, e.clientY);

    // Смена текста
    const msgIndex = Math.min(Math.floor(state.taps / 10), messages.length - 1);
    els.messageBox.textContent = messages[msgIndex];

    // Убегание (если нет апгрейда Антистресс)
    if (state.upgrades.freeze === 0 && state.taps > 5) {
      state.runs++;
      els.mainBtn.classList.add('running');
      const maxX = els.stage.clientWidth - els.mainBtn.offsetWidth - 20;
      const maxY = els.stage.clientHeight - els.mainBtn.offsetHeight - 20;
      
      els.mainBtn.style.left = Math.max(10, Math.random() * maxX) + 'px';
      els.mainBtn.style.top = Math.max(10, Math.random() * maxY) + 'px';

      // Иногда кнопка уменьшается
      if (Math.random() < 0.3) {
        const scale = Math.max(0.5, 1 - (state.taps / 500));
        els.mainBtn.style.transform = `scale(${scale})`;
      }
    }

    checkAchievements(); renderHud(); save();
  });

  // --- Рендер ---
  function renderHud() {
    els.coins.textContent = state.coins;
    els.taps.textContent = state.taps;
    
    const skin = SKINS.find(s => s.id === state.equippedSkin) || SKINS[0];
    els.mainBtn.className = 'main-btn ' + skin.cls + (state.upgrades.freeze > 0 ? ' upgrade-active' : '') + (state.taps > 5 && state.upgrades.freeze === 0 ? ' running' : '');
    els.mainBtn.textContent = skin.text;
    
    if (state.upgrades.freeze > 0) {
      els.mainBtn.style.left = ''; els.mainBtn.style.top = ''; els.mainBtn.style.transform = '';
      els.mainBtn.style.position = 'relative';
      els.stage.classList.add('upgrade-active');
    } else {
      els.mainBtn.style.position = 'absolute';
      els.stage.classList.remove('upgrade-active');
    }
  }

  function renderShop() {
    els.shopGrid.innerHTML = '';
    SKINS.forEach(s => {
      const owned = state.ownedSkins.includes(s.id);
      const eq = state.equippedSkin === s.id;
      const card = document.createElement('div'); card.className = 'card';
      card.innerHTML = `<div class="preview ${s.cls}">${s.text.substring(0, 3)}</div><div class="name">${s.name}</div>
        <button class="${eq ? 'equipped' : owned ? 'owned' : ''}">${eq ? 'Надет' : owned ? 'Надеть' : `${s.price} 🪙`}</button>`;
      card.querySelector('button').onclick = () => {
        if (eq) return;
        if (owned) { state.equippedSkin = s.id; }
        else if (state.coins >= s.price) { state.coins -= s.price; state.ownedSkins.push(s.id); state.equippedSkin = s.id; }
        else { toast('Мало монет!'); return; }
        renderHud(); renderShop(); save();
      };
      els.shopGrid.appendChild(card);
    });

    els.upgradeGrid.innerHTML = '';
    UPGRADES.forEach(u => {
      const lvl = state.upgrades[u.id];
      const maxed = lvl >= u.max;
      const card = document.createElement('div'); card.className = 'card';
      card.innerHTML = `<div class="name">${u.name}</div>
        <div class="desc">${u.desc}</div>
        <button ${maxed ? 'disabled' : ''}>${maxed ? 'КУПЛЕНО' : `${u.basePrice} 🪙`}</button>`;
      card.querySelector('button').onclick = () => {
        if (maxed) return;
        if (state.coins >= u.basePrice) { state.coins -= u.basePrice; state.upgrades[u.id]++; renderHud(); renderShop(); save(); }
        else toast('Мало монет!');
      };
      els.upgradeGrid.appendChild(card);
    });
  }

  function checkAchievements() {
    const metrics = { taps: state.taps, runs: state.runs, skins: state.ownedSkins.length };
    ACHIEVEMENTS.forEach(a => {
      if (!state.unlockedAch.includes(a.id) && metrics[a.type] >= a.target) {
        state.unlockedAch.push(a.id); toast(`🏅 Ачивка: ${a.name}`);
      }
    });
    els.achGrid.innerHTML = '';
    ACHIEVEMENTS.forEach(a => {
      const done = state.unlockedAch.includes(a.id);
      const card = document.createElement('div'); card.className = 'card ach-card' + (done ? ' done' : '');
      card.innerHTML = `<div class="icon">${done ? a.icon : '🔒'}</div>
        <div><div class="name">${a.name}</div><div class="desc">${a.desc}</div></div>`;
      els.achGrid.appendChild(card);
    });
  }

  // --- Табы ---
  document.querySelectorAll('.tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    };
  });

  renderHud(); renderShop(); checkAchievements();
})();
