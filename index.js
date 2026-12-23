// MC 角色物品栏面板 - SillyTavern 第三方扩展（纯交互原型，暂不接入对话逻辑）

const EXTENSION_KEY = 'st_mc_inventory_panel';
const STORAGE_KEY = 'stmc_inventory_panel_state_v1';
const BASE_URL = new URL('./', import.meta.url).href;

// 内联默认数据，确保 preview.html 直接通过 file:// 打开时也能正常展示与切换
const DEFAULT_DATA = {
  character: {
    name: '艾拉',
    subtitle: '正面立绘 · 交互预览',
    defaultAction: 'idle',
  },
  equipment: [
    {
      slot: 'headwear',
      label: '头饰',
      itemName: '星月发夹',
      rarity: '稀有',
      icon: 'assets/clothes/headwear.svg',
      description: '点缀着浅金色星徽的发夹，固定在左侧发丝间。',
    },
    {
      slot: 'accessory',
      label: '饰品',
      itemName: '青铜挂坠',
      rarity: '精良',
      icon: 'assets/clothes/accessory.svg',
      description: '一枚镶嵌微光玻璃珠的小巧项链挂坠。',
    },
    {
      slot: 'top',
      label: '上衣',
      itemName: '藏青水手衫',
      rarity: '普通',
      icon: 'assets/clothes/top.svg',
      description: '挺括的暗蓝系短款上衣，袖口有白色滚边。',
    },
    {
      slot: 'bottom',
      label: '下装',
      itemName: '格纹百褶裙',
      rarity: '普通',
      icon: 'assets/clothes/bottom.svg',
      description: '深灰与墨蓝交织的百褶裙，行动轻便。',
    },
    {
      slot: 'socks',
      label: '袜子',
      itemName: '中筒针织袜',
      rarity: '普通',
      icon: 'assets/clothes/socks.svg',
      description: '柔软的深炭灰针织中筒袜，袜口带有细条纹。',
    },
    {
      slot: 'shoes',
      label: '鞋子',
      itemName: '棕皮系带鞋',
      rarity: '普通',
      icon: 'assets/clothes/shoes.svg',
      description: '耐穿的复古深棕低跟皮鞋。',
    },
  ],
  actions: [
    { id: 'idle', label: '待机', image: 'assets/poses/idle.svg', note: '放松站姿，默认正面立绘' },
    { id: 'wave', label: '挥手', image: 'assets/poses/wave.svg', note: '抬手打招呼' },
    { id: 'sit', label: '坐下', image: 'assets/poses/sit.svg', note: '坐在小方块木凳上休息' },
    { id: 'happy', label: '开心', image: 'assets/poses/happy.svg', note: '心情愉悦，闪闪发光' },
    { id: 'angry', label: '生气', image: 'assets/poses/angry.svg', note: '抱胸皱眉，有点不高兴' },
    { id: 'shy', label: '害羞', image: 'assets/poses/shy.svg', note: '脸颊泛红，眼神微避' },
  ],
  inventory: [
    {
      id: 'lantern',
      name: '小提灯',
      count: 1,
      rarity: '精良',
      icon: 'assets/items/lantern.svg',
      description: '能发出温暖微光的便携黄铜提灯。',
    },
    {
      id: 'notebook',
      name: '手账本',
      count: 1,
      rarity: '普通',
      icon: 'assets/items/notebook.svg',
      description: '写满便签与草图的深绿色封面小本子。',
    },
    {
      id: 'key',
      name: '宿舍钥匙',
      count: 1,
      rarity: '稀有',
      icon: 'assets/items/key.svg',
      description: '串着小绳结的黄铜钥匙。',
    },
    {
      id: 'potion',
      name: '薄荷糖水',
      count: 2,
      rarity: '精良',
      icon: 'assets/items/potion.svg',
      description: '清凉提神的玻璃瓶饮品，微微发亮。',
    },
    {
      id: 'candy',
      name: '海盐奶糖',
      count: 5,
      rarity: '普通',
      icon: 'assets/items/candy.svg',
      description: '包装纸泛着蓝白光泽的小糖果。',
    },
    {
      id: 'ribbon',
      name: '备用发带',
      count: 1,
      rarity: '普通',
      icon: 'assets/items/ribbon.svg',
      description: '叠得整整齐齐的暗红色丝带。',
    },
    {
      id: 'phone',
      name: '终端手机',
      count: 1,
      rarity: '精良',
      icon: 'assets/items/phone.svg',
      description: '套着像素风保护壳的随身通讯设备。',
    },
    null,
    null,
  ],
};

