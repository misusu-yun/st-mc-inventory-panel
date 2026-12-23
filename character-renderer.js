// 实时分层 SVG 人物渲染器：根据动作与 6 槽衣物状态即时组合立绘

const GLOW_BY_ACTION = {
  idle: '#4e6c94',
  wave: '#5ac2ad',
  sit: '#a8875a',
  happy: '#f2c85b',
  angry: '#d45555',
  shy: '#e58ca8',
};

const SLEEVE_BY_TOP = {
  sailor_navy: { fill: '#2c3e66', shade: '#263759', stroke: '#141a2b' },
  cream_sweater: { fill: '#e8dfd1', shade: '#d4c7b4', stroke: '#3b3228' },
  hoodie_sage: { fill: '#5e806e', shade: '#4f6e5d', stroke: '#18241d' },
};

function renderSocks(style, leftX, rightX, isSit) {
  if (!style) return '';
  const y = isSit ? 246 : 242;
  const h = isSit ? 28 : 34;
  if (style === 'knit_charcoal') {
    return `
      <rect x="${leftX}" y="${y}" width="16" height="${h}" rx="2" fill="#464b59" stroke="#181b22" stroke-width="2.5"/>
      <rect x="${rightX}" y="${y}" width="16" height="${h}" rx="2" fill="#464b59" stroke="#181b22" stroke-width="2.5"/>
      <line x1="${leftX + 1}" y1="${y + 5}" x2="${leftX + 15}" y2="${y + 5}" stroke="#b9c2d6" stroke-width="2"/>
      <line x1="${rightX + 1}" y1="${y + 5}" x2="${rightX + 15}" y2="${y + 5}" stroke="#b9c2d6" stroke-width="2"/>
    `;
  }
  if (style === 'ribbon_white') {
    const sy = y + 8;
    const sh = h - 8;
    return `
      <rect x="${leftX}" y="${sy}" width="16" height="${sh}" rx="2" fill="#ebeef5" stroke="#2c3342" stroke-width="2.3"/>
      <rect x="${rightX}" y="${sy}" width="16" height="${sh}" rx="2" fill="#ebeef5" stroke="#2c3342" stroke-width="2.3"/>
      <circle cx="${leftX + 8}" cy="${sy + 5}" r="2" fill="#e87a8c"/>
      <circle cx="${rightX + 8}" cy="${sy + 5}" r="2" fill="#e87a8c"/>
    `;
  }
  if (style === 'stripe_navy') {
    const sy = y - 10;
    const sh = h + 10;
    return `
      <rect x="${leftX}" y="${sy}" width="16" height="${sh}" rx="2" fill="#2c3b5c" stroke="#101624" stroke-width="2.5"/>
      <rect x="${rightX}" y="${sy}" width="16" height="${sh}" rx="2" fill="#2c3b5c" stroke="#101624" stroke-width="2.5"/>
      <line x1="${leftX + 1}" y1="${sy + 5}" x2="${leftX + 15}" y2="${sy + 5}" stroke="#eef3fc" stroke-width="2.2"/>
      <line x1="${leftX + 1}" y1="${sy + 11}" x2="${leftX + 15}" y2="${sy + 11}" stroke="#eef3fc" stroke-width="2.2"/>
      <line x1="${rightX + 1}" y1="${sy + 5}" x2="${rightX + 15}" y2="${sy + 5}" stroke="#eef3fc" stroke-width="2.2"/>
      <line x1="${rightX + 1}" y1="${sy + 11}" x2="${rightX + 15}" y2="${sy + 11}" stroke="#eef3fc" stroke-width="2.2"/>
    `;
  }
  return '';
}

