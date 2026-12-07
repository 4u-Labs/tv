import { TV_CHANNELS, DEFAULT_VHS_TAPES, parseYouTubeId } from './catalog.js?v=1.0.9';
import { soundFX } from './audio.js?v=1.0.9';

const STORAGE_TAPES_KEY = 'retrotv_custom_tapes_v1';
const STORAGE_PREFS_KEY = 'retrotv_prefs_v1';
const STORAGE_LANG_KEY = 'retrotv_lang_v1';

const I18N = {
  pt: {
    startupHint: 'Aperte <strong>POWER</strong> no videocassete<span class="desktop-only"> (<kbd>P</kbd>)</span> para ligar',
    vcrBlueBottom: 'APERTE PLAY ► PARA REPRODUZIR',
    dockTapes: '📼 <span class="hide-xs">Fitas </span>VHS',
    dockSettings: '⚙️ Ajustes',
    dockGuide: '? Botões',
    dockLang: '<span class="hide-xs">🌐 </span>PT',
    vhsModalTitle: '📼 ESTANTE DE FITAS VHS',
    tabShelf: 'Fitas Disponíveis',
    tabRecord: 'Gravar Minha Fita',
    lblTapeName: 'Nome da Fita (etiqueta)',
    phTapeName: 'Ex: Sábado Animado 1994',
    lblTapeLinks: 'Links ou IDs do YouTube (um por linha)',
    btnSaveTape: '▶ Gravar e Inserir Fita',
    settingsTitle: '⚙️ AJUSTES BLAUPUNKT',
    lblVolume: 'Volume',
    lblCrt: 'Efeito Tubo CRT Sutil (scanlines)',
    lblLive: 'Modo TV Ao Vivo (entra no meio da programação)',
    lblScreenLock: 'Travar toque/mouse na tela da TV',
    lblScreenLockHint: 'Evita pausar o vídeo ao encostar ou passar o mouse na tela. Toque ou clique <strong>3 vezes rápidas</strong> na tela da TV para destravar (retrava ao trocar de canal ou fita).',
    osdUnlocked: 'TELA DESTRAVADA',
    osdUnlockedSub: 'Retrava ao trocar canal/fita',
    osdLocked: 'TELA TRAVADA',
    osdLockedSub: '3 toques na tela para destravar',
    lblCrop: 'Enquadramento da Tela',
    optCrop43: 'Preencher 4:3 (CRT Clássico)',
    optCrop169: 'Original 16:9 (Widescreen)',
    lblChannels: 'Canais de TV Sintonizados',
    lblShortcuts: 'Atalhos de Teclado',
    hubTitle: '4u-Labs — Aplicativos, suporte e comunidade',
    hubIntro: 'Conheça os aplicativos gratuitos, projetos open-source e canais oficiais do ecossistema <strong>4U.IA.BR / 4u-Labs</strong>.',
    hubSecInst: 'Institucional & Suporte',
    hubSecComm: 'Comunidade & Redes',
    hubPaypal: '☕ Apoiar projeto via PayPal',
    btnInsert: '▶ Inserir',
    btnDelete: 'Excluir',
    inDeck: 'NO APARELHO',
    videosCount: 'vídeo(s)',
    errTapeName: 'Digite um nome para a fita VHS.',
    errTapeLinks: 'Cole pelo menos um link ou ID válido do YouTube.',
    shortcutsHtml: '<span><kbd>P</kbd> Power</span><span><kbd>↑</kbd>/<kbd>↓</kbd> Canal</span><span><kbd>←</kbd>/<kbd>→</kbd> Volume</span><span><kbd>Espaço</kbd> Play/Pause</span><span><kbd>V</kbd> VCR / TV</span><span><kbd>E</kbd> Fitas VHS</span><span><kbd>M</kbd> Mudo</span><span><kbd>1</kbd>–<kbd>8</kbd> Canal direto</span>'
  },
  en: {
    startupHint: 'Press <strong>POWER</strong> on the VCR<span class="desktop-only"> (<kbd>P</kbd>)</span> to turn on',
    vcrBlueBottom: 'PRESS PLAY ► TO WATCH TAPE',
    dockTapes: '📼 <span class="hide-xs">VHS </span>Tapes',
    dockSettings: '⚙️ Settings',
    dockGuide: '? Buttons',
    dockLang: '<span class="hide-xs">🌐 </span>EN',
    vhsModalTitle: '📼 VHS TAPE SHELF',
    tabShelf: 'Available Tapes',
    tabRecord: 'Record My Tape',
    lblTapeName: 'Tape Label Name',
    phTapeName: 'Ex: Saturday Morning 1994',
    lblTapeLinks: 'YouTube Links or IDs (one per line)',
    btnSaveTape: '▶ Record & Insert Tape',
    settingsTitle: '⚙️ BLAUPUNKT SETTINGS',
    lblVolume: 'Volume',
    lblCrt: 'Subtle CRT Tube Effect (scanlines)',
    lblLive: 'Live TV Mode (tunes mid-broadcast)',
    lblScreenLock: 'Lock touch/mouse on TV screen',
    lblScreenLockHint: 'Prevents accidental pauses on the screen. Tap or click <strong>3 times quickly</strong> on the TV screen to unlock (relocks when changing channel or tape).',
    osdUnlocked: 'SCREEN UNLOCKED',
    osdUnlockedSub: 'Relocks on channel/tape change',
    osdLocked: 'SCREEN LOCKED',
    osdLockedSub: 'Triple-tap screen to unlock',
    lblCrop: 'Screen Aspect Ratio',
    optCrop43: 'Fill 4:3 (Classic CRT)',
    optCrop169: 'Original 16:9 (Widescreen)',
    lblChannels: 'Tuned TV Channels',
    lblShortcuts: 'Keyboard Shortcuts',
    hubTitle: '4u-Labs — Apps, support and community',
    hubIntro: 'Explore free web apps, open-source projects, and official channels from the <strong>4U.IA.BR / 4u-Labs</strong> ecosystem.',
    hubSecInst: 'Institutional & Support',
    hubSecComm: 'Community & Social',
    hubPaypal: '☕ Support via PayPal',
    btnInsert: '▶ Insert',
    btnDelete: 'Delete',
    inDeck: 'IN VCR',
    videosCount: 'video(s)',
    errTapeName: 'Please enter a name for the VHS tape.',
    errTapeLinks: 'Paste at least one valid YouTube link or ID.',
    shortcutsHtml: '<span><kbd>P</kbd> Power</span><span><kbd>↑</kbd>/<kbd>↓</kbd> Channel</span><span><kbd>←</kbd>/<kbd>→</kbd> Volume</span><span><kbd>Space</kbd> Play/Pause</span><span><kbd>V</kbd> VCR / TV</span><span><kbd>E</kbd> VHS Tapes</span><span><kbd>M</kbd> Mute</span><span><kbd>1</kbd>–<kbd>8</kbd> Direct channel</span>'
  }
};

