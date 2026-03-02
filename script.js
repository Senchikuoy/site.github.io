const buttons = Array.from(document.querySelectorAll('.menu > .menu-btn'));
const panels = Array.from(document.querySelectorAll('.panel-stage .panel'));
const panelStageEl = document.querySelector('.panel-stage');

let switchingPanel = false;

function switchPanel(targetId) {
  const nextPanel = document.getElementById(targetId);
  const currentPanel = document.querySelector('.panel-stage .panel.active');

  if (!nextPanel || !currentPanel || nextPanel === currentPanel || switchingPanel) {
    return;
  }

  switchingPanel = true;
  const currentIndex = panels.indexOf(currentPanel);
  const nextIndex = panels.indexOf(nextPanel);
  const forward = nextIndex > currentIndex;

  if (panelStageEl) {
    panelStageEl.style.minHeight = `${Math.max(currentPanel.offsetHeight, nextPanel.offsetHeight)}px`;
  }

  const outClass = forward ? 'exit-to-left' : 'exit-to-right';
  const inClass = forward ? 'enter-from-right' : 'enter-from-left';

  nextPanel.classList.add('active', inClass);
  currentPanel.classList.add(outClass);

  window.setTimeout(() => {
    currentPanel.classList.remove('active', 'exit-to-left', 'exit-to-right');
    nextPanel.classList.remove('enter-from-right', 'enter-from-left');

    if (panelStageEl) {
      panelStageEl.style.minHeight = `${nextPanel.offsetHeight}px`;
    }

    switchingPanel = false;
  }, 320);
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const targetId = button.dataset.target;
    buttons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    switchPanel(targetId);
  });
});

const ADMIN_PASSWORD = 'senchik_admin';
const STORAGE_KEY = 'senchik_profile_data';
const FALLBACK_AVATAR = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="%230c2f0a"/><text x="50%" y="54%" text-anchor="middle" fill="%23b8ff53" font-size="44" font-family="Consolas">Senchik</text></svg>';

const defaults = {
  profileName: 'Senchik',
  heroLead: 'Добро пожаловать на мой сайт , вот кнопки , чтобы ознакомится полностью с моей деятельностью.',
  aboutText: 'Senchik , человек под пседвонимом , который занимается ботами в телеграм, скриптами на всякие разные игры и сайтами',
  botName: 'Shop Bot',
  botDesc: 'Каталог и оформление заказов',
  botLink: 'https://t.me/example_shop_bot',
  photoSrc: 'assets/profile.jpg',
  trackSrc: 'tracks/Lil_Peep.mp3',
};

const profileNameEl = document.getElementById('profileName');
const heroLeadEl = document.getElementById('heroLead');
const aboutTextEl = document.getElementById('aboutText');
const shopBotCardEl = document.getElementById('shopBotCard');
const shopBotNameEl = document.getElementById('shopBotName');
const shopBotDescEl = document.getElementById('shopBotDesc');
const profilePhotoEl = document.getElementById('profilePhoto');
const favoriteTrackSourceEl = document.getElementById('favoriteTrackSource');

const adminModalEl = document.getElementById('adminModal');
const adminOverlayEl = document.getElementById('adminOverlay');
const closeAdminBtn = document.getElementById('closeAdminBtn');

const adminLoginEl = document.getElementById('adminLogin');
const adminControlsEl = document.getElementById('adminControls');
const adminPasswordEl = document.getElementById('adminPassword');
const togglePasswordBtn = document.getElementById('togglePasswordBtn');
const adminErrorEl = document.getElementById('adminError');
const adminStatusEl = document.getElementById('adminStatus');

const adminProfileNameEl = document.getElementById('adminProfileName');
const adminHeroLeadEl = document.getElementById('adminHeroLead');
const adminAboutTextEl = document.getElementById('adminAboutText');
const adminBotNameEl = document.getElementById('adminBotName');
const adminBotDescEl = document.getElementById('adminBotDesc');
const adminBotLinkEl = document.getElementById('adminBotLink');
const adminPhotoSrcEl = document.getElementById('adminPhotoSrc');
const adminTrackSrcEl = document.getElementById('adminTrackSrc');

const adminEnterBtn = document.getElementById('adminEnterBtn');
const previewBtn = document.getElementById('previewBtn');
const saveBtn = document.getElementById('saveBtn');
const discardBtn = document.getElementById('discardBtn');
const resetBtn = document.getElementById('resetBtn');
const logoutBtn = document.getElementById('logoutBtn');