function renderShoes(style, leftX, rightX, shoeY) {
  if (!style) return '';
  const lx = leftX - 4;
  const rx = rightX - 2;
  if (style === 'brown_lace') {
    return `
      <path d="M${lx} ${shoeY} h22 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-22 a6 6 0 0 1 -6 -6 v-6 a6 6 0 0 1 6 -6 z" fill="#6b442b" stroke="#1f140d" stroke-width="2.5"/>
      <path d="M${rx} ${shoeY} h22 a6 6 0 0 1 6 6 v6 a6 6 0 0 1 -6 6 h-22 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#6b442b" stroke="#1f140d" stroke-width="2.5"/>
      <line x1="${lx + 6}" y1="${shoeY + 5}" x2="${lx + 14}" y2="${shoeY + 5}" stroke="#e6d3b3" stroke-width="2"/>
      <line x1="${rx + 8}" y1="${shoeY + 5}" x2="${rx + 16}" y2="${shoeY + 5}" stroke="#e6d3b3" stroke-width="2"/>
    `;
  }
  if (style === 'black_loafer') {
    return `
      <path d="M${lx} ${shoeY} h22 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-22 a6 6 0 0 1 -6 -6 v-6 a6 6 0 0 1 6 -6 z" fill="#2a2d36" stroke="#0d0e12" stroke-width="2.5"/>
      <path d="M${rx} ${shoeY} h22 a6 6 0 0 1 6 6 v6 a6 6 0 0 1 -6 6 h-22 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#2a2d36" stroke="#0d0e12" stroke-width="2.5"/>
      <rect x="${lx + 6}" y="${shoeY + 4}" width="8" height="4" rx="1" fill="#e6c36e"/>
      <rect x="${rx + 8}" y="${shoeY + 4}" width="8" height="4" rx="1" fill="#e6c36e"/>
    `;
  }
  if (style === 'canvas_mint') {
    return `
      <path d="M${lx} ${shoeY} h22 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-22 a6 6 0 0 1 -6 -6 v-6 a6 6 0 0 1 6 -6 z" fill="#52b89e" stroke="#152e28" stroke-width="2.5"/>
      <path d="M${rx} ${shoeY} h22 a6 6 0 0 1 6 6 v6 a6 6 0 0 1 -6 6 h-22 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#52b89e" stroke="#152e28" stroke-width="2.5"/>
      <rect x="${lx - 5}" y="${shoeY + 13}" width="30" height="4" rx="1" fill="#f0f4f7"/>
      <rect x="${rx - 3}" y="${shoeY + 13}" width="30" height="4" rx="1" fill="#f0f4f7"/>
    `;
  }
  return '';
}

function renderBottom(style, actionId) {
  const isSit = actionId === 'sit';
  const isHappy = actionId === 'happy';
  const y = isSit ? 202 : isHappy ? 176 : 184;
  const h = isSit ? 30 : 40;
  const flare = isSit ? 14 : isHappy ? 20 : 14;

  // 未穿下装时的素体打底短裤（保证脱掉下装仍然完整自然）
  if (!style) {
    return `
      <path d="M92 ${y} L148 ${y} L150 ${y + 22} L126 ${y + 22} L120 ${y + 14} L114 ${y + 22} L90 ${y + 22} Z" fill="#9ea6b8" stroke="#373d4c" stroke-width="2.2" stroke-linejoin="round"/>
    `;
  }
  if (style === 'plaid_skirt') {
    return `
      <path d="M92 ${y} L148 ${y} L${148 + flare} ${y + h} L${92 - flare} ${y + h} Z" fill="#313b52" stroke="#141a2b" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="104" y1="${y}" x2="${98 - flare * 0.2}" y2="${y + h}" stroke="#4f5d7a" stroke-width="2"/>
      <line x1="120" y1="${y}" x2="120" y2="${y + h}" stroke="#4f5d7a" stroke-width="2"/>
      <line x1="136" y1="${y}" x2="${142 + flare * 0.2}" y2="${y + h}" stroke="#4f5d7a" stroke-width="2"/>
      <line x1="${92 - flare * 0.72}" y1="${y + h * 0.72}" x2="${148 + flare * 0.72}" y2="${y + h * 0.72}" stroke="#6d7c9c" stroke-width="2"/>
    `;
  }
  if (style === 'beige_skirt') {
    return `
      <path d="M92 ${y} L148 ${y} L${148 + flare} ${y + h} L${92 - flare} ${y + h} Z" fill="#d9be9a" stroke="#302418" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="120" cy="${y + 10}" r="2.2" fill="#6e5034"/>
      <circle cx="120" cy="${y + 20}" r="2.2" fill="#6e5034"/>
      <circle cx="120" cy="${y + 30}" r="2.2" fill="#6e5034"/>
      <line x1="${92 - flare * 0.85}" y1="${y + h - 4}" x2="${148 + flare * 0.85}" y2="${y + h - 4}" stroke="#b89872" stroke-width="2"/>
    `;
  }
  if (style === 'denim_shorts') {
    const sh = isSit ? 26 : 32;
    return `
      <path d="M91 ${y} L149 ${y} L155 ${y + sh} L127 ${y + sh} L120 ${y + 14} L113 ${y + sh} L85 ${y + sh} Z" fill="#5b80ad" stroke="#142030" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="116" y="${y + 2}" width="8" height="6" rx="1" fill="#e6c36e" stroke="#3b2b0d" stroke-width="1.2"/>
      <line x1="87" y1="${y + sh - 4}" x2="112" y2="${y + sh - 4}" stroke="#99b6d9" stroke-width="2"/>
      <line x1="128" y1="${y + sh - 4}" x2="153" y2="${y + sh - 4}" stroke="#99b6d9" stroke-width="2"/>
    `;
  }
  return '';
}