const state = {
  lang: 'pt',
  powered: false,
  mode: 'TV', // 'TV' | 'VCR'
  channelIndex: 0,
  tapeId: DEFAULT_VHS_TAPES[0].id,
  videoIndex: 0,
  vcrState: 'PLAY', // 'PLAY' | 'PAUS' | 'STOP'
  volume: 75,
  muted: false,
  crtEnabled: true,
  cropMode: '4:3',
  liveSync: true,
  screenLock: true,
  screenTempUnlocked: false,
  customTapes: [],
  failedIds: new Set(),
  playerReady: false,
  pendingLoad: null,
  staticRaf: null,
  staticTimer: null,
  osdTimer: null,
  guideTimer: null,
  keypadBuffer: '',
  keypadTimer: null,
  vfdFlashTimer: null,
  vfdFlashText: null
};

let ytPlayer = null;

// DOM references
const el = {
  tvRig: document.getElementById('tv-rig'),
  ytWrap: document.getElementById('yt-player-wrap'),
  vcrBlueScreen: document.getElementById('vcr-blue-screen'),
  vcrBlueTape: document.getElementById('vcr-blue-tape'),
  vhsPauseGlitch: document.getElementById('vhs-pause-glitch'),
  staticCanvas: document.getElementById('crt-static-canvas'),
  crtOffOverlay: document.getElementById('crt-off-overlay'),
  crtEffects: document.getElementById('crt-effects'),
  crtOsd: document.getElementById('crt-osd'),
  crtShield: document.getElementById('crt-shield'),
  osdMain: document.getElementById('osd-main'),
  osdSub: document.getElementById('osd-sub'),
  osdTitle: document.getElementById('osd-title'),
  vcrReadout: document.getElementById('vcr-readout'),
  indVcr: document.getElementById('ind-vcr'),
  indTv: document.getElementById('ind-tv'),
  indSp: document.getElementById('ind-sp'),
  tvLedDigits: document.getElementById('tv-led-digits'),
  dockMute: document.getElementById('dock-mute'),
  dockVolume: document.getElementById('dock-volume'),
  dockTapes: document.getElementById('dock-tapes'),
  dockSettings: document.getElementById('dock-settings'),
  dockGuide: document.getElementById('dock-guide'),
  dockLang: document.getElementById('dock-lang'),
  dockHub: document.getElementById('dock-hub'),
  vhsModal: document.getElementById('vhs-modal'),
  closeVhsModal: document.getElementById('close-vhs-modal'),
  tapeGrid: document.getElementById('tape-grid'),
  customTapeForm: document.getElementById('custom-tape-form'),
  customTapeName: document.getElementById('custom-tape-name'),
  customTapeLinks: document.getElementById('custom-tape-links'),
  customTapeFeedback: document.getElementById('custom-tape-feedback'),
  settingsModal: document.getElementById('settings-modal'),
  closeSettingsModal: document.getElementById('close-settings-modal'),
  hubModal: document.getElementById('hub-modal'),
  closeHubModal: document.getElementById('close-hub-modal'),
  settingsVolume: document.getElementById('settings-volume'),
  settingsVolumeVal: document.getElementById('settings-volume-val'),
  toggleCrt: document.getElementById('toggle-crt'),
  toggleLive: document.getElementById('toggle-live'),
  toggleScreenLock: document.getElementById('toggle-screen-lock'),
  selectCrop: document.getElementById('select-crop'),
  settingsChannelList: document.getElementById('settings-channel-list')
};

/* =========================================
   PERSISTENCE & CATALOG HELPERS
   ========================================= */