const favoriteTrackEl = document.getElementById('favoriteTrack');
const trackPlayPauseBtn = document.getElementById('trackPlayPauseBtn');
const trackStopBtn = document.getElementById('trackStopBtn');
const trackVolumeEl = document.getElementById('trackVolume');
const trackStateEl = document.getElementById('trackState');

let profileClickCount = 0;
let profileClickTimer;

function getSavedData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { ...defaults, ...parsed };
  } catch {
    return { ...defaults };
  }
}

function applyData(data) {
  profileNameEl.textContent = data.profileName;
  heroLeadEl.textContent = data.heroLead;
  aboutTextEl.textContent = data.aboutText;
  shopBotNameEl.textContent = data.botName;
  shopBotDescEl.textContent = data.botDesc;
  shopBotCardEl.href = data.botLink;
  profilePhotoEl.src = data.photoSrc;
  favoriteTrackSourceEl.src = data.trackSrc;
  favoriteTrackEl.load();
  updateTrackUi('stopped');
}

function fillAdminForm(data) {
  adminProfileNameEl.value = data.profileName;
  adminHeroLeadEl.value = data.heroLead;
  adminAboutTextEl.value = data.aboutText;
  adminBotNameEl.value = data.botName;
  adminBotDescEl.value = data.botDesc;
  adminBotLinkEl.value = data.botLink;
  adminPhotoSrcEl.value = data.photoSrc;
  adminTrackSrcEl.value = data.trackSrc;
}

function collectFormData() {
  return {
    profileName: adminProfileNameEl.value.trim() || defaults.profileName,
    heroLead: adminHeroLeadEl.value.trim() || defaults.heroLead,
    aboutText: adminAboutTextEl.value.trim() || defaults.aboutText,
    botName: adminBotNameEl.value.trim() || defaults.botName,
    botDesc: adminBotDescEl.value.trim() || defaults.botDesc,
    botLink: adminBotLinkEl.value.trim() || defaults.botLink,
    photoSrc: adminPhotoSrcEl.value.trim() || defaults.photoSrc,
    trackSrc: adminTrackSrcEl.value.trim() || defaults.trackSrc,
  };
}

function showAdminControls(show) {
  adminLoginEl.classList.toggle('hidden', show);
  adminControlsEl.classList.toggle('hidden', !show);
}

function isTelegramLink(link) {
  return /^https:\/\/t\.me\/[A-Za-z0-9_]+$/.test(link);
}

function openAdminModal() {
  adminModalEl.classList.remove('hidden');
  adminStatusEl.textContent = '';
  adminErrorEl.textContent = '';
  adminPasswordEl.value = '';
  adminPasswordEl.type = 'password';
  togglePasswordBtn.textContent = 'Показать';
  togglePasswordBtn.setAttribute('aria-pressed', 'false');
  showAdminControls(false);
}

function closeAdminModal() {
  adminModalEl.classList.add('hidden');
  applyData(getSavedData());
}

adminEnterBtn.addEventListener('click', () => {
  if (adminPasswordEl.value !== ADMIN_PASSWORD) {
    adminErrorEl.textContent = 'Неверный пароль.';
    return;
  }

  adminErrorEl.textContent = '';
  adminPasswordEl.value = '';
  fillAdminForm(getSavedData());
  showAdminControls(true);
  adminStatusEl.textContent = 'Редактирование включено. Используй предпросмотр перед сохранением.';
});

adminPasswordEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    adminEnterBtn.click();
  }
});

togglePasswordBtn.addEventListener('click', () => {
  const hidden = adminPasswordEl.type === 'password';
  adminPasswordEl.type = hidden ? 'text' : 'password';
  togglePasswordBtn.textContent = hidden ? 'Скрыть' : 'Показать';
  togglePasswordBtn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
});

previewBtn.addEventListener('click', () => {
  const data = collectFormData();
  applyData(data);
  adminStatusEl.textContent = 'Предпросмотр применен. Нажми Сохранить, чтобы зафиксировать изменения.';
});

