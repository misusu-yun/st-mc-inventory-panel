// MC 角色物品栏面板 - SillyTavern 第三方扩展
// 支持：左侧 6 格衣物自由脱下、底部 27 格物品栏拖拽搭配、实时分层 SVG 人物立绘更新

import { renderCharacterSvg } from './character-renderer.js';

const EXTENSION_KEY = 'st_mc_inventory_panel';
const STORAGE_KEY = 'stmc_inventory_panel_state_v2';
const BASE_URL = new URL('./', import.meta.url).href;

const SLOT_LABELS = {
  headwear: '头饰',
  accessory: '饰品',
  top: '上衣',
  bottom: '下装',
  socks: '袜子',
  shoes: '鞋子',
};

const DEFAULT_DATA = {
  character: {
    name: '艾拉',
    subtitle: '实时换装 · 拖拽搭配',
    defaultAction: 'idle',
  },
  equipmentSlots: [
    { slot: 'headwear', label: '头饰' },
    { slot: 'accessory', label: '饰品' },
    { slot: 'top', label: '上衣' },
    { slot: 'bottom', label: '下装' },
    { slot: 'socks', label: '袜子' },
    { slot: 'shoes', label: '鞋子' },
  ],
  defaultEquipment: {
    headwear: {
      id: 'star_hairpin',
      name: '星月发夹',
      type: 'clothing',
      slot: 'headwear',
      style: 'star_hairpin',
      rarity: '稀有',
      icon: 'assets/clothes/headwear.svg',
      description: '点缀着浅金色星徽的发夹，固定在左侧发丝间。',
    },
    accessory: {
      id: 'bronze_pendant',
      name: '青铜挂坠',
      type: 'clothing',
      slot: 'accessory',
      style: 'bronze_pendant',
      rarity: '精良',
      icon: 'assets/clothes/accessory.svg',
      description: '一枚镶嵌微光玻璃珠的小巧项链挂坠。',
    },
    top: {
      id: 'sailor_navy',
      name: '藏青水手衫',
      type: 'clothing',
      slot: 'top',
      style: 'sailor_navy',
      rarity: '普通',
      icon: 'assets/clothes/top.svg',
      description: '挺括的暗蓝系短款上衣，袖口有白色滚边。',
    },
    bottom: {
      id: 'plaid_skirt',
      name: '格纹百褶裙',
      type: 'clothing',
      slot: 'bottom',
      style: 'plaid_skirt',
      rarity: '普通',
      icon: 'assets/clothes/bottom.svg',
      description: '深灰与墨蓝交织的百褶裙，行动轻便。',
    },
    socks: {
      id: 'knit_charcoal',
      name: '中筒针织袜',
      type: 'clothing',
      slot: 'socks',
      style: 'knit_charcoal',
      rarity: '普通',
      icon: 'assets/clothes/socks.svg',
      description: '柔软的深炭灰针织中筒袜，袜口带有细条纹。',
    },
    shoes: {
      id: 'brown_lace',
      name: '棕皮系带鞋',
      type: 'clothing',
      slot: 'shoes',
      style: 'brown_lace',
      rarity: '普通',
      icon: 'assets/clothes/shoes.svg',
      description: '耐穿的复古深棕低跟皮鞋。',
    },
  },
  actions: [
    { id: 'idle', label: '待机', note: '放松站姿，默认正面立绘' },
    { id: 'wave', label: '挥手', note: '抬手打招呼' },
    { id: 'sit', label: '坐下', note: '坐在小方块木凳上休息' },
    { id: 'happy', label: '开心', note: '心情愉悦，闪闪发光' },
    { id: 'angry', label: '生气', note: '抱胸皱眉，有点不高兴' },
    { id: 'shy', label: '害羞', note: '脸颊泛红，眼神微避' },
  ],
  defaultInventory: [
    { id: 'beret_wine', name: '酒红贝雷帽', type: 'clothing', slot: 'headwear', style: 'beret_wine', rarity: '稀有', icon: 'assets/clothes/beret_wine.svg', description: '微斜佩戴的羊毛贝雷帽，拖到头饰栏即可换上。' },
    { id: 'cat_ears', name: '猫耳发箍', type: 'clothing', slot: 'headwear', style: 'cat_ears', rarity: '精良', icon: 'assets/clothes/cat_ears.svg', description: '软乎乎的深灰猫耳发箍，内侧是浅粉绒布。' },
    { id: 'red_scarf', name: '红格围巾', type: 'clothing', slot: 'accessory', style: 'red_scarf', rarity: '精良', icon: 'assets/clothes/red_scarf.svg', description: '暖融融的格子围巾，非常适合秋冬搭配。' },
    { id: 'star_brooch', name: '星徽领结', type: 'clothing', slot: 'accessory', style: 'star_brooch', rarity: '稀有', icon: 'assets/clothes/star_brooch.svg', description: '靛蓝色缎带领结，中央嵌着金色星徽。' },
    { id: 'cream_sweater', name: '奶白针织衫', type: 'clothing', slot: 'top', style: 'cream_sweater', rarity: '精良', icon: 'assets/clothes/cream_sweater.svg', description: '松软温柔的粗线毛衣，搭配贝雷帽超合拍。' },
    { id: 'hoodie_sage', name: '鼠尾草卫衣', type: 'clothing', slot: 'top', style: 'hoodie_sage', rarity: '精良', icon: 'assets/clothes/hoodie_sage.svg', description: '低饱和灰绿色连帽卫衣，日常休闲百搭。' },
    { id: 'beige_skirt', name: '杏色A字裙', type: 'clothing', slot: 'bottom', style: 'beige_skirt', rarity: '普通', icon: 'assets/clothes/beige_skirt.svg', description: '前排三颗木扣的温柔杏色半裙。' },
    { id: 'denim_shorts', name: '牛仔短裤', type: 'clothing', slot: 'bottom', style: 'denim_shorts', rarity: '普通', icon: 'assets/clothes/denim_shorts.svg', description: '清爽的浅靛蓝卷边牛仔短裤。' },
    { id: 'ribbon_white', name: '蕾丝白短袜', type: 'clothing', slot: 'socks', style: 'ribbon_white', rarity: '精良', icon: 'assets/clothes/ribbon_white.svg', description: '袜口带花边与小粉点的棉质短袜。' },
    { id: 'stripe_navy', name: '条纹长筒袜', type: 'clothing', slot: 'socks', style: 'stripe_navy', rarity: '普通', icon: 'assets/clothes/stripe_navy.svg', description: '深蓝白双杠学院风长筒袜。' },
    { id: 'black_loafer', name: '学院乐福鞋', type: 'clothing', slot: 'shoes', style: 'black_loafer', rarity: '精良', icon: 'assets/clothes/black_loafer.svg', description: '带金色鞋扣的黑色皮质乐福鞋。' },
    { id: 'canvas_mint', name: '薄荷帆布鞋', type: 'clothing', slot: 'shoes', style: 'canvas_mint', rarity: '普通', icon: 'assets/clothes/canvas_mint.svg', description: '轻快清新的薄荷绿白头帆布鞋。' },
    { id: 'lantern', name: '小提灯', type: 'item', count: 1, rarity: '精良', icon: 'assets/items/lantern.svg', description: '能发出温暖微光的便携黄铜提灯。' },
    { id: 'notebook', name: '手账本', type: 'item', count: 1, rarity: '普通', icon: 'assets/items/notebook.svg', description: '写满便签与草图的深绿色封面小本子。' },
    { id: 'key', name: '宿舍钥匙', type: 'item', count: 1, rarity: '稀有', icon: 'assets/items/key.svg', description: '串着小绳结的黄铜钥匙。' },
    { id: 'potion', name: '薄荷糖水', type: 'item', count: 2, rarity: '精良', icon: 'assets/items/potion.svg', description: '清凉提神的玻璃瓶饮品，微微发亮。' },
    { id: 'candy', name: '海盐奶糖', type: 'item', count: 5, rarity: '普通', icon: 'assets/items/candy.svg', description: '包装纸泛着蓝白光泽的小糖果。' },
    { id: 'ribbon', name: '备用发带', type: 'item', count: 1, rarity: '普通', icon: 'assets/items/ribbon.svg', description: '叠得整整齐齐的暗红色丝带。' },
    { id: 'phone', name: '终端手机', type: 'item', count: 1, rarity: '精良', icon: 'assets/items/phone.svg', description: '套着像素风保护壳的随身通讯设备。' },
    null, null, null, null, null, null, null, null,
  ],
};