function renderTopTorso(style, topY) {
  const botY = topY + 57;
  // 未穿上衣时的素体打底背心
  if (!style) {
    return `
      <path d="M93 ${topY + 2} L147 ${topY + 2} L150 ${botY} L90 ${botY} Z" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.2"/>
      <path d="M98 ${topY + 14} L142 ${topY + 14} L147 ${botY} L93 ${botY} Z" fill="#d5d9e2" stroke="#3c4352" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="101" y1="${topY + 2}" x2="103" y2="${topY + 14}" stroke="#d5d9e2" stroke-width="5"/>
      <line x1="139" y1="${topY + 2}" x2="137" y2="${topY + 14}" stroke="#d5d9e2" stroke-width="5"/>
    `;
  }
  if (style === 'sailor_navy') {
    return `
      <path d="M90 ${topY} L150 ${topY} L152 ${botY} L88 ${botY} Z" fill="#2b3d63" stroke="#141a2b" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M90 ${topY} L120 ${topY + 26} L150 ${topY} L142 ${topY - 4} L120 ${topY + 14} L98 ${topY - 4} Z" fill="#dde4f2" stroke="#141a2b" stroke-width="2"/>
      <path d="M120 ${topY + 18} L112 ${topY + 35} L120 ${topY + 32} L128 ${topY + 35} Z" fill="#c94f5c" stroke="#141a2b" stroke-width="1.8"/>
    `;
  }
  if (style === 'cream_sweater') {
    return `
      <path d="M90 ${topY} L150 ${topY} L153 ${botY} L87 ${botY} Z" fill="#e8dfd1" stroke="#3b3228" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M101 ${topY} Q120 ${topY + 14} 139 ${topY}" fill="none" stroke="#b5a38d" stroke-width="3" stroke-linecap="round"/>
      <line x1="106" y1="${topY + 14}" x2="106" y2="${botY - 6}" stroke="#cfc2ae" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="134" y1="${topY + 14}" x2="134" y2="${botY - 6}" stroke="#cfc2ae" stroke-width="2" stroke-dasharray="4 3"/>
      <rect x="88" y="${botY - 7}" width="64" height="7" fill="#d4c7b4" stroke="#3b3228" stroke-width="2"/>
    `;
  }
  if (style === 'hoodie_sage') {
    return `
      <path d="M90 ${topY} L150 ${topY} L153 ${botY} L87 ${botY} Z" fill="#5e806e" stroke="#18241d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M98 ${topY} Q120 ${topY + 16} 142 ${topY}" fill="#4f6e5d" stroke="#18241d" stroke-width="2"/>
      <line x1="112" y1="${topY + 10}" x2="110" y2="${topY + 28}" stroke="#e4ebe6" stroke-width="2" stroke-linecap="round"/>
      <line x1="128" y1="${topY + 10}" x2="130" y2="${topY + 28}" stroke="#e4ebe6" stroke-width="2" stroke-linecap="round"/>
      <path d="M100 ${botY - 22} L140 ${botY - 22} L144 ${botY - 5} L96 ${botY - 5} Z" fill="#4f6e5d" stroke="#18241d" stroke-width="2" stroke-linejoin="round"/>
    `;
  }
  return '';
}