const DEFAULT_STATE = {
  fabVisible: true,
  fabPos: null, // { left, top }
  activeAction: 'idle',
};

let panelData = DEFAULT_DATA;
let state = { ...DEFAULT_STATE };
let isOpen = false;
let selectedSlotEl = null;

let fabEl = null;
let backdropEl = null;
let panelEl = null;
let tooltipEl = null;
let charImgEl = null;
let actionNameEl = null;
let actionNoteEl = null;

function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return new URL(path, BASE_URL).href;
}

function getStContext() {
  try {
    return globalThis.SillyTavern?.getContext?.() || null;
  } catch {
    return null;
  }
}

function loadState() {
  const ctx = getStContext();
  if (ctx?.extensionSettings?.[EXTENSION_KEY]) {
    state = { ...DEFAULT_STATE, ...ctx.extensionSettings[EXTENSION_KEY] };
    return;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      state = { ...DEFAULT_STATE, ...JSON.parse(raw) };
    }
  } catch {
    state = { ...DEFAULT_STATE };
  }
}

function saveState() {
  const ctx = getStContext();
  if (ctx?.extensionSettings) {
    ctx.extensionSettings[EXTENSION_KEY] = { ...state };
    if (typeof ctx.saveSettingsDebounced === 'function') {
      ctx.saveSettingsDebounced();
    }
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略隐私模式或配额限制
  }
}