let panelData = DEFAULT_DATA;
let state = {
  fabVisible: true,
  fabPos: null,
  activeAction: 'idle',
  equipped: {},
  inventory: [],
};

let isOpen = false;
let selectedSlotEl = null;
let dragSession = null;
let toastTimer = null;

let fabEl = null;
let backdropEl = null;
let panelEl = null;
let equipListEl = null;
let invGridEl = null;
let invCountEl = null;
let equipCountEl = null;
let dollWrapEl = null;
let actionNameEl = null;
let actionNoteEl = null;
let tooltipEl = null;
let dragGhostEl = null;
let toastEl = null;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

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

function getSlotLabel(slotKey) {
  const found = panelData.equipmentSlots?.find((s) => s.slot === slotKey);
  return found?.label || SLOT_LABELS[slotKey] || slotKey;
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('stmc-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl?.classList.remove('stmc-visible');
  }, 1600);
}

function flashShake(el) {
  if (!el) return;
  el.classList.remove('stmc-shake');
  void el.offsetWidth;
  el.classList.add('stmc-shake');
  setTimeout(() => el.classList.remove('stmc-shake'), 280);
}

async function loadDemoData() {
  if (window.location.protocol === 'file:') {
    return DEFAULT_DATA;
  }
  try {
    const resp = await fetch(resolveAsset('config/demo-data.json'), { cache: 'no-store' });
    if (!resp.ok) return DEFAULT_DATA;
    const json = await resp.json();
    if (json && json.equipmentSlots && json.defaultEquipment && Array.isArray(json.defaultInventory)) {
      return json;
    }
  } catch {
    // 回退到默认内联数据
  }
  return DEFAULT_DATA;
}

