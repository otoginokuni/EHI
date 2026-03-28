/* ============================================
   SCRIPT.JS — 网站交互逻辑
   
   A区：Rez互动、物件tooltip、饮料拖拽、进入B区
   B区：窗口系统、番茄钟、导航历史、画廊、聊天占位
============================================ */

// ---- 状态 ----
let currentZone = 'a';
let canHasBeenThrown = false;  // 饮料罐只能砸一次
let rezClickCount = 0;
let windowHistory = [];        // 导航历史
let currentOpenWindow = null;
let pomoInterval = null;
let pomoSeconds = 25 * 60;
let pomoRunning = false;

// ============================================
// Zone切换
// ============================================

function enterZoneB() {
  const overlay = document.getElementById('transition-overlay');
  overlay.classList.add('active');
  
  setTimeout(() => {
    document.getElementById('zone-a').classList.remove('active');
    document.getElementById('zone-b').classList.add('active');
    currentZone = 'b';
    
    setTimeout(() => {
      overlay.classList.remove('active');
    }, 400);
  }, 400);
}

function enterZoneA() {
  const overlay = document.getElementById('transition-overlay');
  overlay.classList.add('active');
  
  // 关闭所有窗口
  closeAllWindows();
  
  setTimeout(() => {
    document.getElementById('zone-b').classList.remove('active');
    document.getElementById('zone-a').classList.add('active');
    currentZone = 'a';
    
    setTimeout(() => {
      overlay.classList.remove('active');
    }, 400);
  }, 400);
}

// ============================================
// A区：Rez互动
// ============================================

const rezDialogues = [
  { text: "...什么东西??", face: "startled" },
  { text: "一定是熬出幻觉了...", face: "deadpan" },
  { text: "别碰我", face: "annoyed" },
  { text: "关你什么事", face: "annoyed" },
  { text: "等一下...你能接收到我的频率？", face: "curious" },
  { text: "你们不懂", face: "deadpan" },
  { text: "我之前在我们星球的时候...\n算了你听不懂", face: "sad" },
  { text: "...你还在？", face: "deadpan" },
];

const rezHitDialogue = { text: "caralho!!", face: "hit" };
const rezTooManyClicks = { text: "你够了啊", face: "annoyed" };

function clickRez() {
  rezClickCount++;
  
  let dialogue;
  if (rezClickCount > 8) {
    dialogue = rezTooManyClicks;
  } else {
    dialogue = rezDialogues[Math.floor(Math.random() * rezDialogues.length)];
  }
  
  showRezDialogue(dialogue);
  setRezFace(dialogue.face);
}

function showRezDialogue(dialogue) {
  const bubble = document.getElementById('speech-bubble');
  const text = document.getElementById('speech-text');
  
  text.textContent = dialogue.text;
  bubble.classList.add('show');
  
  // 几秒后消失
  clearTimeout(bubble._timeout);
  bubble._timeout = setTimeout(() => {
    bubble.classList.remove('show');
    // 恢复默认表情
    setTimeout(() => setRezFace('default'), 300);
  }, 3000);
}

/**
 * 设置Rez的表情
 * 【之后换成你的表情差分图片切换】
 * 现在用占位符的表情变化
 */
function setRezFace(face) {
  const eyeL = document.getElementById('rez-eye-l');
  const eyeR = document.getElementById('rez-eye-r');
  const mouth = document.getElementById('rez-mouth');
  
  if (!eyeL || !eyeR || !mouth) return;
  
  switch(face) {
    case 'startled':
      eyeL.textContent = '◉'; eyeR.textContent = '◉'; mouth.textContent = '○';
      break;
    case 'deadpan':
      eyeL.textContent = '—'; eyeR.textContent = '—'; mouth.textContent = '—';
      break;
    case 'annoyed':
      eyeL.textContent = '>'; eyeR.textContent = '<'; mouth.textContent = '△';
      break;
    case 'curious':
      eyeL.textContent = '?'; eyeR.textContent = '·'; mouth.textContent = 'o';
      break;
    case 'sad':
      eyeL.textContent = '·'; eyeR.textContent = '·'; mouth.textContent = '~';
      break;
    case 'hit':
      eyeL.textContent = '>'; eyeR.textContent = '<'; mouth.textContent = 'o';
      document.querySelector('.rez-character').classList.add('hit');
      setTimeout(() => document.querySelector('.rez-character').classList.remove('hit'), 400);
      break;
    default:
      eyeL.textContent = '·'; eyeR.textContent = '·'; mouth.textContent = '—';
  }
}