function renderAccessory(style, topY) {
  if (!style) return '';
  if (style === 'bronze_pendant') {
    return `
      <line x1="112" y1="${topY}" x2="120" y2="${topY + 13}" stroke="#b98a4a" stroke-width="1.8"/>
      <line x1="128" y1="${topY}" x2="120" y2="${topY + 13}" stroke="#b98a4a" stroke-width="1.8"/>
      <circle cx="120" cy="${topY + 15}" r="4.5" fill="#63d7c6" stroke="#8a6028" stroke-width="2"/>
    `;
  }
  if (style === 'red_scarf') {
    return `
      <path d="M128 ${topY + 4} L139 ${topY + 34} L130 ${topY + 36} L122 ${topY + 8} Z" fill="#a83440" stroke="#240b0e" stroke-width="2" stroke-linejoin="round"/>
      <path d="M92 ${topY - 2} C100 ${topY - 9} 140 ${topY - 9} 148 ${topY - 2} L146 ${topY + 10} C134 ${topY + 16} 106 ${topY + 16} 94 ${topY + 10} Z" fill="#c74452" stroke="#240b0e" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="97" y1="${topY + 3}" x2="143" y2="${topY + 3}" stroke="#f0d7b8" stroke-width="1.8" opacity="0.75"/>
      <line x1="110" y1="${topY - 6}" x2="108" y2="${topY + 13}" stroke="#7d1f29" stroke-width="1.8"/>
      <line x1="130" y1="${topY - 6}" x2="132" y2="${topY + 13}" stroke="#7d1f29" stroke-width="1.8"/>
    `;
  }
  if (style === 'star_brooch') {
    return `
      <path d="M120 ${topY + 12} L106 ${topY + 4} L107 ${topY + 19} Z" fill="#4f68b3" stroke="#11172b" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M120 ${topY + 12} L134 ${topY + 4} L133 ${topY + 19} Z" fill="#4f68b3" stroke="#11172b" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M120 ${topY + 13} L112 ${topY + 30} L118 ${topY + 27} L120 ${topY + 17} L122 ${topY + 27} L128 ${topY + 30} Z" fill="#3a4e8c" stroke="#11172b" stroke-width="1.5"/>
      <polygon points="120,${topY + 6} 122,${topY + 10} 126,${topY + 11} 123,${topY + 14} 124,${topY + 18} 120,${topY + 16} 116,${topY + 18} 117,${topY + 14} 114,${topY + 11} 118,${topY + 10}" fill="#fae284" stroke="#3b2b0d" stroke-width="1.2"/>
    `;
  }
  return '';
}

function renderHeadwear(style, headY) {
  if (!style) return '';
  if (style === 'star_hairpin') {
    return `
      <g transform="translate(92 ${headY + 2}) rotate(-14)">
        <rect x="-2" y="-1" width="16" height="4" rx="2" fill="#e6c36e" stroke="#614912" stroke-width="1.2"/>
        <polygon points="14,-7 16,-2 22,-1 17,2 18,8 14,5 10,8 11,2 6,-1 12,-2" fill="#f9e28c" stroke="#614912" stroke-width="1.2"/>
      </g>
    `;
  }
  if (style === 'beret_wine') {
    return `
      <g transform="translate(0 ${headY - 54})">
        <ellipse cx="122" cy="54" rx="37" ry="10" fill="#591c28" stroke="#1c090d" stroke-width="2.2"/>
        <path d="M84 52 C82 32 108 24 128 26 C150 28 160 40 156 54 C144 60 100 60 84 52 Z" fill="#8f2d3f" stroke="#1c090d" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M98 37 C112 31 130 31 142 38" fill="none" stroke="#c45467" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="122" y="18" width="5" height="9" rx="2" transform="rotate(14 124 22)" fill="#6e2130" stroke="#1c090d" stroke-width="2"/>
      </g>
    `;
  }
  if (style === 'cat_ears') {
    return `
      <g transform="translate(0 ${headY - 54})">
        <path d="M86 64 C88 40 104 34 120 34 C136 34 152 40 154 64" fill="none" stroke="#363242" stroke-width="5.5" stroke-linecap="round"/>
        <polygon points="88,46 84,22 106,36" fill="#474157" stroke="#17141f" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="92,42 90,29 102,37" fill="#f0a8b8"/>
        <polygon points="152,46 156,22 134,36" fill="#474157" stroke="#17141f" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="148,42 150,29 138,37" fill="#f0a8b8"/>
      </g>
    `;
  }
  return '';
}