function defaultStateFromData() {
  return {
    fabVisible: true,
    fabPos: null,
    activeAction: panelData.character?.defaultAction || 'idle',
    equipped: clone(panelData.defaultEquipment || {}),
    inventory: clone(panelData.defaultInventory || []),
  };
}

function loadState() {
  const defaults = defaultStateFromData();
  let saved = null;
  const ctx = getStContext();
  if (ctx?.extensionSettings?.[EXTENSION_KEY]) {
    saved = ctx.extensionSettings[EXTENSION_KEY];
  } else {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {
      saved = null;
    }
  }
  state = {
    ...defaults,
    ...(saved || {}),
    equipped: saved?.equipped ? clone(saved.equipped) : defaults.equipped,
    inventory: Array.isArray(saved?.inventory) && saved.inventory.length > 0 ? clone(saved.inventory) : defaults.inventory,
  };
}

function saveState() {
  const ctx = getStContext();
  if (ctx?.extensionSettings) {
    ctx.extensionSettings[EXTENSION_KEY] = clone(state);
    if (typeof ctx.saveSettingsDebounced === 'function') {
      ctx.saveSettingsDebounced();
    }
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略存储限制
  }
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
  fabEl?.classList.toggle('stmc-hidden', !state.fabVisible);
  const toggle = document.getElementById('stmc-setting-fab-visible');
  if (toggle) toggle.checked = state.fabVisible;
  saveState();
}

function resetFabPosition() {
  state.fabPos = null;
  applyFabPosition();
  saveState();
}

function renderCharacter({ animate = false } = {}) {
  if (!dollWrapEl) return;
  const update = () => {
    dollWrapEl.innerHTML = renderCharacterSvg(state.activeAction, state.equipped);
  };
  if (!animate) {
    update();
    return;
  }
  dollWrapEl.classList.add('stmc-pose-swap');
  setTimeout(() => {
    update();
    requestAnimationFrame(() => dollWrapEl.classList.remove('stmc-pose-swap'));
  }, 55);
}