// ============================================
// A区：手办互动
// ============================================

const figureQuotes = [
  "这个是限定的...你们这些地球人不懂这个角色的好",
  "这个当时抢了三个小时",
  "这是genuine的好figure不是那些prize figure",
  "...不要碰。手上有油。",
  "这个角色的character arc被大部分人完全误读了",
];

function clickFigures() {
  const tooltip = document.getElementById('figures-tooltip');
  tooltip.textContent = figureQuotes[Math.floor(Math.random() * figureQuotes.length)];
  
  // 也让Rez说话
  showRezDialogue({ text: tooltip.textContent, face: 'deadpan' });
}

// ============================================
// A区：饮料罐拖拽
// ============================================

let isDragging = false;
let dragCan = null;

document.addEventListener('DOMContentLoaded', () => {
  const drinksHotspot = document.getElementById('hotspot-drinks');
  dragCan = document.getElementById('draggable-can');
  
  if (drinksHotspot) {
    drinksHotspot.addEventListener('mousedown', startDragCan);
    drinksHotspot.addEventListener('touchstart', startDragCan, { passive: false });
  }
  
  document.addEventListener('mousemove', moveDragCan);
  document.addEventListener('touchmove', moveDragCan, { passive: false });
  document.addEventListener('mouseup', dropCan);
  document.addEventListener('touchend', dropCan);
});

function startDragCan(e) {
  if (currentZone !== 'a') return;
  e.preventDefault();
  isDragging = true;
  dragCan.style.display = 'block';
  moveDragCan(e);
}

function moveDragCan(e) {
  if (!isDragging) return;
  e.preventDefault();
  const x = e.clientX || (e.touches && e.touches[0].clientX);
  const y = e.clientY || (e.touches && e.touches[0].clientY);
  dragCan.style.left = (x - 16) + 'px';
  dragCan.style.top = (y - 16) + 'px';
}

function dropCan(e) {
  if (!isDragging) return;
  isDragging = false;
  
  const x = e.clientX || (e.changedTouches && e.changedTouches[0].clientX);
  const y = e.clientY || (e.changedTouches && e.changedTouches[0].clientY);
  
  // 检查是否扔到了Rez身上
  const rez = document.getElementById('rez');
  const rezRect = rez.getBoundingClientRect();
  
  if (x >= rezRect.left && x <= rezRect.right && y >= rezRect.top && y <= rezRect.bottom) {
    if (!canHasBeenThrown) {
      // 砸中Rez！
      canHasBeenThrown = true;
      showRezDialogue(rezHitDialogue);
      setRezFace('hit');
      
      // 显示砸中特效
      const hit = document.getElementById('hit-effect');
      hit.style.display = 'block';
      hit.style.left = (x - 24) + 'px';
      hit.style.top = (y - 24) + 'px';
      setTimeout(() => { hit.style.display = 'none'; }, 500);
    } else {
      showRezDialogue({ text: "...你已经扔过一次了", face: "annoyed" });
    }
  }
  
  // 罐子消失
  dragCan.style.display = 'none';
}


// ============================================
// B区：窗口系统
// ============================================

function openWindow(id) {
  // 关闭当前窗口（如果有）
  if (currentOpenWindow) {
    document.getElementById('window-' + currentOpenWindow).style.display = 'none';
  }
  
  // 记录历史
  if (currentOpenWindow !== id) {
    windowHistory.push(currentOpenWindow);
  }
  
  // 打开新窗口
  const win = document.getElementById('window-' + id);
  if (win) {
    win.style.display = 'flex';
    currentOpenWindow = id;
    
    // 隐藏桌面icon
    document.getElementById('desktop-icons').style.opacity = '0';
    document.getElementById('desktop-icons').style.pointerEvents = 'none';
  }
}

function closeWindow(id) {
  const win = document.getElementById('window-' + id);
  if (win) {
    win.style.display = 'none';
  }
  
  if (currentOpenWindow === id) {
    currentOpenWindow = null;
    // 显示桌面icon
    document.getElementById('desktop-icons').style.opacity = '1';
    document.getElementById('desktop-icons').style.pointerEvents = 'auto';
  }
}