async function loadDemoData() {
  if (window.location.protocol === 'file:') {
    return DEFAULT_DATA;
  }
  try {
    const resp = await fetch(resolveAsset('config/demo-data.json'), { cache: 'no-store' });
    if (!resp.ok) return DEFAULT_DATA;
    const json = await resp.json();
    if (json && Array.isArray(json.equipment) && Array.isArray(json.actions) && Array.isArray(json.inventory)) {
      return json;
    }
  } catch {
    // 回退到默认内联数据
  }
  return DEFAULT_DATA;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createFabSvg() {
  return `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="6" y="7" width="20" height="19" rx="2" fill="#8f6338" stroke="#18120c" stroke-width="2"/>
      <rect x="6" y="7" width="20" height="8" rx="2" fill="#b3824c" stroke="#18120c" stroke-width="2"/>
      <rect x="13" y="13" width="6" height="6" rx="1" fill="#e6c36e" stroke="#18120c" stroke-width="1.6"/>
      <rect x="9" y="18" width="14" height="2" fill="#6b4826" opacity="0.7"/>
      <rect x="12" y="4" width="8" height="3" rx="1" fill="#6b4826" stroke="#18120c" stroke-width="1.5"/>
    </svg>
  `;
}

function applyFabPosition() {
  if (!fabEl) return;
  if (!state.fabPos) {
    fabEl.style.left = '';
    fabEl.style.top = '';
    fabEl.style.right = '';
    fabEl.style.bottom = '';
    return;
  }
  const rect = fabEl.getBoundingClientRect();
  const w = rect.width || 52;
  const h = rect.height || 52;
  const left = clamp(state.fabPos.left, 8, Math.max(8, window.innerWidth - w - 8));
  const top = clamp(state.fabPos.top, 8, Math.max(8, window.innerHeight - h - 8));
  fabEl.style.left = `${left}px`;
  fabEl.style.top = `${top}px`;
  fabEl.style.right = 'auto';
  fabEl.style.bottom = 'auto';
  state.fabPos = { left, top };
}

function setFabVisible(visible) {
  state.fabVisible = Boolean(visible);
  if (fabEl) {
    fabEl.classList.toggle('stmc-hidden', !state.fabVisible);
  }
  const toggle = document.getElementById('stmc-setting-fab-visible');
  if (toggle) toggle.checked = state.fabVisible;
  saveState();
}

function resetFabPosition() {
  state.fabPos = null;
  applyFabPosition();
  saveState();
}

function setAction(actionId, { silent = false } = {}) {
  const action = panelData.actions.find((a) => a.id === actionId) || panelData.actions[0];
  if (!action) return;

  state.activeAction = action.id;
  if (charImgEl) {
    const nextSrc = resolveAsset(action.image);
    charImgEl.alt = `${panelData.character?.name || '角色'} - ${action.label}`;
    if (charImgEl.getAttribute('src') !== nextSrc) {
      charImgEl.classList.add('stmc-pose-swap');
      const applySwap = () => {
        charImgEl.setAttribute('src', nextSrc);
        requestAnimationFrame(() => charImgEl.classList.remove('stmc-pose-swap'));
      };
      if (silent) {
        applySwap();
      } else {
        setTimeout(applySwap, 65);
      }
    }
  }

  if (actionNameEl) actionNameEl.textContent = action.label;
  if (actionNoteEl) actionNoteEl.textContent = action.note || '';

  if (panelEl) {
    panelEl.querySelectorAll('.stmc-action-btn').forEach((btn) => {
      const active = btn.dataset.actionId === action.id;
      btn.classList.toggle('stmc-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  saveState();
}

function openPanel() {
  isOpen = true;
  panelEl?.classList.add('stmc-open');
  backdropEl?.classList.add('stmc-open');
  fabEl?.classList.add('stmc-active');
  fabEl?.setAttribute('aria-expanded', 'true');
  hideTooltip(true);
}

function closePanel() {
  isOpen = false;
  panelEl?.classList.remove('stmc-open');
  backdropEl?.classList.remove('stmc-open');
  fabEl?.classList.remove('stmc-active');
  fabEl?.setAttribute('aria-expanded', 'false');
  hideTooltip(true);
}

function togglePanel() {
  if (isOpen) closePanel();
  else openPanel();
}

function positionTooltip(x, y) {
  if (!tooltipEl) return;
  const pad = 12;
  const rect = tooltipEl.getBoundingClientRect();
  let left = x + 14;
  let top = y - 10;
  if (left + rect.width + pad > window.innerWidth) {
    left = Math.max(pad, x - rect.width - 14);
  }
  if (top + rect.height + pad > window.innerHeight) {
    top = Math.max(pad, window.innerHeight - rect.height - pad);
  }
  tooltipEl.style.left = `${left}px`;
  tooltipEl.style.top = `${top}px`;
}

function showTooltip(info, x, y, slotEl) {
  if (!tooltipEl || !info) return;
  const rarity = info.rarity || '普通';
  tooltipEl.innerHTML = `
    <div class="stmc-tt-head">
      <span class="stmc-tt-name">${escapeHtml(info.title)}</span>
      <span class="stmc-tt-rarity" data-rarity="${escapeHtml(rarity)}">${escapeHtml(rarity)}</span>
    </div>
    ${info.subtitle ? `<div class="stmc-tt-sub">${escapeHtml(info.subtitle)}</div>` : ''}
    <div class="stmc-tt-desc">${escapeHtml(info.description || '')}</div>
  `;
  tooltipEl.classList.add('stmc-visible');
  positionTooltip(x, y);

  if (selectedSlotEl && selectedSlotEl !== slotEl) {
    selectedSlotEl.classList.remove('stmc-selected');
  }
  if (slotEl) {
    selectedSlotEl = slotEl;
    selectedSlotEl.classList.add('stmc-selected');
  }
}

function hideTooltip(clearSelection = false) {
  tooltipEl?.classList.remove('stmc-visible');
  if (clearSelection && selectedSlotEl) {
    selectedSlotEl.classList.remove('stmc-selected');
    selectedSlotEl = null;
  }
}

function bindSlotTooltip(el, info) {
  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      showTooltip(info, e.clientX, e.clientY, el);
    }
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && tooltipEl?.classList.contains('stmc-visible')) {
      positionTooltip(e.clientX, e.clientY);
    }
  });
  el.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') {
      hideTooltip(true);
    }
  });
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    const alreadyOpen = selectedSlotEl === el && tooltipEl?.classList.contains('stmc-visible');
    if (alreadyOpen) {
      hideTooltip(true);
    } else {
      const rect = el.getBoundingClientRect();
      showTooltip(info, rect.right, rect.top + rect.height / 2, el);
    }
  });
}