function renderArms(actionId, topStyle, topY) {
  const sleeve = SLEEVE_BY_TOP[topStyle] || { fill: '#f3d8c7', shade: '#e8c8b5', stroke: '#1f1a24' };

  if (actionId === 'wave') {
    return `
      <path d="M88 ${topY + 6} L74 ${topY + 64} L87 ${topY + 68} L96 ${topY + 18} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="79" cy="${topY + 71}" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      <path d="M148 ${topY + 6} L178 ${topY - 24} L189 ${topY - 15} L156 ${topY + 20} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M175 ${topY - 24} L186 ${topY - 56} L198 ${topY - 52} L188 ${topY - 18} Z" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="193" cy="${topY - 59}" r="9" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      <path d="M176 ${topY - 74} Q170 ${topY - 64} 174 ${topY - 54}" fill="none" stroke="#6ee7c8" stroke-width="3" stroke-linecap="round"/>
      <path d="M208 ${topY - 76} Q216 ${topY - 64} 210 ${topY - 52}" fill="none" stroke="#6ee7c8" stroke-width="3" stroke-linecap="round"/>
      <path d="M216 ${topY - 82} Q227 ${topY - 64} 219 ${topY - 46}" fill="none" stroke="#6ee7c8" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
    `;
  }
  if (actionId === 'sit') {
    return `
      <path d="M88 ${topY + 6} L78 ${topY + 54} L94 ${topY + 62} L100 ${topY + 16} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M152 ${topY + 6} L162 ${topY + 54} L146 ${topY + 62} L140 ${topY + 16} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    `;
  }
  if (actionId === 'happy') {
    return `
      <path d="M90 ${topY + 8} L64 ${topY - 6} L72 ${topY - 20} L96 ${topY - 2} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="62" cy="${topY - 15}" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      <path d="M150 ${topY + 8} L176 ${topY - 6} L168 ${topY - 20} L144 ${topY - 2} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="178" cy="${topY - 15}" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
    `;
  }
  if (actionId === 'angry') {
    return `
      <path d="M84 ${topY + 6} L106 ${topY + 36} L150 ${topY + 30} L148 ${topY + 44} L96 ${topY + 48} L78 ${topY + 20} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M156 ${topY + 6} L134 ${topY + 36} L90 ${topY + 30} L92 ${topY + 44} L144 ${topY + 48} L162 ${topY + 20} Z" fill="${sleeve.shade}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="91" cy="${topY + 38}" r="7" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2"/>
      <circle cx="149" cy="${topY + 38}" r="7" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2"/>
    `;
  }
  if (actionId === 'shy') {
    return `
      <path d="M90 ${topY + 6} L78 ${topY + 36} L96 ${topY + 48} L104 ${topY + 36} L92 ${topY + 26} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M150 ${topY + 6} L162 ${topY + 36} L144 ${topY + 48} L136 ${topY + 36} L148 ${topY + 26} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="105" cy="${topY + 16}" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      <circle cx="135" cy="${topY + 16}" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
    `;
  }
  // idle
  return `
    <path d="M88 ${topY + 6} L72 ${topY + 64} L85 ${topY + 68} L96 ${topY + 18} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="77" cy="${topY + 71}" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
    <path d="M152 ${topY + 6} L168 ${topY + 64} L155 ${topY + 68} L144 ${topY + 18} Z" fill="${sleeve.fill}" stroke="${sleeve.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="163" cy="${topY + 71}" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
  `;
}