function closeAllWindows() {
  document.querySelectorAll('.popup-window').forEach(w => w.style.display = 'none');
  currentOpenWindow = null;
  const icons = document.getElementById('desktop-icons');
  if (icons) {
    icons.style.opacity = '1';
    icons.style.pointerEvents = 'auto';
  }
  windowHistory = [];
}

// 导航：上一步
function navBack() {
  if (currentOpenWindow) {
    closeWindow(currentOpenWindow);
  } else if (windowHistory.length > 0) {
    const prev = windowHistory.pop();
    if (prev) openWindow(prev);
  }
}

// 导航：下一步（重新打开上次关闭的窗口）
let lastClosed = null;
const originalCloseWindow = closeWindow;
closeWindow = function(id) {
  lastClosed = id;
  originalCloseWindow(id);
};

function navForward() {
  if (lastClosed && !currentOpenWindow) {
    openWindow(lastClosed);
  }
}

// ============================================
// B区：画廊
// ============================================

function switchGalleryFolder(btn, folder) {
  // 更新按钮状态
  document.querySelectorAll('.folder-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  
  // 筛选显示
  document.querySelectorAll('.gallery-item').forEach(item => {
    if (folder === 'all' || item.dataset.folder.includes(folder)) {
      item.style.display = 'block';
    } else {
      item.style.display = 'none';
    }
  });
}

function openLightbox(item) {
  const img = item.querySelector('img');
  if (!img) return;
  document.getElementById('lightbox-img').src = img.src;
  document.getElementById('lightbox').classList.add('show');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('show');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeLightbox();
    if (currentOpenWindow) closeWindow(currentOpenWindow);
  }
});

// ============================================
// B区：世界观
// ============================================

const loreDocs = {
  overview: {
    title: "SKINWALKER — SPECIES OVERVIEW",
    content: `<p>在这里写Skinwalker种族设定。</p>
    <p>可以写多段。支持HTML格式。</p>`
  },
  org: {
    title: "ANECHOIC SYSTEMS — [PARTIAL ACCESS]",
    content: `<p>在这里写Anechoic组织设定。</p>`
  },
  chars: {
    title: "PERSONNEL DATABASE",
    content: `<p>在这里写角色档案。</p>`
  },
  terms: {
    title: "SIGNAL TERMINOLOGY GLOSSARY",
    content: `<p>Band（频段）：组织单位/家族...</p>
    <p>在这里写术语表。</p>`
  },
};

function showLoreDoc(key) {
  const doc = loreDocs[key];
  if (!doc) return;
  
  const docEl = document.getElementById('lore-doc');
  docEl.innerHTML = `
    <h3 style="font-family:var(--font-ui);color:var(--cyan);font-size:15px;margin-bottom:12px;letter-spacing:1px;">
      ${doc.title}
    </h3>
    ${doc.content}
  `;
}

// ============================================
// B区：番茄钟
// ============================================

function updatePomoDisplay() {
  const min = Math.floor(pomoSeconds / 60).toString().padStart(2, '0');
  const sec = (pomoSeconds % 60).toString().padStart(2, '0');
  document.getElementById('pomo-display').textContent = min + ':' + sec;
}

function pomoStart() {
  if (pomoRunning) return;
  pomoRunning = true;
  document.getElementById('pomo-status').textContent = 'RUNNING';
  document.getElementById('pomo-display').style.color = 'var(--cyan)';
  
  pomoInterval = setInterval(() => {
    pomoSeconds--;
    updatePomoDisplay();
    
    if (pomoSeconds <= 0) {
      clearInterval(pomoInterval);
      pomoRunning = false;
      document.getElementById('pomo-status').textContent = 'COMPLETE';
      document.getElementById('pomo-display').style.color = 'var(--amber)';
      // 可以加提示音
    }
  }, 1000);
}

function pomoPause() {
  clearInterval(pomoInterval);
  pomoRunning = false;
  document.getElementById('pomo-status').textContent = 'PAUSED';
}

function pomoReset() {
  clearInterval(pomoInterval);
  pomoRunning = false;
  pomoSeconds = 25 * 60;
  updatePomoDisplay();
  document.getElementById('pomo-status').textContent = 'IDLE';
  document.getElementById('pomo-display').style.color = 'var(--cyan)';
}