function enableFabDrag() {
  if (!fabEl) return;
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let originLeft = 0;
  let originTop = 0;

  fabEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    moved = false;
    const rect = fabEl.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    originLeft = rect.left;
    originTop = rect.top;
    fabEl.setPointerCapture(e.pointerId);
  });

  fabEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.hypot(dx, dy) > 5) {
      moved = true;
      fabEl.classList.add('stmc-dragging');
    }
    if (!moved) return;
    const rect = fabEl.getBoundingClientRect();
    const left = clamp(originLeft + dx, 8, Math.max(8, window.innerWidth - rect.width - 8));
    const top = clamp(originTop + dy, 8, Math.max(8, window.innerHeight - rect.height - 8));
    fabEl.style.left = `${left}px`;
    fabEl.style.top = `${top}px`;
    fabEl.style.right = 'auto';
    fabEl.style.bottom = 'auto';
    state.fabPos = { left, top };
  });

  const finishDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    fabEl.classList.remove('stmc-dragging');
    try {
      fabEl.releasePointerCapture(e.pointerId);
    } catch {
      // 忽略
    }
    if (moved) {
      saveState();
    } else {
      togglePanel();
    }
  };

  fabEl.addEventListener('pointerup', finishDrag);
  fabEl.addEventListener('pointercancel', finishDrag);
}

function enablePanelDrag(headerEl) {
  if (!panelEl || !headerEl) return;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originLeft = 0;
  let originTop = 0;

  headerEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (window.innerWidth <= 680) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = panelEl.getBoundingClientRect();
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    originLeft = rect.left;
    originTop = rect.top;
    panelEl.classList.add('stmc-custom-pos');
    panelEl.style.left = `${originLeft}px`;
    panelEl.style.top = `${originTop}px`;
    headerEl.setPointerCapture(e.pointerId);
  });

  headerEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rect = panelEl.getBoundingClientRect();
    const left = clamp(originLeft + (e.clientX - startX), 8, Math.max(8, window.innerWidth - rect.width - 8));
    const top = clamp(originTop + (e.clientY - startY), 8, Math.max(8, window.innerHeight - rect.height - 8));
    panelEl.style.left = `${left}px`;
    panelEl.style.top = `${top}px`;
  });

  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    try {
      headerEl.releasePointerCapture(e.pointerId);
    } catch {
      // 忽略
    }
  };

  headerEl.addEventListener('pointerup', end);
  headerEl.addEventListener('pointercancel', end);
}