function loadSavedData() {
  try {
    const savedLang = localStorage.getItem(STORAGE_LANG_KEY);
    if (savedLang === 'pt' || savedLang === 'en') state.lang = savedLang;
  } catch {
    state.lang = 'pt';
  }

  try {
    const rawTapes = localStorage.getItem(STORAGE_TAPES_KEY);
    if (rawTapes) {
      const parsed = JSON.parse(rawTapes);
      if (Array.isArray(parsed)) state.customTapes = parsed;
    }
  } catch {
    state.customTapes = [];
  }

  try {
    const rawPrefs = localStorage.getItem(STORAGE_PREFS_KEY);
    if (rawPrefs) {
      const p = JSON.parse(rawPrefs);
      if (typeof p.volume === 'number') state.volume = Math.max(0, Math.min(100, p.volume));
      if (typeof p.muted === 'boolean') state.muted = p.muted;
      if (typeof p.crtEnabled === 'boolean') state.crtEnabled = p.crtEnabled;
      if (p.cropMode === '4:3' || p.cropMode === '16:9') state.cropMode = p.cropMode;
      if (typeof p.liveSync === 'boolean') state.liveSync = p.liveSync;
      if (typeof p.screenLock === 'boolean') state.screenLock = p.screenLock;
    }
  } catch {
    // Use defaults
  }
}