saveBtn.addEventListener('click', () => {
  const data = collectFormData();

  if (!isTelegramLink(data.botLink)) {
    adminStatusEl.textContent = 'Ссылка должна быть формата https://t.me/username_bot';
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  applyData(data);
  adminStatusEl.textContent = 'Изменения сохранены.';
});

discardBtn.addEventListener('click', () => {
  const savedData = getSavedData();
  fillAdminForm(savedData);
  applyData(savedData);
  adminStatusEl.textContent = 'Несохраненные изменения отменены.';
});

resetBtn.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  applyData(defaults);
  fillAdminForm(defaults);
  adminStatusEl.textContent = 'Данные сброшены к значениям по умолчанию.';
});

logoutBtn.addEventListener('click', () => {
  showAdminControls(false);
  adminStatusEl.textContent = '';
  adminErrorEl.textContent = '';
  applyData(getSavedData());
});

profileNameEl.addEventListener('click', () => {
  profileClickCount += 1;
  clearTimeout(profileClickTimer);

  if (profileClickCount >= 5) {
    profileClickCount = 0;
    openAdminModal();
    return;
  }

  profileClickTimer = setTimeout(() => {
    profileClickCount = 0;
  }, 1800);
});

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'a') {
    event.preventDefault();
    openAdminModal();
  }

  if (event.key === 'Escape' && !adminModalEl.classList.contains('hidden')) {
    closeAdminModal();
  }
});

closeAdminBtn.addEventListener('click', closeAdminModal);
adminOverlayEl.addEventListener('click', closeAdminModal);

const initialData = getSavedData();
applyData(initialData);

if (panelStageEl) {
  const activePanel = document.querySelector('.panel-stage .panel.active');
  if (activePanel) {
    panelStageEl.style.minHeight = `${activePanel.offsetHeight}px`;
  }
}

function updateTrackUi(state) {
  const icon = trackPlayPauseBtn.querySelector('.media-dot > span');
  if (!icon) {
    return;
  }

  trackPlayPauseBtn.classList.remove('is-active');
  trackStopBtn.classList.remove('is-active');

  if (state === 'playing') {
    trackPlayPauseBtn.classList.add('is-active');
    icon.className = 'icon-pause';
    trackStateEl.textContent = 'Трек играет.';
    return;
  }
  if (state === 'paused') {
    trackPlayPauseBtn.classList.add('is-active');
    icon.className = 'icon-play';
    trackStateEl.textContent = 'Трек на паузе.';
    return;
  }
  icon.className = 'icon-play';
  trackStopBtn.classList.add('is-active');
  trackStateEl.textContent = 'Трек остановлен.';
}

trackPlayPauseBtn.addEventListener('click', async () => {
  try {
    if (favoriteTrackEl.paused) {
      await favoriteTrackEl.play();
      updateTrackUi('playing');
    } else {
      favoriteTrackEl.pause();
      updateTrackUi('paused');
    }
  } catch {
    trackStateEl.textContent = 'Не удалось запустить трек. Проверь путь к файлу.';
  }
});

trackStopBtn.addEventListener('click', () => {
  favoriteTrackEl.pause();
  favoriteTrackEl.currentTime = 0;
  updateTrackUi('stopped');
});

trackVolumeEl.addEventListener('input', () => {
  favoriteTrackEl.volume = Number(trackVolumeEl.value);
});

favoriteTrackEl.addEventListener('ended', () => {
  updateTrackUi('stopped');
});

favoriteTrackEl.volume = Number(trackVolumeEl.value);

profilePhotoEl.addEventListener('error', () => {
  profilePhotoEl.src = FALLBACK_AVATAR;
});

const canvas = document.getElementById('matrix');
const ctx = canvas.getContext('2d');

const chars = '01SENCHIKBOT'.split('');
let columns = [];
let fontSize = 16;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  fontSize = window.innerWidth < 680 ? 13 : 16;

  const colCount = Math.floor(canvas.width / fontSize);
  columns = Array.from(
    { length: colCount },
    () => Math.floor((Math.random() * canvas.height) / fontSize),
  );
}

function drawMatrix() {
  ctx.fillStyle = 'rgba(0, 8, 2, 0.1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#7cff2f';
  ctx.font = `${fontSize}px Consolas`;

  columns.forEach((y, i) => {
    const char = chars[Math.floor(Math.random() * chars.length)];
    const x = i * fontSize;
    ctx.fillText(char, x, y * fontSize);

    if (y * fontSize > canvas.height && Math.random() > 0.975) {
      columns[i] = 0;
    } else {
      columns[i] = y + 1;
    }
  });
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
setInterval(drawMatrix, 38);