function buildUI() {
  document.getElementById('stmc-fab')?.remove();
  document.getElementById('stmc-backdrop')?.remove();
  document.getElementById('stmc-panel')?.remove();
  document.getElementById('stmc-tooltip')?.remove();

  // 悬浮窗按钮
  fabEl = document.createElement('button');
  fabEl.id = 'stmc-fab';
  fabEl.type = 'button';
  fabEl.title = '打开 / 收起角色物品栏面板（可拖动）';
  fabEl.setAttribute('aria-label', '打开或收起角色物品栏面板');
  fabEl.setAttribute('aria-expanded', 'false');
  fabEl.innerHTML = createFabSvg();
  if (!state.fabVisible) fabEl.classList.add('stmc-hidden');
  document.body.appendChild(fabEl);
  applyFabPosition();
  enableFabDrag();

  // 背景遮罩
  backdropEl = document.createElement('div');
  backdropEl.id = 'stmc-backdrop';
  backdropEl.addEventListener('click', closePanel);
  document.body.appendChild(backdropEl);

  // 主面板
  panelEl = document.createElement('section');
  panelEl.id = 'stmc-panel';
  panelEl.setAttribute('role', 'dialog');
  panelEl.setAttribute('aria-label', '角色物品栏面板');

  const charName = panelData.character?.name || '角色';
  const populatedCount = panelData.inventory.filter(Boolean).length;
  const totalSlots = panelData.inventory.length;

  panelEl.innerHTML = `
    <header class="stmc-header">
      <div class="stmc-title-group">
        <span class="stmc-title-badge" aria-hidden="true">${createFabSvg()}</span>
        <h2 class="stmc-title">${escapeHtml(charName)} · 角色面板</h2>
        <span class="stmc-pill">交互原型</span>
      </div>
      <div class="stmc-header-actions">
        <button type="button" class="stmc-icon-btn stmc-reset-btn" title="重置默认动作" aria-label="重置默认动作">↺</button>
        <button type="button" class="stmc-icon-btn stmc-close-btn" title="关闭面板 (Esc)" aria-label="关闭面板">×</button>
      </div>
    </header>
    <div class="stmc-body">
      <div class="stmc-upper">
        <div class="stmc-equip-col">
          <div class="stmc-section-label"><span>衣物栏</span><span>${panelData.equipment.length}</span></div>
          <div class="stmc-equip-list"></div>
        </div>
        <div class="stmc-stage-col">
          <div class="stmc-section-label"><span>正面形象</span><span>${escapeHtml(panelData.character?.subtitle || '示例立绘')}</span></div>
          <div class="stmc-stage">
            <img class="stmc-character-img" alt="${escapeHtml(charName)}" />
            <div class="stmc-stage-caption">
              <span>当前动作：<strong class="stmc-action-name"></strong></span>
              <span class="stmc-stage-note"></span>
            </div>
          </div>
        </div>
        <div class="stmc-actions-col">
          <div class="stmc-section-label"><span>动作切换</span><span>${panelData.actions.length}</span></div>
          <div class="stmc-action-list"></div>
        </div>
      </div>
      <div class="stmc-inventory-wrap">
        <div class="stmc-section-label">
          <span>随身物品栏</span>
          <span>${populatedCount} / ${totalSlots}</span>
        </div>
        <div class="stmc-inventory-grid"></div>
      </div>
    </div>
  `;

  document.body.appendChild(panelEl);

  const headerEl = panelEl.querySelector('.stmc-header');
  enablePanelDrag(headerEl);

  panelEl.querySelector('.stmc-close-btn').addEventListener('click', closePanel);
  panelEl.querySelector('.stmc-reset-btn').addEventListener('click', () => {
    setAction(panelData.character?.defaultAction || panelData.actions[0]?.id);
  });
  panelEl.addEventListener('click', () => hideTooltip(true));

  // 左侧 6 格衣物栏
  const equipListEl = panelEl.querySelector('.stmc-equip-list');
  panelData.equipment.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stmc-slot stmc-equip-slot';
    btn.dataset.slot = item.slot;
    btn.innerHTML = `
      <span class="stmc-equip-icon-wrap">
        <img src="${escapeHtml(resolveAsset(item.icon))}" alt="${escapeHtml(item.label)} - ${escapeHtml(item.itemName)}" />
      </span>
      <span class="stmc-equip-meta">
        <span class="stmc-equip-slot-name">${escapeHtml(item.label)}</span>
        <span class="stmc-equip-item-name">${escapeHtml(item.itemName || '未穿戴')}</span>
      </span>
    `;
    bindSlotTooltip(btn, {
      title: item.itemName || '空槽位',
      subtitle: `槽位：${item.label}`,
      rarity: item.rarity || '普通',
      description: item.description || '点击查看衣物详情（当前为占位数据）。',
    });
    equipListEl.appendChild(btn);
  });

  // 中央人物图引用
  charImgEl = panelEl.querySelector('.stmc-character-img');
  actionNameEl = panelEl.querySelector('.stmc-action-name');
  actionNoteEl = panelEl.querySelector('.stmc-stage-note');

  // 右侧动作按钮
  const actionListEl = panelEl.querySelector('.stmc-action-list');
  panelData.actions.forEach((action) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stmc-action-btn';
    btn.dataset.actionId = action.id;
    btn.innerHTML = `<span>${escapeHtml(action.label)}</span><span class="stmc-action-dot" aria-hidden="true"></span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setAction(action.id);
    });
    actionListEl.appendChild(btn);
  });

  // 底部物品栏
  const invGridEl = panelEl.querySelector('.stmc-inventory-grid');
  panelData.inventory.forEach((item) => {
    const slot = document.createElement('div');
    if (!item) {
      slot.className = 'stmc-slot stmc-item-slot stmc-slot-empty';
      slot.innerHTML = `<span class="stmc-empty-mark">空</span>`;
      invGridEl.appendChild(slot);
      return;
    }
    slot.className = 'stmc-slot stmc-item-slot';
    slot.tabIndex = 0;
    slot.setAttribute('role', 'button');
    slot.setAttribute('aria-label', item.name);
    const countBadge = item.count && item.count > 1 ? `<span class="stmc-item-count">${escapeHtml(item.count)}</span>` : '';
    slot.innerHTML = `
      <span class="stmc-item-img-wrap">
        <img src="${escapeHtml(resolveAsset(item.icon))}" alt="${escapeHtml(item.name)}" />
        ${countBadge}
      </span>
      <span class="stmc-item-name">${escapeHtml(item.name)}</span>
    `;
    bindSlotTooltip(slot, {
      title: item.name,
      subtitle: item.count > 1 ? `数量：×${item.count}` : '随身物品',
      rarity: item.rarity || '普通',
      description: item.description || '示例占位物品。',
    });
    invGridEl.appendChild(slot);
  });

  // MC 风格浮动提示框
  tooltipEl = document.createElement('div');
  tooltipEl.id = 'stmc-tooltip';
  tooltipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(tooltipEl);

  // 初始化当前动作
  setAction(state.activeAction || panelData.character?.defaultAction, { silent: true });
}

async function mountSettingsDrawer() {
  const container = document.getElementById('extensions_settings');
  if (!container || document.getElementById('stmc-settings-root')) return;

  try {
    const resp = await fetch(resolveAsset('settings.html'), { cache: 'no-store' });
    if (!resp.ok) return;
    const html = await resp.text();
    const wrapper = document.createElement('div');
    wrapper.id = 'stmc-settings-root';
    wrapper.innerHTML = html;
    container.appendChild(wrapper);

    const visibleToggle = wrapper.querySelector('#stmc-setting-fab-visible');
    if (visibleToggle) {
      visibleToggle.checked = state.fabVisible;
      visibleToggle.addEventListener('change', (e) => setFabVisible(e.target.checked));
    }

    wrapper.querySelector('#stmc-setting-toggle-panel')?.addEventListener('click', togglePanel);
    wrapper.querySelector('#stmc-setting-reset-fab')?.addEventListener('click', resetFabPosition);
    wrapper.querySelector('#stmc-setting-reset-action')?.addEventListener('click', () => {
      setAction(panelData.character?.defaultAction || panelData.actions[0]?.id);
    });
  } catch {
    // 非酒馆环境或加载失败时跳过设置面板
  }
}

async function init() {
  loadState();
  panelData = await loadDemoData();
  buildUI();
  await mountSettingsDrawer();

  window.addEventListener('resize', () => {
    applyFabPosition();
    if (window.innerWidth <= 680 && panelEl?.classList.contains('stmc-custom-pos')) {
      panelEl.classList.remove('stmc-custom-pos');
      panelEl.style.left = '';
      panelEl.style.top = '';
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closePanel();
    }
  });

  // 暴露简单 API，便于后续对接酒馆变量/脚本
  globalThis.STMcInventoryPanel = {
    open: openPanel,
    close: closePanel,
    toggle: togglePanel,
    setAction: (id) => setAction(id),
    setFabVisible,
    resetFabPosition,
    getData: () => panelData,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