function savePrefs() {
  try {
    localStorage.setItem(
      STORAGE_PREFS_KEY,
      JSON.stringify({
        volume: state.volume,
        muted: state.muted,
        crtEnabled: state.crtEnabled,
        cropMode: state.cropMode,
        liveSync: state.liveSync,
        screenLock: state.screenLock
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function saveCustomTapes() {
  try {
    localStorage.setItem(STORAGE_TAPES_KEY, JSON.stringify(state.customTapes));
  } catch {
    // Ignore storage quota errors
  }
}

function getAllTapes() {
  return [...DEFAULT_VHS_TAPES, ...state.customTapes];
}

function getCurrentTape() {
  return getAllTapes().find((t) => t.id === state.tapeId) || DEFAULT_VHS_TAPES[0];
}

function getCurrentChannel() {
  return TV_CHANNELS[state.channelIndex] || TV_CHANNELS[0];
}

function getCurrentList() {
  return state.mode === 'TV' ? getCurrentChannel().videos : getCurrentTape().videos;
}

/* =========================================
   YOUTUBE IFRAME PLAYER API
   ========================================= */
function initYouTubeAPI() {
  window.onYouTubeIframeAPIReady = () => {
    const playerVars = {
      autoplay: 0,
      controls: 0,
      rel: 0,
      iv_load_policy: 3,
      playsinline: 1,
      modestbranding: 1
    };
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new window.YT.Player('yt-player', {
      videoId: getCurrentChannel().videos[0].id,
      playerVars,
      events: {
        onReady: () => {
          state.playerReady = true;
          applyAudioSettings();
          if (state.pendingLoad) {
            const { id, startSeconds } = state.pendingLoad;
            state.pendingLoad = null;
            playVideoById(id, startSeconds);
          }
        },
        onStateChange: onPlayerStateChange,
        onError: onPlayerError
      }
    });
  };

  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
}

function playVideoById(videoId, startSeconds = 0) {
  if (!state.powered) return;
  if (!state.playerReady || !ytPlayer || typeof ytPlayer.loadVideoById !== 'function') {
    state.pendingLoad = { id: videoId, startSeconds };
    return;
  }
  applyAudioSettings();
  ytPlayer.loadVideoById({ videoId, startSeconds });
}

function onPlayerStateChange(event) {
  if (!window.YT || !state.powered) return;
  if (event.data === window.YT.PlayerState.ENDED) {
    if (state.mode === 'VCR' && state.vcrState === 'STOP') return;
    advanceVideo(1, false);
  }
}

function onPlayerError(event) {
  if (!state.powered) return;
  const list = getCurrentList();
  const current = list[state.videoIndex];
  if (current) {
    state.failedIds.add(current.id);
  }
  // Codes 2, 5, 100, 101, 150 indicate unplayable or embed-disabled videos
  const playableIdx = findNextPlayableIndex(list, state.videoIndex, 1);
  if (playableIdx === -1) {
    showOSD('SEM SINAL', state.mode === 'TV' ? getCurrentChannel().name : getCurrentTape().label, 'Vídeos indisponíveis neste canal');
    showStaticBurst(650);
    return;
  }
  showOSD('SEM SINAL', 'PULANDO...', `Erro ${event?.data ?? ''} no vídeo anterior`);
  showStaticBurst(320);
  state.videoIndex = playableIdx;
  const nextVideo = list[state.videoIndex];
  playVideoById(nextVideo.id, 0);
}

function findNextPlayableIndex(list, fromIdx, step = 1) {
  if (!list.length) return -1;
  for (let offset = 1; offset <= list.length; offset++) {
    const idx = (fromIdx + offset * step + list.length) % list.length;
    if (!state.failedIds.has(list[idx].id)) {
      return idx;
    }
  }
  return -1;
}

/* =========================================
   CRT STATIC CANVAS & OSD
   ========================================= */
function renderStaticFrame() {
  const canvas = el.staticCanvas;
  if (canvas.classList.contains('hidden')) {
    state.staticRaf = null;
    return;
  }
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() * 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 235;
  }
  ctx.putImageData(imgData, 0, 0);
  state.staticRaf = requestAnimationFrame(renderStaticFrame);
}

function showStaticBurst(durationMs = 360) {
  if (!state.powered) return;
  if (el.staticCanvas.width !== 240) {
    el.staticCanvas.width = 240;
    el.staticCanvas.height = 180;
  }
  el.staticCanvas.classList.remove('hidden');
  if (!state.staticRaf) {
    state.staticRaf = requestAnimationFrame(renderStaticFrame);
  }
  soundFX.staticBurst(durationMs);

  clearTimeout(state.staticTimer);
  state.staticTimer = setTimeout(() => {
    el.staticCanvas.classList.add('hidden');
  }, durationMs);
}

function showOSD(main, sub = '', title = '') {
  if (!state.powered) return;
  el.osdMain.textContent = main;
  el.osdSub.textContent = sub;
  el.osdTitle.textContent = title;
  el.crtOsd.classList.add('visible');

  clearTimeout(state.osdTimer);
  state.osdTimer = setTimeout(() => {
    el.crtOsd.classList.remove('visible');
  }, 3200);
}

function flashVfd(text, ms = 900) {
  state.vfdFlashText = text;
  updateDisplays();
  clearTimeout(state.vfdFlashTimer);
  state.vfdFlashTimer = setTimeout(() => {
    state.vfdFlashText = null;
    updateDisplays();
  }, ms);
}

/* =========================================
   HARDWARE DISPLAYS & VISUAL SYNC
   ========================================= */
function formatStandbyClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function updateDisplays() {
  document.body.classList.toggle('tv-powered', state.powered);

  // VCR Indicators
  el.indVcr.classList.toggle('active', state.powered && state.mode === 'VCR');
  el.indTv.classList.toggle('active-green', state.powered && state.mode === 'TV');
  el.indSp.classList.toggle('active-green', state.powered && state.mode === 'VCR');

  // VCR VFD readout
  if (!state.powered) {
    el.vcrReadout.textContent = formatStandbyClock();
    el.tvLedDigits.textContent = '';
  } else {
    if (state.vfdFlashText) {
      el.vcrReadout.textContent = state.vfdFlashText;
    } else if (state.mode === 'TV') {
      el.vcrReadout.textContent = `CH${getCurrentChannel().number}`;
    } else {
      el.vcrReadout.textContent = state.vcrState;
    }

    el.tvLedDigits.textContent = state.mode === 'TV' ? getCurrentChannel().number : 'AV';
  }

  // VCR Blue Screen & Pause Glitch
  const showBlue = state.powered && state.mode === 'VCR' && state.vcrState === 'STOP';
  el.vcrBlueScreen.classList.toggle('hidden', !showBlue);
  el.vcrBlueTape.textContent = `${getCurrentTape().brand} • ${getCurrentTape().label}`;

  const showPauseGlitch = state.powered && state.mode === 'VCR' && state.vcrState === 'PAUS';
  el.vhsPauseGlitch.classList.toggle('hidden', !showPauseGlitch);

  // CRT Effects, Shield & Crop
  el.crtEffects.classList.toggle('effects-off', !state.crtEnabled);
  el.crtShield.classList.toggle('unlocked', !state.screenLock || state.screenTempUnlocked);
  el.ytWrap.classList.toggle('crop-4-3', state.cropMode === '4:3');
  el.ytWrap.classList.toggle('fit-16-9', state.cropMode === '16:9');

  // Dock & Settings sync
  el.dockVolume.value = String(state.volume);
  el.settingsVolume.value = String(state.volume);
  el.settingsVolumeVal.textContent = `${state.volume}%`;
  el.dockMute.textContent = state.muted || state.volume === 0 ? '🔇' : '🔊';
  el.toggleCrt.checked = state.crtEnabled;
  el.toggleLive.checked = state.liveSync;
  el.toggleScreenLock.checked = state.screenLock;
  el.selectCrop.value = state.cropMode;

  renderTapeHotspots();
  renderSettingsChannels();
  if (!el.vhsModal.classList.contains('hidden')) {
    renderTapeGrid();
  }
}

function applyAudioSettings() {
  soundFX.setMuted(state.muted);
  if (!state.playerReady || !ytPlayer) return;
  try {
    if (state.muted) {
      ytPlayer.mute();
    } else {
      ytPlayer.unMute();
      ytPlayer.setVolume(state.volume);
    }
  } catch {
    // Ignore before player attaches
  }
}

/* =========================================
   CORE PLAYBACK & TV/VCR ACTIONS
   ========================================= */
function tuneCurrentSource(withStatic = true) {
  if (!state.powered) return;
  const list = getCurrentList();
  if (!list.length) return;

  let startSeconds = 0;
  if (state.mode === 'TV' && state.liveSync) {
    // Deterministic "on air" program selection cycling every 45s
    const slot = Math.floor(Date.now() / 45000);
    state.videoIndex = slot % list.length;
    startSeconds = Math.floor((Date.now() / 1000) % 24);
  } else {
    state.videoIndex = Math.max(0, Math.min(state.videoIndex, list.length - 1));
  }

  if (state.failedIds.has(list[state.videoIndex].id)) {
    const valid = findNextPlayableIndex(list, state.videoIndex, 1);
    if (valid !== -1) state.videoIndex = valid;
  }

  const video = list[state.videoIndex];
  if (withStatic) showStaticBurst(340);

  if (state.mode === 'TV') {
    const ch = getCurrentChannel();
    showOSD(`CH ${ch.number}`, ch.name, video.title);
    playVideoById(video.id, startSeconds);
  } else {
    const tape = getCurrentTape();
    if (state.vcrState === 'STOP') {
      if (state.playerReady && ytPlayer) ytPlayer.pauseVideo();
      showOSD('AV • STOP ■', tape.label, `${tape.videos.length} vídeos na fita`);
    } else {
      state.vcrState = 'PLAY';
      showOSD('AV • PLAY ►', tape.label, video.title);
      playVideoById(video.id, 0);
    }
  }
  updateDisplays();
}

function advanceVideo(step = 1, withStatic = true) {
  if (!state.powered) return;
  const list = getCurrentList();
  if (!list.length) return;

  const nextIdx = findNextPlayableIndex(list, state.videoIndex, step);
  state.videoIndex = nextIdx !== -1 ? nextIdx : (state.videoIndex + step + list.length) % list.length;
  const video = list[state.videoIndex];

  if (withStatic) showStaticBurst(260);
  if (state.mode === 'VCR') state.vcrState = 'PLAY';

  const label = state.mode === 'TV' ? `CH ${getCurrentChannel().number}` : 'AV • PLAY ►';
  const sub = state.mode === 'TV' ? getCurrentChannel().name : getCurrentTape().label;
  showOSD(label, sub, video.title);
  playVideoById(video.id, 0);
  updateDisplays();
}

function togglePower() {
  soundFX.click();
  state.powered = !state.powered;
  state.screenTempUnlocked = false;

  if (state.powered) {
    soundFX.powerOn();
    el.crtOffOverlay.classList.remove('turning-off');
    el.crtOffOverlay.classList.add('turning-on');
    setTimeout(() => el.crtOffOverlay.classList.remove('turning-on'), 360);
    updateDisplays();
    tuneCurrentSource(true);
  } else {
    soundFX.powerOff();
    el.crtOffOverlay.classList.remove('turning-on');
    el.crtOffOverlay.classList.add('turning-off');
    setTimeout(() => el.crtOffOverlay.classList.remove('turning-off'), 300);
    el.crtOsd.classList.remove('visible');
    if (state.playerReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      ytPlayer.pauseVideo();
    }
    updateDisplays();
  }
}

function switchMode(targetMode) {
  soundFX.click();
  if (!state.powered) togglePower();
  state.screenTempUnlocked = false;
  state.mode = targetMode || (state.mode === 'TV' ? 'VCR' : 'TV');
  state.videoIndex = 0;
  if (state.mode === 'VCR') state.vcrState = 'PLAY';
  tuneCurrentSource(true);
}

function changeChannel(delta) {
  soundFX.click();
  if (!state.powered) togglePower();
  state.screenTempUnlocked = false;
  state.mode = 'TV';
  state.channelIndex = (state.channelIndex + delta + TV_CHANNELS.length) % TV_CHANNELS.length;
  tuneCurrentSource(true);
}

function tuneChannelNumber(num) {
  const idx = TV_CHANNELS.findIndex((c) => Number(c.number) === num);
  if (idx === -1) return;
  if (!state.powered) togglePower();
  state.screenTempUnlocked = false;
  state.mode = 'TV';
  state.channelIndex = idx;
  tuneCurrentSource(true);
}

function handleDigitInput(digit) {
  soundFX.click();
  state.keypadBuffer = (state.keypadBuffer + digit).slice(-2);
  clearTimeout(state.keypadTimer);

  const n = Number(state.keypadBuffer);
  if (state.keypadBuffer.length === 2 || (n >= 1 && n <= TV_CHANNELS.length && state.keypadBuffer !== '0')) {
    if (n >= 1 && n <= TV_CHANNELS.length) {
      state.keypadBuffer = '';
      tuneChannelNumber(n);
      return;
    }
  }
  state.keypadTimer = setTimeout(() => {
    const val = Number(state.keypadBuffer);
    state.keypadBuffer = '';
    if (val >= 1 && val <= TV_CHANNELS.length) {
      tuneChannelNumber(val);
    } else if (state.powered) {
      showOSD(`CH ${String(val).padStart(2, '0')}`, 'CANAL VAZIO');
    }
  }, 650);
}

function vcrPlay() {
  soundFX.click();
  if (!state.powered) togglePower();
  state.mode = 'VCR';
  if (state.vcrState === 'PAUS' && state.playerReady && ytPlayer) {
    state.vcrState = 'PLAY';
    ytPlayer.playVideo();
    showOSD('PLAY ►', getCurrentTape().label, getCurrentList()[state.videoIndex]?.title || '');
    updateDisplays();
    return;
  }
  state.vcrState = 'PLAY';
  tuneCurrentSource(false);
}

function vcrPause() {
  soundFX.click();
  if (!state.powered) return;
  if (state.mode === 'VCR') {
    if (state.vcrState === 'PAUS') {
      vcrPlay();
      return;
    }
    state.vcrState = 'PAUS';
    if (state.playerReady && ytPlayer) ytPlayer.pauseVideo();
    showOSD('STILL ❚❚', getCurrentTape().label, getCurrentList()[state.videoIndex]?.title || '');
  } else {
    if (state.playerReady && ytPlayer) {
      const ytState = ytPlayer.getPlayerState?.();
      if (ytState === 2) {
        ytPlayer.playVideo();
        showOSD('PLAY ►', getCurrentChannel().name);
      } else {
        ytPlayer.pauseVideo();
        showOSD('PAUSA ❚❚', getCurrentChannel().name);
      }
    }
  }
  updateDisplays();
}

function vcrStop() {
  soundFX.click();
  if (!state.powered) return;
  state.mode = 'VCR';
  state.vcrState = 'STOP';
  if (state.playerReady && ytPlayer) ytPlayer.pauseVideo();
  showOSD('STOP ■', getCurrentTape().label);
  updateDisplays();
}

function vcrSeek(direction) {
  soundFX.click();
  if (!state.powered) return;
  flashVfd(direction > 0 ? 'FF>>' : '<<RW', 700);
  if (state.mode === 'VCR') {
    advanceVideo(direction, true);
  } else {
    changeChannel(direction);
  }
}

function insertTape(tapeId) {
  soundFX.vhsLoad();
  if (!state.powered) {
    state.powered = true;
    soundFX.powerOn();
  }
  state.screenTempUnlocked = false;
  state.tapeId = tapeId;
  state.mode = 'VCR';
  state.vcrState = 'PLAY';
  state.videoIndex = 0;
  closeModals();
  flashVfd('LOAD', 900);
  tuneCurrentSource(true);
}

function setVolume(vol) {
  state.volume = Math.max(0, Math.min(100, vol));
  if (state.volume > 0 && state.muted) state.muted = false;
  applyAudioSettings();
  savePrefs();
  updateDisplays();

  if (state.powered) {
    const bars = Math.round(state.volume / 10);
    const barStr = '|'.repeat(bars) + '-'.repeat(10 - bars);
    showOSD(state.muted ? 'MUDO' : `VOL ${barStr}`, `${state.volume}%`);
  }
}

function toggleMute() {
  soundFX.click();
  state.muted = !state.muted;
  applyAudioSettings();
  savePrefs();
  updateDisplays();
  if (state.powered) {
    showOSD(state.muted ? 'SOM DESLIGADO' : `VOL ${state.volume}%`);
  }
}

/* =========================================
   MODALS & UI RENDERERS
   ========================================= */
function openVhsModal(initialTab = 'shelf') {
  soundFX.click();
  flashVfd('EJCT', 900);
  el.vhsModal.classList.remove('hidden');
  el.settingsModal.classList.add('hidden');
  el.hubModal.classList.add('hidden');
  switchVhsTab(initialTab);
  renderTapeGrid();
}

function openSettingsModal() {
  soundFX.click();
  el.settingsModal.classList.remove('hidden');
  el.vhsModal.classList.add('hidden');
  el.hubModal.classList.add('hidden');
  updateDisplays();
}

function openHubModal() {
  soundFX.click();
  el.hubModal.classList.remove('hidden');
  el.vhsModal.classList.add('hidden');
  el.settingsModal.classList.add('hidden');
}

function closeModals() {
  el.vhsModal.classList.add('hidden');
  el.settingsModal.classList.add('hidden');
  el.hubModal.classList.add('hidden');
}

function applyLanguage() {
  const t = I18N[state.lang] || I18N.pt;
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'pt-BR';
  document.getElementById('startup-hint-text').innerHTML = t.startupHint;
  document.getElementById('vcr-blue-bottom').textContent = t.vcrBlueBottom;
  el.dockTapes.innerHTML = t.dockTapes;
  el.dockSettings.textContent = t.dockSettings;
  el.dockGuide.textContent = t.dockGuide;
  el.dockLang.innerHTML = t.dockLang;
  document.getElementById('vhs-modal-title').textContent = t.vhsModalTitle;
  document.getElementById('tab-btn-shelf').textContent = t.tabShelf;
  document.getElementById('tab-btn-record').textContent = t.tabRecord;
  document.getElementById('lbl-tape-name').textContent = t.lblTapeName;
  el.customTapeName.placeholder = t.phTapeName;
  document.getElementById('lbl-tape-links').textContent = t.lblTapeLinks;
  document.getElementById('btn-save-tape').textContent = t.btnSaveTape;
  document.getElementById('settings-modal-title').textContent = t.settingsTitle;
  document.getElementById('lbl-volume').textContent = t.lblVolume;
  document.getElementById('lbl-crt').textContent = t.lblCrt;
  document.getElementById('lbl-live').textContent = t.lblLive;
  document.getElementById('lbl-screen-lock').textContent = t.lblScreenLock;
  document.getElementById('lbl-screen-lock-hint').innerHTML = t.lblScreenLockHint;
  document.getElementById('lbl-crop').textContent = t.lblCrop;
  document.getElementById('opt-crop-43').textContent = t.optCrop43;
  document.getElementById('opt-crop-169').textContent = t.optCrop169;
  document.getElementById('lbl-channels-title').textContent = t.lblChannels;
  document.getElementById('lbl-shortcuts-title').textContent = t.lblShortcuts;
  document.getElementById('shortcuts-grid').innerHTML = t.shortcutsHtml;
  document.getElementById('hub-modal-title').textContent = t.hubTitle;
  document.getElementById('hub-intro-text').innerHTML = t.hubIntro;
  document.getElementById('hub-sec-inst').textContent = t.hubSecInst;
  document.getElementById('hub-sec-comm').textContent = t.hubSecComm;
  document.getElementById('hub-paypal-btn').textContent = t.hubPaypal;
  if (!el.vhsModal.classList.contains('hidden')) renderTapeGrid();
}

function switchVhsTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.getElementById('tab-shelf').classList.toggle('active', tabName === 'shelf');
  document.getElementById('tab-record').classList.toggle('active', tabName === 'record');
}

function renderTapeHotspots() {
  document.querySelectorAll('.hs-tape').forEach((btn) => {
    const isActive = state.powered && state.mode === 'VCR' && btn.dataset.tapeId === state.tapeId;
    btn.classList.toggle('active', isActive);
  });
}

function renderTapeGrid() {
  const t = I18N[state.lang] || I18N.pt;
  const tapes = getAllTapes();
  el.tapeGrid.innerHTML = '';
  tapes.forEach((tape) => {
    const isActive = state.mode === 'VCR' && state.tapeId === tape.id;
    const card = document.createElement('div');
    card.className = `tape-card${isActive ? ' active' : ''}`;
    card.style.setProperty('--tape-accent', tape.accent || '#c93b2b');

    const info = document.createElement('div');
    info.className = 'tape-card-info';
    info.innerHTML = `
      <h3>${escapeHtml(tape.label)}</h3>
      <div class="tape-card-meta">${escapeHtml(tape.brand)} • ${tape.videos.length} ${t.videosCount}${isActive ? ` • ${t.inDeck}` : ''}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'tape-card-actions';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'primary-btn';
    playBtn.textContent = t.btnInsert;
    playBtn.addEventListener('click', () => insertTape(tape.id));
    actions.appendChild(playBtn);

    if (tape.custom) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'danger-btn';
      delBtn.textContent = t.btnDelete;
      delBtn.addEventListener('click', () => {
        state.customTapes = state.customTapes.filter((t) => t.id !== tape.id);
        if (state.tapeId === tape.id) state.tapeId = DEFAULT_VHS_TAPES[0].id;
        saveCustomTapes();
        renderTapeGrid();
        renderTapeHotspots();
      });
      actions.appendChild(delBtn);
    }

    card.appendChild(info);
    card.appendChild(actions);
    el.tapeGrid.appendChild(card);
  });
}

function renderSettingsChannels() {
  el.settingsChannelList.innerHTML = '';
  TV_CHANNELS.forEach((ch, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'channel-chip';
    if (state.mode === 'TV' && state.channelIndex === idx) {
      btn.classList.add('active');
    }
    btn.innerHTML = `<strong>CH ${ch.number}</strong><span>${escapeHtml(ch.name)}</span>`;
    btn.addEventListener('click', () => {
      soundFX.click();
      tuneChannelNumber(Number(ch.number));
      closeModals();
    });
    el.settingsChannelList.appendChild(btn);
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

/* =========================================
   EVENT LISTENERS
   ========================================= */
function bindEvents() {
  // VCR Hardware Hotspots
  document.getElementById('startup-hint').addEventListener('click', () => {
    if (!state.powered) togglePower();
  });
  document.getElementById('btn-power').addEventListener('click', togglePower);
  document.getElementById('btn-eject').addEventListener('click', () => openVhsModal('shelf'));
  document.getElementById('btn-vhs-slot').addEventListener('click', () => openVhsModal('shelf'));
  document.getElementById('btn-vcr-tv').addEventListener('click', () => switchMode());
  document.getElementById('btn-timer').addEventListener('click', () => {
    soundFX.click();
    state.liveSync = !state.liveSync;
    savePrefs();
    updateDisplays();
    if (state.powered) {
      showOSD('TV AO VIVO', state.liveSync ? 'ATIVADO' : 'DESATIVADO');
    }
  });
  document.getElementById('btn-rec-top').addEventListener('click', () => openVhsModal('record'));
  document.getElementById('btn-rec').addEventListener('click', () => openVhsModal('record'));
  document.getElementById('btn-play').addEventListener('click', vcrPlay);
  document.getElementById('btn-pause').addEventListener('click', vcrPause);
  document.getElementById('btn-stop').addEventListener('click', vcrStop);
  document.getElementById('btn-rew').addEventListener('click', () => vcrSeek(-1));
  document.getElementById('btn-ff').addEventListener('click', () => vcrSeek(1));

  // TV Hardware Hotspots
  document.getElementById('btn-ch-up').addEventListener('click', () => changeChannel(1));
  document.getElementById('btn-ch-down').addEventListener('click', () => changeChannel(-1));
  document.getElementById('btn-door-settings').addEventListener('click', openSettingsModal);

  document.querySelectorAll('.hs-num').forEach((btn) => {
    btn.addEventListener('click', () => handleDigitInput(btn.dataset.digit));
  });

  document.querySelectorAll('.hs-tape').forEach((btn) => {
    btn.addEventListener('click', () => insertTape(btn.dataset.tapeId));
  });

  // Floating Dock
  el.dockMute.addEventListener('click', toggleMute);
  el.dockVolume.addEventListener('input', (e) => setVolume(Number(e.target.value)));
  el.dockTapes.addEventListener('click', () => openVhsModal('shelf'));
  el.dockSettings.addEventListener('click', openSettingsModal);
  el.dockGuide.addEventListener('click', () => {
    soundFX.click();
    el.tvRig.classList.add('show-hotspots');
    clearTimeout(state.guideTimer);
    state.guideTimer = setTimeout(() => {
      el.tvRig.classList.remove('show-hotspots');
    }, 3500);
  });
  el.dockLang.addEventListener('click', () => {
    soundFX.click();
    state.lang = state.lang === 'pt' ? 'en' : 'pt';
    try { localStorage.setItem(STORAGE_LANG_KEY, state.lang); } catch {}
    applyLanguage();
  });
  el.dockHub.addEventListener('click', openHubModal);

  // Modals
  el.closeVhsModal.addEventListener('click', closeModals);
  el.closeSettingsModal.addEventListener('click', closeModals);
  el.closeHubModal.addEventListener('click', closeModals);
  el.vhsModal.addEventListener('click', (e) => {
    if (e.target === el.vhsModal) closeModals();
  });
  el.settingsModal.addEventListener('click', (e) => {
    if (e.target === el.settingsModal) closeModals();
  });
  el.hubModal.addEventListener('click', (e) => {
    if (e.target === el.hubModal) closeModals();
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchVhsTab(btn.dataset.tab));
  });

  el.customTapeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = el.customTapeName.value.trim();
    const lines = el.customTapeLinks.value
      .split(/\r?\n/)
      .map((l) => parseYouTubeId(l))
      .filter(Boolean);

    if (!name) {
      el.customTapeFeedback.textContent = 'Digite um nome para a fita VHS.';
      return;
    }
    if (!lines.length) {
      el.customTapeFeedback.textContent = 'Cole pelo menos um link ou ID válido do YouTube.';
      return;
    }

    const newTape = {
      id: `custom-${Date.now()}`,
      label: name.toUpperCase(),
      brand: 'MINHA FITA',
      accent: '#42b87a',
      custom: true,
      videos: lines.map((id, idx) => ({ id, title: `${name} #${idx + 1}` }))
    };

    state.customTapes.push(newTape);
    saveCustomTapes();
    el.customTapeFeedback.textContent = '';
    el.customTapeName.value = '';
    el.customTapeLinks.value = '';
    insertTape(newTape.id);
  });

  // Settings Controls
  el.settingsVolume.addEventListener('input', (e) => setVolume(Number(e.target.value)));
  el.toggleCrt.addEventListener('change', (e) => {
    state.crtEnabled = e.target.checked;
    savePrefs();
    updateDisplays();
  });
  el.toggleLive.addEventListener('change', (e) => {
    state.liveSync = e.target.checked;
    savePrefs();
    updateDisplays();
  });
  el.toggleScreenLock.addEventListener('change', (e) => {
    state.screenLock = e.target.checked;
    state.screenTempUnlocked = false;
    savePrefs();
    updateDisplays();
    if (state.powered) {
      const t = I18N[state.lang] || I18N.pt;
      showOSD(state.screenLock ? t.osdLocked : t.osdUnlocked, state.screenLock ? t.osdLockedSub : '');
    }
  });

  // Triple-tap/click on CRT shield unlocks screen temporarily (works on desktop & mobile)
  let tapTimestamps = [];
  el.crtShield.addEventListener('pointerup', (e) => {
    if (e.button && e.button > 0) return;
    if (!state.powered || !state.screenLock || state.screenTempUnlocked) return;
    const now = performance.now();
    tapTimestamps = tapTimestamps.filter((ts) => now - ts < 1100);
    tapTimestamps.push(now);
    if (tapTimestamps.length >= 3) {
      tapTimestamps = [];
      state.screenTempUnlocked = true;
      soundFX.click();
      updateDisplays();
      const t = I18N[state.lang] || I18N.pt;
      showOSD(t.osdUnlocked, t.osdUnlockedSub);
    }
  });
  el.selectCrop.addEventListener('change', (e) => {
    state.cropMode = e.target.value;
    savePrefs();
    updateDisplays();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'Escape') {
      closeModals();
      return;
    }
    const lower = e.key.toLowerCase();
    if (lower === 'p') togglePower();
    else if (lower === 'v') switchMode();
    else if (lower === 'e') openVhsModal('shelf');
    else if (lower === 'm') toggleMute();
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      changeChannel(1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      changeChannel(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setVolume(state.volume + 10);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setVolume(state.volume - 10);
    } else if (e.key === ' ') {
      e.preventDefault();
      vcrPause();
    } else if (/^[0-9]$/.test(e.key)) {
      handleDigitInput(e.key);
    }
  });
}

/* =========================================
   BOOTSTRAP
   ========================================= */
loadSavedData();
bindEvents();
applyLanguage();
updateDisplays();
initYouTubeAPI();

if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Keep standby clock fresh
setInterval(() => {
  if (!state.powered) updateDisplays();
}, 15000);