function renderFace(actionId) {
  if (actionId === 'wave') {
    return `
      <rect x="99" y="84" width="11" height="14" rx="5" fill="#2c354f"/>
      <circle cx="102" cy="88" r="2.5" fill="#f7fafc"/>
      <circle cx="106" cy="94" r="1.5" fill="#7ae6d7"/>
      <path d="M129 91 Q136 84 143 91" fill="none" stroke="#2c354f" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="96" cy="101" rx="6" ry="3" fill="#f29aa7" opacity="0.55"/>
      <ellipse cx="144" cy="101" rx="6" ry="3" fill="#f29aa7" opacity="0.55"/>
      <path d="M111 103 Q120 113 129 103 Z" fill="#df7a88" stroke="#854b4d" stroke-width="1.8" stroke-linejoin="round"/>
    `;
  }
  if (actionId === 'sit') {
    return `
      <path d="M98 90 Q104 95 111 90" fill="none" stroke="#2c354f" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M129 90 Q136 95 142 90" fill="none" stroke="#2c354f" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="96" cy="101" rx="5.5" ry="2.8" fill="#f29aa7" opacity="0.45"/>
      <ellipse cx="144" cy="101" rx="5.5" ry="2.8" fill="#f29aa7" opacity="0.45"/>
      <path d="M114 105 Q120 109 126 105" fill="none" stroke="#854b4d" stroke-width="2.2" stroke-linecap="round"/>
    `;
  }
  if (actionId === 'happy') {
    return `
      <path d="M97 94 Q104 84 111 94" fill="none" stroke="#2c354f" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M129 94 Q136 84 143 94" fill="none" stroke="#2c354f" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="95" cy="102" rx="6.5" ry="3.2" fill="#f29aa7" opacity="0.65"/>
      <ellipse cx="145" cy="102" rx="6.5" ry="3.2" fill="#f29aa7" opacity="0.65"/>
      <path d="M109 102 Q120 118 131 102 Z" fill="#e06f7d" stroke="#854b4d" stroke-width="2" stroke-linejoin="round"/>
    `;
  }
  if (actionId === 'angry') {
    return `
      <line x1="95" y1="78" x2="112" y2="85" stroke="#2c2638" stroke-width="3" stroke-linecap="round"/>
      <line x1="145" y1="78" x2="128" y2="85" stroke="#2c2638" stroke-width="3" stroke-linecap="round"/>
      <rect x="99" y="87" width="11" height="10" rx="4" fill="#2c354f"/>
      <rect x="130" y="87" width="11" height="10" rx="4" fill="#2c354f"/>
      <circle cx="102" cy="90" r="2" fill="#f7fafc"/>
      <circle cx="133" cy="90" r="2" fill="#f7fafc"/>
      <path d="M112 108 Q120 101 128 108" fill="none" stroke="#854b4d" stroke-width="2.4" stroke-linecap="round"/>
    `;
  }
  if (actionId === 'shy') {
    return `
      <rect x="102" y="84" width="10" height="13" rx="5" fill="#2c354f"/>
      <rect x="133" y="84" width="10" height="13" rx="5" fill="#2c354f"/>
      <circle cx="105" cy="88" r="2.2" fill="#f7fafc"/>
      <circle cx="136" cy="88" r="2.2" fill="#f7fafc"/>
      <ellipse cx="96" cy="100" rx="8.5" ry="4" fill="#f2798f" opacity="0.7"/>
      <ellipse cx="144" cy="100" rx="8.5" ry="4" fill="#f2798f" opacity="0.7"/>
      <line x1="92" y1="98" x2="90" y2="102" stroke="#d95970" stroke-width="1.3"/>
      <line x1="97" y1="98" x2="95" y2="102" stroke="#d95970" stroke-width="1.3"/>
      <line x1="143" y1="98" x2="141" y2="102" stroke="#d95970" stroke-width="1.3"/>
      <line x1="148" y1="98" x2="146" y2="102" stroke="#d95970" stroke-width="1.3"/>
      <path d="M115 106 Q117.5 103 120 106 Q122.5 109 125 106" fill="none" stroke="#854b4d" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  // idle
  return `
    <rect x="99" y="84" width="11" height="14" rx="5" fill="#2c354f"/>
    <rect x="130" y="84" width="11" height="14" rx="5" fill="#2c354f"/>
    <circle cx="102" cy="88" r="2.5" fill="#f7fafc"/>
    <circle cx="133" cy="88" r="2.5" fill="#f7fafc"/>
    <circle cx="106" cy="94" r="1.5" fill="#7ae6d7"/>
    <circle cx="137" cy="94" r="1.5" fill="#7ae6d7"/>
    <ellipse cx="96" cy="101" rx="5.5" ry="2.8" fill="#f29aa7" opacity="0.45"/>
    <ellipse cx="144" cy="101" rx="5.5" ry="2.8" fill="#f29aa7" opacity="0.45"/>
    <path d="M113 105 Q120 110 127 105" fill="none" stroke="#854b4d" stroke-width="2.2" stroke-linecap="round"/>
  `;
}

function renderPoseEffects(actionId) {
  if (actionId === 'happy') {
    return `
      <g fill="#f9e28c" stroke="#8f6f20" stroke-width="1">
        <polygon points="48,70 52,82 64,86 52,90 48,102 44,90 32,86 44,82"/>
        <polygon points="192,62 195,71 204,74 195,77 192,86 189,77 180,74 189,71"/>
        <polygon points="184,126 186,132 192,134 186,136 184,142 182,136 176,134 182,132"/>
        <polygon points="62,140 64,145 69,147 64,149 62,154 60,149 55,147 60,145"/>
      </g>
    `;
  }
  if (actionId === 'angry') {
    return `
      <g transform="translate(166 56)" fill="none" stroke="#ef6464" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M0 10 Q10 10 10 0"/>
        <path d="M16 0 Q16 10 26 10"/>
        <path d="M26 16 Q16 16 16 26"/>
        <path d="M10 26 Q10 16 0 16"/>
      </g>
      <circle cx="70" cy="64" r="6" fill="#e4e8f0" opacity="0.5"/>
      <circle cx="62" cy="54" r="4" fill="#e4e8f0" opacity="0.38"/>
    `;
  }
  if (actionId === 'shy') {
    return `
      <path d="M174 68 c-4 -6 -12 -2 -10 5 c2 5 10 9 10 9 s8 -4 10 -9 c2 -7 -6 -11 -10 -5 z" fill="#f29aa7" opacity="0.82"/>
      <path d="M62 84 c-3 -4 -8 -1 -7 3 c1 3 7 6 7 6 s6 -3 7 -6 c1 -4 -4 -7 -7 -3 z" fill="#f29aa7" opacity="0.56"/>
    `;
  }
  if (actionId === 'sit') {
    return `
      <circle cx="176" cy="84" r="3" fill="#c9d6f2" opacity="0.5"/>
      <circle cx="188" cy="70" r="4.5" fill="#c9d6f2" opacity="0.35"/>
    `;
  }
  return '';
}

export function renderCharacterSvg(actionId, equipped = {}) {
  const act = GLOW_BY_ACTION[actionId] ? actionId : 'idle';
  const glow = GLOW_BY_ACTION[act];
  const isSit = act === 'sit';
  const isHappy = act === 'happy';

  const topY = isSit ? 152 : isHappy ? 120 : 128;
  const headY = isSit ? 78 : isHappy ? 46 : 54;
  const legY = isSit ? 232 : isHappy ? 206 : 214;
  const legH = isSit ? 20 : 40;
  const shoeY = isSit ? 272 : isHappy ? 266 : 274;

  const legLeftX = act === 'angry' ? 93 : act === 'shy' ? 100 : 97;
  const legRightX = act === 'angry' ? 131 : act === 'shy' ? 124 : 127;

  const headRotate = act === 'wave' ? `rotate(4 120 ${headY + 38})` : act === 'shy' ? `rotate(-5 120 ${headY + 38})` : '';

  const headwearStyle = equipped.headwear?.style || null;
  const accessoryStyle = equipped.accessory?.style || null;
  const topStyle = equipped.top?.style || null;
  const bottomStyle = equipped.bottom?.style || null;
  const socksStyle = equipped.socks?.style || null;
  const shoesStyle = equipped.shoes?.style || null;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320" class="stmc-doll-svg" role="img" aria-label="实时角色换装立绘">
      <defs>
        <radialGradient id="stmcPoseGlow" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stop-color="${glow}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#171920" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="240" height="320" fill="url(#stmcPoseGlow)"/>
      <ellipse cx="120" cy="292" rx="${isSit ? 62 : 48}" ry="10" fill="#090b10" opacity="0.72"/>
      ${isSit ? `
        <rect x="64" y="218" width="112" height="18" rx="2" fill="#8b623c" stroke="#26190f" stroke-width="2.5"/>
        <rect x="68" y="221" width="104" height="5" fill="#b08256" opacity="0.6"/>
        <rect x="74" y="236" width="16" height="52" fill="#6b4829" stroke="#26190f" stroke-width="2.5"/>
        <rect x="150" y="236" width="16" height="52" fill="#6b4829" stroke="#26190f" stroke-width="2.5"/>
      ` : ''}
      <!-- 后发 -->
      <path d="M84 ${headY + 28} C75 ${headY + 58} 74 ${headY + 98} 80 ${headY + 130} L160 ${headY + 130} C166 ${headY + 98} 165 ${headY + 58} 156 ${headY + 28} Z" fill="#3a3347" stroke="#181520" stroke-width="3"/>
      <!-- 腿部素体 -->
      <rect x="${legLeftX}" y="${legY}" width="16" height="${legH + 22}" rx="4" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      <rect x="${legRightX}" y="${legY}" width="16" height="${legH + 22}" rx="4" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      <!-- 袜子层 -->
      ${renderSocks(socksStyle, legLeftX, legRightX, isSit)}
      <!-- 鞋子层 -->
      ${renderShoes(shoesStyle, legLeftX, legRightX, shoeY)}
      <!-- 下装与上衣之前的手臂（站姿/挥手/坐下/开心） -->
      ${act !== 'angry' && act !== 'shy' ? renderArms(act, topStyle, topY) : ''}
      <!-- 下装层 -->
      ${renderBottom(bottomStyle, act)}
      ${isSit ? `
        <circle cx="98" cy="215" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
        <circle cx="142" cy="215" r="8" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      ` : ''}
      <!-- 上衣层 -->
      ${renderTopTorso(topStyle, topY)}
      <!-- 饰品层 -->
      ${renderAccessory(accessoryStyle, topY)}
      <!-- 抱胸/害羞前景手臂 -->
      ${act === 'angry' || act === 'shy' ? renderArms(act, topStyle, topY) : ''}
      <!-- 脖子 -->
      <rect x="111" y="${headY + 58}" width="18" height="20" rx="5" fill="#f3d8c7" stroke="#1f1a24" stroke-width="2.5"/>
      <!-- 头部、表情、刘海与头饰层 -->
      <g ${headRotate ? `transform="${headRotate}"` : ''}>
        <g transform="translate(0 ${headY - 54})">
          <rect x="85" y="54" width="70" height="66" rx="30" fill="#f6dece" stroke="#1f1a24" stroke-width="2.5"/>
          <path d="M84 82 C84 52 102 44 120 44 C138 44 156 52 156 82 C150 74 142 69 134 74 C128 66 118 76 110 68 C102 74 94 70 84 82 Z" fill="#463d57" stroke="#181520" stroke-width="2.5" stroke-linejoin="round"/>
          ${renderFace(act)}
        </g>
        ${renderHeadwear(headwearStyle, headY)}
      </g>
      ${renderPoseEffects(act)}
    </svg>
  `;
}