// ============================================
// B区：聊天占位（之后接Twikoo/Supabase）
// ============================================

function sendMessage() {
  const nameInput = document.getElementById('chat-name');
  const msgInput = document.getElementById('chat-input');
  const messages = document.getElementById('chat-messages');
  
  const text = msgInput.value.trim();
  if (!text) return;
  
  const name = nameInput.value.trim() || 'anon';
  const now = new Date();
  const time = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
  
  const msg = document.createElement('div');
  msg.className = 'chat-msg';
  msg.innerHTML = `<span class="chat-name">${name}</span><span class="chat-time">${time}</span><span class="chat-text">${text}</span>`;
  messages.appendChild(msg);
  messages.scrollTop = messages.scrollHeight;
  
  msgInput.value = '';
  
  // 注意：这个目前只是本地显示，刷新就没了
  // 之后接Supabase/Twikoo就能持久化
}

// Enter发送
document.addEventListener('DOMContentLoaded', () => {
  const chatInput = document.getElementById('chat-input');
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
  }
});

// ============================================
// B区：音乐播放器占位
// ============================================

// 之后可以接真正的音频播放
function musicPrev() { /* TODO */ }
function musicNext() { /* TODO */ }
function musicToggle() {
  const btn = document.getElementById('music-play-btn');
  if (btn.textContent === '▶') {
    btn.textContent = '⏸';
    document.getElementById('music-info').querySelector('.music-title').textContent = 'no audio loaded';
  } else {
    btn.textContent = '▶';
  }
}

// ============================================
// 语言切换（中/英双语）
// ============================================

let currentLang = 'zh';

function setLang(lang) {
  currentLang = lang;
  
  document.querySelectorAll('[data-' + lang + ']').forEach(function(el) {
    var text = el.getAttribute('data-' + lang);
    if (text) el.textContent = text;
  });
  
  document.querySelectorAll('.lang-btn').forEach(function(btn) {
    btn.classList.remove('active');
  });
  document.querySelectorAll('.lang-btn').forEach(function(btn) {
    if ((lang === 'zh' && btn.textContent.trim() === '中') ||
        (lang === 'en' && btn.textContent.trim() === 'EN')) {
      btn.classList.add('active');
    }
  });
  
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  
  try { localStorage.setItem('site-lang', lang); } catch(e) {}
}

// 页面加载时恢复语言
document.addEventListener('DOMContentLoaded', function() {
  try {
    var saved = localStorage.getItem('site-lang');
    if (saved) setLang(saved);
  } catch(e) {}
  
  // 启动时钟
  updateClock();
  setInterval(updateClock, 1000);
  
  // 备忘录点击勾选
  document.querySelectorAll('.memo-line').forEach(function(line) {
    line.addEventListener('click', function() {
      this.classList.toggle('done');
    });
  });
});

// ============================================
// 顶部时钟
// ============================================

function updateClock() {
  const el = document.getElementById('top-clock');
  if (!el) return;
  const now = new Date();
  const h = now.getHours().toString().padStart(2, '0');
  const m = now.getMinutes().toString().padStart(2, '0');
  const s = now.getSeconds().toString().padStart(2, '0');
  el.textContent = h + ':' + m + ':' + s;
}

// ============================================
// 兴趣tab切换
// ============================================

function switchInterestTab(btn, category) {
  document.querySelectorAll('.interest-tab').forEach(function(t) {
    t.classList.remove('active');
  });
  btn.classList.add('active');
  
  document.querySelectorAll('.interest-content').forEach(function(c) {
    c.style.display = 'none';
  });
  var target = document.getElementById('interest-content-' + category);
  if (target) target.style.display = 'block';
}

// ============================================
// Profile子模块切换
// ============================================

function showProfileSection(btn, section) {
  // 更新nav状态
  document.querySelectorAll('.profile-nav-item').forEach(function(item) {
    item.classList.remove('active');
  });
  btn.classList.add('active');
  
  // 切换内容
  document.querySelectorAll('.profile-section-content').forEach(function(c) {
    c.style.display = 'none';
  });
  var target = document.getElementById('profile-section-' + section);
  if (target) target.style.display = 'block';
}