function setAction(actionId, { silent = false } = {}) {
  const action = panelData.actions.find((a) => a.id === actionId) || panelData.actions[0];
  if (!action) return;
  state.activeAction = action.id;

  if (actionNameEl) actionNameEl.textContent = action.label;
  if (actionNoteEl) actionNoteEl.textContent = action.note || '';

  panelEl?.querySelectorAll('.stmc-action-btn').forEach((btn) => {
    const active = btn.dataset.actionId === action.id;
    btn.classList.toggle('stmc-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  renderCharacter({ animate: !silent });
  saveState();
}

function equipFromInventory(invIndex, targetSlot = null) {
  const item = state.inventory[invIndex];
  if (!item || item.type !== 'clothing') return false;
  const slotKey = item.slot;
  if (targetSlot && targetSlot !== slotKey) {
    const wrongEl = equipListEl?.querySelector(`[data-equip-slot="${targetSlot}"]`);
    flashShake(wrongEl);
    showToast(`「${item.name}」只能放到${getSlotLabel(slotKey)}栏`);
    return false;
  }

  const prev = state.equipped[slotKey] || null;
  state.equipped[slotKey] = item;
  state.inventory[invIndex] = prev;
  saveState();
  renderWardrobe();
  renderCharacter({ animate: true });
  showToast(prev ? `已换上「${item.name}」，替换下「${prev.name}」` : `已穿戴「${item.name}」`);
  return true;
}

function unequipToInventory(slotKey, targetInvIndex = null) {
  const worn = state.equipped[slotKey];
  if (!worn) return false;

  if (targetInvIndex !== null) {
    const destItem = state.inventory[targetInvIndex];
    if (!destItem) {
      state.inventory[targetInvIndex] = worn;
      state.equipped[slotKey] = null;
      saveState();
      renderWardrobe();
      renderCharacter({ animate: true });
      showToast(`已脱下「${worn.name}」`);
      return true;
    }
    if (destItem.type === 'clothing' && destItem.slot === slotKey) {
      state.equipped[slotKey] = destItem;
      state.inventory[targetInvIndex] = worn;
      saveState();
      renderWardrobe();
      renderCharacter({ animate: true });
      showToast(`已换上「${destItem.name}」，脱下「${worn.name}」`);
      return true;
    }
    const targetEl = invGridEl?.querySelector(`[data-inv-index="${targetInvIndex}"]`);
    flashShake(targetEl);
    showToast(`请拖到空格子，或与${getSlotLabel(slotKey)}衣物交换`);
    return false;
  }

  const emptyIdx = state.inventory.findIndex((x) => x === null);
  if (emptyIdx === -1) {
    showToast('物品栏已满，请先腾出空位或直接拖拽替换');
    return false;
  }
  state.inventory[emptyIdx] = worn;
  state.equipped[slotKey] = null;
  saveState();
  renderWardrobe();
  renderCharacter({ animate: true });
  showToast(`已脱下「${worn.name}」`);
  return true;
}

function moveOrSwapInventory(fromIdx, toIdx) {
  if (fromIdx === toIdx) return;
  const temp = state.inventory[toIdx];
  state.inventory[toIdx] = state.inventory[fromIdx];
  state.inventory[fromIdx] = temp;
  saveState();
  renderWardrobe();
}

function resetOutfitAndInventory() {
  state.equipped = clone(panelData.defaultEquipment || {});
  state.inventory = clone(panelData.defaultInventory || []);
  setAction(panelData.character?.defaultAction || 'idle');
  renderWardrobe();
  showToast('已恢复默认穿搭与物品栏');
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
  if (!tooltipEl || !info || dragSession?.active) return;
  const rarity = info.rarity || '普通';
  tooltipEl.innerHTML = `
    <div class="stmc-tt-head">
      <span class="stmc-tt-name">${escapeHtml(info.title)}</span>
      <span class="stmc-tt-rarity" data-rarity="${escapeHtml(rarity)}">${escapeHtml(rarity)}</span>
    </div>
    ${info.subtitle ? `<div class="stmc-tt-sub">${escapeHtml(info.subtitle)}</div>` : ''}
    <div class="stmc-tt-desc">${escapeHtml(info.description || '')}</div>
    ${info.hint ? `<div class="stmc-tt-hint">${escapeHtml(info.hint)}</div>` : ''}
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

function clearDropHighlights() {
  panelEl?.querySelectorAll('.stmc-drop-valid, .stmc-drop-over, .stmc-drag-source').forEach((el) => {
    el.classList.remove('stmc-drop-valid', 'stmc-drop-over', 'stmc-drag-source');
  });
}

function getDropTargetAtPoint(x, y) {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const equipEl = el.closest('[data-equip-slot]');
  if (equipEl && panelEl?.contains(equipEl)) {
    return { kind: 'equip', slot: equipEl.dataset.equipSlot, el: equipEl };
  }
  const invEl = el.closest('[data-inv-index]');
  if (invEl && panelEl?.contains(invEl)) {
    return { kind: 'inv', index: Number(invEl.dataset.invIndex), el: invEl };
  }
  return null;
}

function attachDraggableSlot(el, { sourceKind, slotKey = null, invIndex = null, item, tooltipInfo, onDoubleClick }) {
  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && !dragSession?.active) {
      showTooltip(tooltipInfo, e.clientX, e.clientY, el);
    }
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !dragSession?.active && tooltipEl?.classList.contains('stmc-visible')) {
      positionTooltip(e.clientX, e.clientY);
    }
  });
  el.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') {
      hideTooltip(true);
    }
  });

  el.addEventListener('dblclick', (e) => {
    if (e.target.closest('.stmc-unequip-btn')) return;
    e.stopPropagation();
    hideTooltip(true);
    onDoubleClick?.();
  });

  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.stmc-unequip-btn')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();

    dragSession = {
      pointerId: e.pointerId,
      sourceKind,
      slotKey,
      invIndex,
      item,
      el,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      lastTarget: null,
    };
  });
}

function setupGlobalDragListeners() {
  window.addEventListener('pointermove', (e) => {
    if (!dragSession || e.pointerId !== dragSession.pointerId) return;
    const dist = Math.hypot(e.clientX - dragSession.startX, e.clientY - dragSession.startY);
    if (!dragSession.active && dist > 6) {
      dragSession.active = true;
      hideTooltip(true);
      dragSession.el.classList.add('stmc-drag-source');
      if (dragGhostEl) {
        dragGhostEl.innerHTML = `<img src="${escapeHtml(resolveAsset(dragSession.item.icon))}" alt="" /><span>${escapeHtml(dragSession.item.name)}</span>`;
        dragGhostEl.classList.add('stmc-visible');
      }
      // 高亮可放置的目标衣物槽
      if (dragSession.sourceKind === 'inv' && dragSession.item.type === 'clothing') {
        const matchEquip = equipListEl?.querySelector(`[data-equip-slot="${dragSession.item.slot}"]`);
        matchEquip?.classList.add('stmc-drop-valid');
      }
    }

    if (!dragSession.active) return;
    if (dragGhostEl) {
      dragGhostEl.style.left = `${e.clientX}px`;
      dragGhostEl.style.top = `${e.clientY}px`;
    }

    const target = getDropTargetAtPoint(e.clientX, e.clientY);
    if (dragSession.lastTarget?.el && dragSession.lastTarget.el !== target?.el) {
      dragSession.lastTarget.el.classList.remove('stmc-drop-over');
    }
    if (target?.el && target.el !== dragSession.el) {
      target.el.classList.add('stmc-drop-over');
    }
    dragSession.lastTarget = target;
  });

  const finishPointer = (e) => {
    if (!dragSession || e.pointerId !== dragSession.pointerId) return;
    const session = dragSession;
    dragSession = null;

    dragGhostEl?.classList.remove('stmc-visible');
    clearDropHighlights();

    if (!session.active) {
      // 普通轻点：切换提示框
      const rect = session.el.getBoundingClientRect();
      const info = session.sourceKind === 'equip'
        ? buildEquipTooltipInfo(session.slotKey, session.item)
        : buildInvTooltipInfo(session.item);
      const alreadyOpen = selectedSlotEl === session.el && tooltipEl?.classList.contains('stmc-visible');
      if (alreadyOpen) {
        hideTooltip(true);
      } else {
        showTooltip(info, rect.right, rect.top + rect.height / 2, session.el);
      }
      return;
    }

    const drop = getDropTargetAtPoint(e.clientX, e.clientY);
    if (!drop) return;

    if (session.sourceKind === 'inv' && drop.kind === 'equip') {
      equipFromInventory(session.invIndex, drop.slot);
    } else if (session.sourceKind === 'inv' && drop.kind === 'inv') {
      moveOrSwapInventory(session.invIndex, drop.index);
    } else if (session.sourceKind === 'equip' && drop.kind === 'inv') {
      unequipToInventory(session.slotKey, drop.index);
    }
  };

  window.addEventListener('pointerup', finishPointer);
  window.addEventListener('pointercancel', finishPointer);
}

function buildEquipTooltipInfo(slotKey, item) {
  const label = getSlotLabel(slotKey);
  return {
    title: item.name,
    subtitle: `已穿戴 · ${label}`,
    rarity: item.rarity || '普通',
    description: item.description || '',
    hint: '拖到下方空格 / 点 × / 双击即可脱下',
  };
}

function buildInvTooltipInfo(item) {
  if (item.type === 'clothing') {
    const label = getSlotLabel(item.slot);
    return {
      title: item.name,
      subtitle: `衣物 · ${label}槽位`,
      rarity: item.rarity || '普通',
      description: item.description || '',
      hint: `拖到左侧「${label}」栏或双击即可穿戴`,
    };
  }
  return {
    title: item.name,
    subtitle: item.count > 1 ? `数量：×${item.count}` : '随身物品',
    rarity: item.rarity || '普通',
    description: item.description || '',
    hint: '可在物品栏内自由拖拽调整位置',
  };
}

function renderWardrobe() {
  if (!equipListEl || !invGridEl) return;

  // 左侧 6 格衣物栏
  equipListEl.innerHTML = '';
  let wornCount = 0;
  panelData.equipmentSlots.forEach(({ slot, label }) => {
    const item = state.equipped[slot] || null;
    const el = document.createElement('div');
    el.dataset.equipSlot = slot;
    el.setAttribute('role', 'button');
    el.tabIndex = 0;

    if (!item) {
      el.className = 'stmc-slot stmc-equip-slot stmc-slot-empty';
      el.setAttribute('aria-label', `${label}（空）`);
      el.innerHTML = `
        <span class="stmc-equip-icon-wrap"><span class="stmc-equip-placeholder">空</span></span>
        <span class="stmc-equip-meta">
          <span class="stmc-equip-slot-name">${escapeHtml(label)}</span>
          <span class="stmc-equip-item-name">未穿戴</span>
        </span>
      `;
      equipListEl.appendChild(el);
      return;
    }

    wornCount += 1;
    el.className = 'stmc-slot stmc-equip-slot';
    el.setAttribute('aria-label', `${label}：${item.name}`);
    el.innerHTML = `
      <span class="stmc-equip-icon-wrap">
        <img src="${escapeHtml(resolveAsset(item.icon))}" alt="${escapeHtml(item.name)}" />
      </span>
      <span class="stmc-equip-meta">
        <span class="stmc-equip-slot-name">${escapeHtml(label)}</span>
        <span class="stmc-equip-item-name">${escapeHtml(item.name)}</span>
      </span>
      <button type="button" class="stmc-unequip-btn" title="脱下${escapeHtml(item.name)}" aria-label="脱下${escapeHtml(item.name)}">×</button>
    `;

    el.querySelector('.stmc-unequip-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      hideTooltip(true);
      unequipToInventory(slot);
    });

    attachDraggableSlot(el, {
      sourceKind: 'equip',
      slotKey: slot,
      item,
      tooltipInfo: buildEquipTooltipInfo(slot, item),
      onDoubleClick: () => unequipToInventory(slot),
    });

    equipListEl.appendChild(el);
  });

  if (equipCountEl) equipCountEl.textContent = `${wornCount} / ${panelData.equipmentSlots.length}`;

  // 底部 27 格物品栏
  invGridEl.innerHTML = '';
  let occupied = 0;
  state.inventory.forEach((item, index) => {
    const slot = document.createElement('div');
    slot.dataset.invIndex = String(index);

    if (!item) {
      slot.className = 'stmc-slot stmc-item-slot stmc-slot-empty';
      slot.innerHTML = `<span class="stmc-empty-mark">空</span>`;
      invGridEl.appendChild(slot);
      return;
    }

    occupied += 1;
    const isClothing = item.type === 'clothing';
    slot.className = `stmc-slot stmc-item-slot${isClothing ? ' stmc-is-clothing' : ''}`;
    slot.tabIndex = 0;
    slot.setAttribute('role', 'button');
    slot.setAttribute('aria-label', item.name);

    const tagBadge = isClothing ? `<span class="stmc-slot-tag">${escapeHtml(getSlotLabel(item.slot))}</span>` : '';
    const countBadge = item.count && item.count > 1 ? `<span class="stmc-item-count">${escapeHtml(item.count)}</span>` : '';

    slot.innerHTML = `
      ${tagBadge}
      <span class="stmc-item-img-wrap">
        <img src="${escapeHtml(resolveAsset(item.icon))}" alt="${escapeHtml(item.name)}" />
        ${countBadge}
      </span>
      <span class="stmc-item-name">${escapeHtml(item.name)}</span>
    `;

    attachDraggableSlot(slot, {
      sourceKind: 'inv',
      invIndex: index,
      item,
      tooltipInfo: buildInvTooltipInfo(item),
      onDoubleClick: () => {
        if (isClothing) equipFromInventory(index);
      },
    });

    invGridEl.appendChild(slot);
  });

  if (invCountEl) invCountEl.textContent = `${occupied} / ${state.inventory.length}`;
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
  document.getElementById('stmc-drag-ghost')?.remove();
  document.getElementById('stmc-toast')?.remove();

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

  panelEl.innerHTML = `
    <header class="stmc-header">
      <div class="stmc-title-group">
        <span class="stmc-title-badge" aria-hidden="true">${createFabSvg()}</span>
        <h2 class="stmc-title">${escapeHtml(charName)} · 角色面板</h2>
        <span class="stmc-pill">实时换装</span>
      </div>
      <div class="stmc-header-actions">
        <button type="button" class="stmc-icon-btn stmc-reset-btn" title="恢复默认穿搭与物品栏" aria-label="恢复默认穿搭与物品栏">↺</button>
        <button type="button" class="stmc-icon-btn stmc-close-btn" title="关闭面板 (Esc)" aria-label="关闭面板">×</button>
      </div>
    </header>
    <div class="stmc-body">
      <div class="stmc-upper">
        <div class="stmc-equip-col">
          <div class="stmc-section-label"><span>衣物栏</span><span class="stmc-equip-count"></span></div>
          <div class="stmc-equip-list"></div>
        </div>
        <div class="stmc-stage-col">
          <div class="stmc-section-label"><span>正面形象</span><span>${escapeHtml(panelData.character?.subtitle || '实时换装')}</span></div>
          <div class="stmc-stage">
            <div class="stmc-doll-wrap"></div>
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
          <span class="stmc-hint-text">拖动衣物到左侧穿戴 · 双击快速穿脱 · 拖到空格脱下</span>
          <span class="stmc-inv-count"></span>
        </div>
        <div class="stmc-inventory-grid"></div>
      </div>
    </div>
  `;

  document.body.appendChild(panelEl);

  enablePanelDrag(panelEl.querySelector('.stmc-header'));
  panelEl.querySelector('.stmc-close-btn').addEventListener('click', closePanel);
  panelEl.querySelector('.stmc-reset-btn').addEventListener('click', resetOutfitAndInventory);
  panelEl.addEventListener('click', () => hideTooltip(true));

  equipListEl = panelEl.querySelector('.stmc-equip-list');
  equipCountEl = panelEl.querySelector('.stmc-equip-count');
  invGridEl = panelEl.querySelector('.stmc-inventory-grid');
  invCountEl = panelEl.querySelector('.stmc-inv-count');
  dollWrapEl = panelEl.querySelector('.stmc-doll-wrap');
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

  // 提示框、拖拽幽灵、Toast
  tooltipEl = document.createElement('div');
  tooltipEl.id = 'stmc-tooltip';
  tooltipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(tooltipEl);

  dragGhostEl = document.createElement('div');
  dragGhostEl.id = 'stmc-drag-ghost';
  document.body.appendChild(dragGhostEl);

  toastEl = document.createElement('div');
  toastEl.id = 'stmc-toast';
  document.body.appendChild(toastEl);

  renderWardrobe();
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
    wrapper.querySelector('#stmc-setting-reset-action')?.addEventListener('click', resetOutfitAndInventory);
  } catch {
    // 非酒馆环境或加载失败时跳过
  }
}

async function init() {
  panelData = await loadDemoData();
  loadState();
  buildUI();
  setupGlobalDragListeners();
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

  globalThis.STMcInventoryPanel = {
    open: openPanel,
    close: closePanel,
    toggle: togglePanel,
    setAction: (id) => setAction(id),
    equipFromInventory,
    unequipToInventory,
    resetOutfit: resetOutfitAndInventory,
    setFabVisible,
    resetFabPosition,
    getState: () => clone(state),
    getData: () => panelData,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
