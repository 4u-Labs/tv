import { TV_CHANNELS, DEFAULT_VHS_TAPES, resolveTapeId, parseYouTubeId } from './catalog.js?v=2.5.1';
import { searchCatalog, resolveVideoPlaybackTarget } from './search-engine.js?v=2.5.1';
import { SEARCH_INDEX_HASH } from './search-data.js?v=2.5.1';
import { createSemanticClient } from './semantic-client.js?v=2.5.1';
import { soundFX } from './audio.js?v=2.5.1';
import { I18N, tr } from './i18n.js?v=2.5.1';
import { createModalManager } from './modal-a11y.js?v=2.5.1';
import { createPwaInstallController } from './pwa.js?v=2.5.1';

const STORAGE_TAPES_KEY = 'retrotv_custom_tapes_v1';
const STORAGE_PREFS_KEY = 'retrotv_prefs_v1';
const STORAGE_LANG_KEY = 'retrotv_lang_v1';

const state = {
  lang: 'pt',
  powered: false,
  mode: 'TV', // 'TV' | 'VCR'
  channelIndex: 0,
  tapeId: DEFAULT_VHS_TAPES[0].id,
  videoIndex: 0,
  vcrState: 'PLAY', // 'PLAY' | 'PAUS' | 'STOP'
  tvPaused: false,
  volume: 75,
  muted: false,
  crtEnabled: true,
  cropMode: '4:3',
  liveSync: true,
  screenLock: true,
  screenTempUnlocked: false,
  preferCaptionsPt: true,
  tapeReserveMode: false,
  customTapes: [],
  failedIds: new Set(),
  formFeedbackKey: '',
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
let modalManager = null;
let pwaController = null;
let semanticClient = null;
let desktopEntityFilter = null;
let mobileEntityFilter = null;
let searchLiveTimer = null;
let desktopSemanticScores = null;
let mobileSemanticScores = null;
let shelfSemanticScores = null;

// DOM references
const el = {
  appStage: document.getElementById('app-stage'),
  controlsDock: document.getElementById('controls-dock'),
  topSearchShell: document.getElementById('top-search-shell'),
  topSearchForm: document.getElementById('top-search-form'),
  topSearchInput: document.getElementById('top-search-input'),
  topSearchClear: document.getElementById('top-search-clear'),
  topSearchPanel: document.getElementById('top-search-panel'),
  topSearchStatus: document.getElementById('top-search-status'),
  topSearchReserve: document.getElementById('top-search-reserve'),
  topSearchClose: document.getElementById('top-search-close'),
  topSearchAiText: document.getElementById('top-search-ai-text'),
  topSearchAiBtn: document.getElementById('top-search-ai-btn'),
  topSearchChips: document.getElementById('top-search-chips'),
  topSearchSuggestions: document.getElementById('top-search-suggestions'),
  topSearchResults: document.getElementById('top-search-results'),
  topSearchScopeNote: document.getElementById('top-search-scope-note'),
  dockSearch: document.getElementById('dock-search'),
  searchModal: document.getElementById('search-modal'),
  closeSearchModal: document.getElementById('close-search-modal'),
  mobileSearchForm: document.getElementById('mobile-search-form'),
  mobileSearchInput: document.getElementById('mobile-search-input'),
  mobileSearchClear: document.getElementById('mobile-search-clear'),
  mobileSearchStatus: document.getElementById('mobile-search-status'),
  mobileSearchReserve: document.getElementById('mobile-search-reserve'),
  mobileSearchAiText: document.getElementById('mobile-search-ai-text'),
  mobileSearchAiBtn: document.getElementById('mobile-search-ai-btn'),
  mobileSearchChips: document.getElementById('mobile-search-chips'),
  mobileSearchSuggestions: document.getElementById('mobile-search-suggestions'),
  mobileSearchResults: document.getElementById('mobile-search-results'),
  mobileSearchScopeNote: document.getElementById('mobile-search-scope-note'),
  tvRig: document.getElementById('tv-rig'),
  tvFrameImg: document.getElementById('tv-frame-img'),
  ytWrap: document.getElementById('yt-player-wrap'),
  vcrBlueScreen: document.getElementById('vcr-blue-screen'),
  vcrBlueTopLeft: document.getElementById('vcr-blue-top-left'),
  vcrBlueTape: document.getElementById('vcr-blue-tape'),
  vcrBlueBottom: document.getElementById('vcr-blue-bottom'),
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
  dockSettingsTxt: document.getElementById('dock-settings-txt'),
  dockGuide: document.getElementById('dock-guide'),
  dockInstall: document.getElementById('dock-install'),
  dockInstallTxt: document.getElementById('dock-install-txt'),
  langSwitch: document.getElementById('lang-switch'),
  langPt: document.getElementById('lang-pt'),
  langEn: document.getElementById('lang-en'),
  dockHub: document.getElementById('dock-hub'),
  retroRemote: document.getElementById('retro-remote'),
  remoteLed: document.getElementById('remote-led'),
  remoteBrand: document.getElementById('remote-brand'),
  remotePower: document.getElementById('remote-power'),
  remotePowerTxt: document.getElementById('remote-power-txt'),
  remotePlayPause: document.getElementById('remote-play-pause'),
  remotePlayIco: document.getElementById('remote-play-ico'),
  remotePlayTxt: document.getElementById('remote-play-txt'),
  remotePrev: document.getElementById('remote-prev'),
  remotePrevTxt: document.getElementById('remote-prev-txt'),
  remoteNext: document.getElementById('remote-next'),
  remoteNextTxt: document.getElementById('remote-next-txt'),
  remoteChDown: document.getElementById('remote-ch-down'),
  remoteChDownTxt: document.getElementById('remote-ch-down-txt'),
  remoteChUp: document.getElementById('remote-ch-up'),
  remoteChUpTxt: document.getElementById('remote-ch-up-txt'),
  remoteVolDown: document.getElementById('remote-vol-down'),
  remoteVolDownTxt: document.getElementById('remote-vol-down-txt'),
  remoteVolUp: document.getElementById('remote-vol-up'),
  remoteVolUpTxt: document.getElementById('remote-vol-up-txt'),
  remoteMute: document.getElementById('remote-mute'),
  remoteMuteIco: document.getElementById('remote-mute-ico'),
  remoteMuteTxt: document.getElementById('remote-mute-txt'),
  remoteTapes: document.getElementById('remote-tapes'),
  remoteTapesTxt: document.getElementById('remote-tapes-txt'),
  vhsModal: document.getElementById('vhs-modal'),
  closeVhsModal: document.getElementById('close-vhs-modal'),
  tapeGrid: document.getElementById('tape-grid'),
  customTapeSection: document.getElementById('custom-tape-section'),
  customTapeGrid: document.getElementById('custom-tape-grid'),
  shelfSearch: document.getElementById('shelf-search'),
  shelfFilterDecade: document.getElementById('shelf-filter-decade'),
  shelfFilterKind: document.getElementById('shelf-filter-kind'),
  shelfFilterReserve: document.getElementById('shelf-filter-reserve'),
  shelfSearchResults: document.getElementById('shelf-search-results'),
  customTapeForm: document.getElementById('custom-tape-form'),
  customTapeName: document.getElementById('custom-tape-name'),
  customTapeLinks: document.getElementById('custom-tape-links'),
  customTapeFeedback: document.getElementById('custom-tape-feedback'),
  settingsModal: document.getElementById('settings-modal'),
  closeSettingsModal: document.getElementById('close-settings-modal'),
  installModal: document.getElementById('install-modal'),
  closeInstallModal: document.getElementById('close-install-modal'),
  btnInstallClose: document.getElementById('btn-install-close'),
  hubModal: document.getElementById('hub-modal'),
  closeHubModal: document.getElementById('close-hub-modal'),
  settingsVolume: document.getElementById('settings-volume'),
  settingsVolumeVal: document.getElementById('settings-volume-val'),
  toggleCrt: document.getElementById('toggle-crt'),
  toggleLive: document.getElementById('toggle-live'),
  toggleScreenLock: document.getElementById('toggle-screen-lock'),
  toggleCaptions: document.getElementById('toggle-captions'),
  selectCrop: document.getElementById('select-crop'),
  settingsChannelList: document.getElementById('settings-channel-list')
};

const HOTSPOT_I18N_MAP = [
  ['btn-power', 'hsPowerLabel', 'hsPowerTitle', 'hsPowerAria'],
  ['btn-eject', 'hsEjectLabel', 'hsEjectTitle', 'hsEjectAria'],
  ['btn-vcr-tv', 'hsVcrTvLabel', 'hsVcrTvTitle', 'hsVcrTvAria'],
  ['btn-vhs-slot', 'hsSlotLabel', 'hsSlotTitle', 'hsSlotAria'],
  ['btn-timer', 'hsTimerLabel', 'hsTimerTitle', 'hsTimerAria'],
  ['btn-rec-top', 'hsRecTopLabel', 'hsRecTopTitle', 'hsRecTopAria'],
  ['btn-rew', 'hsRewLabel', 'hsRewTitle', 'hsRewAria'],
  ['btn-play', 'hsPlayLabel', 'hsPlayTitle', 'hsPlayAria'],
  ['btn-ff', 'hsFfLabel', 'hsFfTitle', 'hsFfAria'],
  ['btn-rec', 'hsRecLabel', 'hsRecTitle', 'hsRecAria'],
  ['btn-pause', 'hsPauseLabel', 'hsPauseTitle', 'hsPauseAria'],
  ['btn-stop', 'hsStopLabel', 'hsStopTitle', 'hsStopAria'],
  ['btn-door-settings', 'hsDoorLabel', 'hsDoorTitle', 'hsDoorAria'],
  ['btn-ch-up', 'hsChUpLabel', 'hsChUpTitle', 'hsChUpAria'],
  ['btn-ch-down', 'hsChDownLabel', 'hsChDownTitle', 'hsChDownAria']
];

function t(key, params = null) {
  return tr(state.lang, key, params);
}

/* =========================================
   PERSISTENCE & CATALOG HELPERS
   ========================================= */
function loadSavedData() {
  let langFromUrl = null;
  try {
    const qp = new URLSearchParams(window.location.search);
    const qLang = qp.get('lang');
    if (qLang === 'pt' || qLang === 'en') langFromUrl = qLang;

    const qTape = qp.get('tape');
    if (qTape) {
      state.mode = 'VCR';
      state.tapeId = resolveTapeId(qTape);
    }
    const qCh = qp.get('ch');
    if (qCh) {
      const idx = TV_CHANNELS.findIndex((c) => Number(c.number) === Number(qCh));
      if (idx !== -1) {
        state.mode = 'TV';
        state.channelIndex = idx;
      }
    }
  } catch {
    langFromUrl = null;
  }

  try {
    const savedLang = localStorage.getItem(STORAGE_LANG_KEY);
    if (langFromUrl) {
      state.lang = langFromUrl;
      localStorage.setItem(STORAGE_LANG_KEY, langFromUrl);
    } else if (savedLang === 'pt' || savedLang === 'en') {
      state.lang = savedLang;
    }
  } catch {
    if (langFromUrl) state.lang = langFromUrl;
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
      if (typeof p.preferCaptionsPt === 'boolean') state.preferCaptionsPt = p.preferCaptionsPt;
      if (typeof p.tapeId === 'string') state.tapeId = resolveTapeId(p.tapeId);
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
        screenLock: state.screenLock,
        preferCaptionsPt: state.preferCaptionsPt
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
  const resolved = resolveTapeId(state.tapeId);
  return getAllTapes().find((tape) => tape.id === resolved) || DEFAULT_VHS_TAPES[0];
}

function getCurrentChannel() {
  return TV_CHANNELS[state.channelIndex] || TV_CHANNELS[0];
}

function getCurrentList() {
  if (state.mode === 'TV') return getCurrentChannel().videos;
  const tape = getCurrentTape();
  return state.tapeReserveMode && Array.isArray(tape.reserveVideos) && tape.reserveVideos.length
    ? tape.reserveVideos
    : tape.videos;
}

/* =========================================
   YOUTUBE IFRAME PLAYER API
   ========================================= */
function applyPreferredCaptions() {
  if (!state.playerReady || !ytPlayer) return;
  try {
    if (state.preferCaptionsPt && typeof ytPlayer.setOption === 'function') {
      ytPlayer.setOption('captions', 'track', { languageCode: 'pt' });
    }
  } catch {
    // Player may not have captions module or track available
  }
}

function initYouTubeAPI() {
  window.onYouTubeIframeAPIReady = () => {
    const playerVars = {
      autoplay: 0,
      controls: 0,
      rel: 0,
      iv_load_policy: 3,
      playsinline: 1,
      modestbranding: 1,
      cc_load_policy: state.preferCaptionsPt ? 1 : 0,
      cc_lang_pref: 'pt'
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
  state.tvPaused = false;
  applyAudioSettings();
  ytPlayer.loadVideoById({ videoId, startSeconds });
}

function onPlayerStateChange(event) {
  if (!window.YT || !state.powered) return;
  if (event.data === window.YT.PlayerState.PLAYING) {
    state.tvPaused = false;
    applyPreferredCaptions();
    updateRemoteVisuals();
  } else if (event.data === window.YT.PlayerState.PAUSED) {
    state.tvPaused = true;
    updateRemoteVisuals();
  } else if (event.data === window.YT.PlayerState.ENDED) {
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
  const playableIdx = findNextPlayableIndex(list, state.videoIndex, 1);
  if (playableIdx === -1) {
    showOSD(
      t('osdNoSignal'),
      state.mode === 'TV' ? getCurrentChannel().name : getCurrentTape().label,
      t('osdNoPlayableVideos')
    );
    showStaticBurst(650);
    return;
  }
  showOSD(
    t('osdNoSignal'),
    t('osdSkipping'),
    t('osdPrevVideoErr', { code: event?.data ?? '' }).trim()
  );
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

function blinkRemoteLed() {
  if (!el.remoteLed) return;
  el.remoteLed.classList.add('ir-blink');
  clearTimeout(blinkRemoteLed._timer);
  blinkRemoteLed._timer = setTimeout(() => {
    el.remoteLed?.classList.remove('ir-blink');
  }, 140);
}

function updateRemoteVisuals() {
  const isMuted = state.muted || state.volume === 0;
  const isPlaying = state.powered && (state.mode === 'VCR' ? state.vcrState === 'PLAY' : !state.tvPaused);

  el.remotePower.classList.toggle('is-on', state.powered);
  el.remotePower.setAttribute('aria-pressed', String(state.powered));

  el.remoteMute.setAttribute('aria-pressed', String(isMuted));
  el.remoteMuteIco.querySelector('.ico-sound')?.classList.toggle('hidden', isMuted);
  el.remoteMuteIco.querySelector('.ico-muted')?.classList.toggle('hidden', !isMuted);

  el.remotePlayIco.querySelector('.ico-play')?.classList.toggle('hidden', isPlaying);
  el.remotePlayIco.querySelector('.ico-pause')?.classList.toggle('hidden', !isPlaying);
  el.remotePlayTxt.textContent = isPlaying ? t('remotePauseText') : t('remotePlayText');
  el.remotePlayPause.setAttribute('aria-pressed', String(isPlaying));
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

  // Dock, Remote & Settings sync
  const isMuted = state.muted || state.volume === 0;
  el.dockVolume.value = String(state.volume);
  el.settingsVolume.value = String(state.volume);
  el.settingsVolumeVal.textContent = `${state.volume}%`;
  el.dockMute.textContent = isMuted ? '🔇' : '🔊';
  el.dockMute.setAttribute('aria-pressed', String(isMuted));
  el.toggleCrt.checked = state.crtEnabled;
  el.toggleLive.checked = state.liveSync;
  el.toggleScreenLock.checked = state.screenLock;
  if (el.toggleCaptions) el.toggleCaptions.checked = state.preferCaptionsPt;
  el.selectCrop.value = state.cropMode;

  updateRemoteVisuals();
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
    // Deterministic simulated "on air" program selection cycling every 45s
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
    state.tvPaused = false;
    showOSD(`CH ${ch.number}`, ch.name, video.title);
    playVideoById(video.id, startSeconds);
  } else {
    const tape = getCurrentTape();
    if (state.vcrState === 'STOP') {
      if (state.playerReady && ytPlayer) ytPlayer.pauseVideo();
      showOSD(t('osdAvStop'), tape.label, t('osdTapeVideosCount', { count: tape.videos.length }));
    } else {
      state.vcrState = 'PLAY';
      showOSD(t('osdAvPlay'), tape.label, video.title);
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
  else state.tvPaused = false;

  const label = state.mode === 'TV' ? `CH ${getCurrentChannel().number}` : t('osdAvPlay');
  const sub = state.mode === 'TV' ? getCurrentChannel().name : getCurrentTape().label;
  showOSD(label, sub, video.title);
  playVideoById(video.id, 0);
  updateDisplays();
}

function togglePower() {
  soundFX.click();
  state.powered = !state.powered;
  state.screenTempUnlocked = false;
  state.tvPaused = false;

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
  else state.tvPaused = false;
  tuneCurrentSource(true);
}

function changeChannel(delta) {
  soundFX.click();
  if (!state.powered) togglePower();
  state.screenTempUnlocked = false;
  state.mode = 'TV';
  state.tvPaused = false;
  state.channelIndex = (state.channelIndex + delta + TV_CHANNELS.length) % TV_CHANNELS.length;
  tuneCurrentSource(true);
}

function tuneChannelNumber(num) {
  const idx = TV_CHANNELS.findIndex((c) => Number(c.number) === num);
  if (idx === -1) return;
  if (!state.powered) togglePower();
  state.screenTempUnlocked = false;
  state.mode = 'TV';
  state.tvPaused = false;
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
      showOSD(`CH ${String(val).padStart(2, '0')}`, t('osdEmptyChannel'));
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
    showOSD(t('osdPlay'), getCurrentTape().label, getCurrentList()[state.videoIndex]?.title || '');
    updateDisplays();
    return;
  }
  state.vcrState = 'PLAY';
  tuneCurrentSource(false);
}

function vcrPause() {
  soundFX.click();
  if (!state.powered) {
    togglePower();
    return;
  }
  if (state.mode === 'VCR') {
    if (state.vcrState === 'PAUS' || state.vcrState === 'STOP') {
      vcrPlay();
      return;
    }
    state.vcrState = 'PAUS';
    if (state.playerReady && ytPlayer) ytPlayer.pauseVideo();
    showOSD(t('osdStill'), getCurrentTape().label, getCurrentList()[state.videoIndex]?.title || '');
  } else if (state.playerReady && ytPlayer) {
    const ytState = ytPlayer.getPlayerState?.();
    if (ytState === 2 || state.tvPaused) {
      state.tvPaused = false;
      ytPlayer.playVideo();
      showOSD(t('osdPlay'), getCurrentChannel().name);
    } else {
      state.tvPaused = true;
      ytPlayer.pauseVideo();
      showOSD(t('osdPause'), getCurrentChannel().name);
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
  showOSD(t('osdStop'), getCurrentTape().label);
  updateDisplays();
}

function vcrSeek(direction) {
  soundFX.click();
  if (!state.powered) return;
  flashVfd(direction > 0 ? 'FF>>' : '<<RW', 700);
  advanceVideo(direction, true);
}

function insertTape(tapeId, videoIndex = 0, includeReserve = false) {
  soundFX.vhsLoad();
  if (!state.powered) {
    state.powered = true;
    soundFX.powerOn();
  }
  state.screenTempUnlocked = false;
  state.tapeId = resolveTapeId(tapeId);
  state.tapeReserveMode = Boolean(includeReserve);
  state.mode = 'VCR';
  state.vcrState = 'PLAY';
  state.videoIndex = Math.max(0, videoIndex);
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
    showOSD(state.muted ? t('osdMute') : `${t('osdVolPrefix')} ${barStr}`, `${state.volume}%`);
  }
}

function toggleMute() {
  soundFX.click();
  state.muted = !state.muted;
  applyAudioSettings();
  savePrefs();
  updateDisplays();
  if (state.powered) {
    showOSD(state.muted ? t('osdSoundOff') : `${t('osdVolPrefix')} ${state.volume}%`);
  }
}

/* =========================================
   MODALS, PWA INSTALL & I18N RENDERERS
   ========================================= */
function openVhsModal(initialTab = 'shelf') {
  soundFX.click();
  flashVfd('EJCT', 900);
  switchVhsTab(initialTab);
  renderTapeGrid();
  modalManager.open(el.vhsModal, {
    initialFocus: initialTab === 'record' ? el.customTapeName : el.closeVhsModal
  });
}

function openSettingsModal() {
  soundFX.click();
  updateDisplays();
  modalManager.open(el.settingsModal, { initialFocus: el.closeSettingsModal });
}

function openInstallModal() {
  soundFX.click();
  renderInstallModalContent();
  modalManager.open(el.installModal, { initialFocus: el.btnInstallClose });
}

function openHubModal() {
  soundFX.click();
  modalManager.open(el.hubModal, { initialFocus: el.closeHubModal });
}

function closeModals(opts) {
  modalManager.close(opts);
}

function renderInstallModalContent() {
  const pwaState = pwaController?.getState?.() || { platform: 'desktop' };
  const platform = pwaState.platform;
  const titleEl = document.getElementById('install-how-title');
  const listEl = document.getElementById('install-steps-list');

  if (platform === 'ios') {
    titleEl.textContent = t('installHowTitleIos');
    listEl.innerHTML = t('installStepsIos');
  } else if (platform === 'android') {
    titleEl.textContent = t('installHowTitleAndroid');
    listEl.innerHTML = t('installStepsAndroid');
  } else {
    titleEl.textContent = t('installHowTitleDesktop');
    listEl.innerHTML = t('installStepsDesktop');
  }
}

function syncInstallUi(pwaState) {
  if (!el.dockInstall) return;
  el.dockInstall.classList.toggle('hidden', Boolean(pwaState?.installed));
}

function applyLanguage() {
  const dict = I18N[state.lang] || I18N.pt;
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'pt-BR';

  // Top Search & TV Frame
  el.topSearchInput.placeholder = dict.topSearchPh;
  el.topSearchInput.setAttribute('aria-label', dict.topSearchAria);
  el.topSearchClear.setAttribute('aria-label', dict.topSearchClearAria);
  el.topSearchPanel.setAttribute('aria-label', dict.topSearchResultsAria);
  el.topSearchClose.setAttribute('aria-label', dict.modalCloseAria);
  document.getElementById('lbl-top-search-reserve').textContent = dict.lblShelfReserve;
  el.topSearchScopeNote.textContent = dict.searchScopeNote;
  el.dockSearch.title = dict.dockSearchTitle;
  el.dockSearch.setAttribute('aria-label', dict.dockSearchAria);
  document.getElementById('search-modal-title').textContent = dict.searchModalTitle;
  el.mobileSearchInput.placeholder = dict.topSearchPh;
  el.mobileSearchInput.setAttribute('aria-label', dict.topSearchAria);
  el.mobileSearchClear.setAttribute('aria-label', dict.topSearchClearAria);
  document.getElementById('lbl-mobile-search-reserve').textContent = dict.lblShelfReserve;
  el.mobileSearchScopeNote.textContent = dict.searchScopeNote;
  updateSearchAiStatusUi();
  if (!el.topSearchPanel.classList.contains('hidden')) renderDesktopSearch();
  if (!el.searchModal.classList.contains('hidden')) renderMobileSearch();

  el.tvFrameImg.alt = dict.tvImageAlt;
  el.vcrBlueTopLeft.innerHTML = dict.vcrBlueTopLeft.replace('  ', ' &nbsp; ');
  el.vcrBlueBottom.textContent = dict.vcrBlueBottom;

  // Hotspots (data-label, title, aria-label)
  for (const [id, lblKey, titleKey, ariaKey] of HOTSPOT_I18N_MAP) {
    const node = document.getElementById(id);
    if (!node) continue;
    node.dataset.label = dict[lblKey];
    node.title = dict[titleKey];
    node.setAttribute('aria-label', dict[ariaKey]);
  }
  document.querySelectorAll('.hs-num').forEach((btn) => {
    const d = btn.dataset.digit;
    btn.title = t('hsDigitTitle', { n: d });
    btn.setAttribute('aria-label', t('hsDigitAria', { n: d }));
  });
  document.querySelectorAll('.hs-tape').forEach((btn) => {
    const tape = DEFAULT_VHS_TAPES.find((item) => item.id === btn.dataset.tapeId);
    const label = tape?.label || btn.dataset.label || '';
    btn.title = t('hsTapeTitle', { label });
    btn.setAttribute('aria-label', t('hsTapeAria', { label }));
  });

  // Compact Retro Remote
  el.retroRemote.setAttribute('aria-label', dict.remoteAria);
  el.remoteBrand.textContent = dict.remoteBrand;
  el.remotePowerTxt.textContent = dict.remotePowerText;
  el.remotePower.title = dict.remotePowerTitle;
  el.remotePower.setAttribute('aria-label', dict.remotePowerAria);
  el.remotePlayPause.title = dict.remotePlayPauseTitle;
  el.remotePlayPause.setAttribute('aria-label', dict.remotePlayPauseAria);
  el.remotePrevTxt.textContent = dict.remotePrevText;
  el.remotePrev.title = dict.remotePrevTitle;
  el.remotePrev.setAttribute('aria-label', dict.remotePrevAria);
  el.remoteNextTxt.textContent = dict.remoteNextText;
  el.remoteNext.title = dict.remoteNextTitle;
  el.remoteNext.setAttribute('aria-label', dict.remoteNextAria);
  el.remoteChDownTxt.textContent = dict.remoteChDownText;
  el.remoteChDown.title = dict.remoteChDownTitle;
  el.remoteChDown.setAttribute('aria-label', dict.remoteChDownAria);
  el.remoteChUpTxt.textContent = dict.remoteChUpText;
  el.remoteChUp.title = dict.remoteChUpTitle;
  el.remoteChUp.setAttribute('aria-label', dict.remoteChUpAria);
  el.remoteVolDownTxt.textContent = dict.remoteVolDownText;
  el.remoteVolDown.title = dict.remoteVolDownTitle;
  el.remoteVolDown.setAttribute('aria-label', dict.remoteVolDownAria);
  el.remoteVolUpTxt.textContent = dict.remoteVolUpText;
  el.remoteVolUp.title = dict.remoteVolUpTitle;
  el.remoteVolUp.setAttribute('aria-label', dict.remoteVolUpAria);
  el.remoteMuteTxt.textContent = dict.remoteMuteText;
  el.remoteMute.title = dict.remoteMuteTitle;
  el.remoteMute.setAttribute('aria-label', dict.remoteMuteAria);
  el.remoteTapesTxt.textContent = dict.remoteTapesText;
  el.remoteTapes.title = dict.remoteTapesTitle;
  el.remoteTapes.setAttribute('aria-label', dict.remoteTapesAria);

  // Floating Dock & PT | EN switch
  el.controlsDock.setAttribute('aria-label', dict.dockAria);
  el.dockMute.title = dict.dockMuteTitle;
  el.dockMute.setAttribute('aria-label', dict.dockMuteAria);
  el.dockVolume.setAttribute('aria-label', dict.dockVolumeAria);
  el.dockTapes.innerHTML = dict.dockTapes;
  el.dockTapes.title = dict.dockTapesTitle;
  el.dockTapes.setAttribute('aria-label', dict.dockTapesAria);
  el.dockSettingsTxt.textContent = dict.dockSettings;
  el.dockSettings.title = dict.dockSettingsTitle;
  el.dockSettings.setAttribute('aria-label', dict.dockSettingsAria);
  el.dockGuide.textContent = dict.dockGuide;
  el.dockGuide.title = dict.dockGuideTitle;
  el.dockGuide.setAttribute('aria-label', dict.dockGuideAria);
  el.dockInstallTxt.textContent = dict.dockInstall;
  el.dockInstall.title = dict.dockInstallTitle;
  el.dockInstall.setAttribute('aria-label', dict.dockInstallAria);
  el.dockHub.title = dict.dockHubTitle;
  el.dockHub.setAttribute('aria-label', dict.dockHubAria);

  el.langSwitch.setAttribute('aria-label', dict.langSwitchAria);
  el.langPt.title = dict.langPtTitle;
  el.langEn.title = dict.langEnTitle;
  el.langPt.classList.toggle('active', state.lang === 'pt');
  el.langEn.classList.toggle('active', state.lang === 'en');
  el.langPt.setAttribute('aria-pressed', String(state.lang === 'pt'));
  el.langEn.setAttribute('aria-pressed', String(state.lang === 'en'));

  // Modals close buttons
  document.querySelectorAll('.modal-close').forEach((btn) => {
    btn.setAttribute('aria-label', dict.modalCloseAria);
  });

  // VHS Modal
  document.getElementById('vhs-modal-title').textContent = dict.vhsModalTitle;
  document.getElementById('tab-btn-shelf').textContent = dict.tabShelf;
  document.getElementById('tab-btn-record').textContent = dict.tabRecord;
  document.getElementById('vhs-audio-note').textContent = dict.vhsAudioNote;
  el.shelfSearch.placeholder = dict.shelfSearchPh;
  el.shelfSearch.setAttribute('aria-label', dict.shelfSearchAria);
  el.shelfFilterDecade.setAttribute('aria-label', dict.shelfDecadeAria);
  el.shelfFilterKind.setAttribute('aria-label', dict.shelfKindAria);
  document.getElementById('opt-dec-all').textContent = dict.optDecAll;
  document.getElementById('opt-dec-6070').textContent = dict.optDec6070;
  document.getElementById('opt-dec-80').textContent = dict.optDec80;
  document.getElementById('opt-dec-90').textContent = dict.optDec90;
  document.getElementById('opt-dec-2000').textContent = dict.optDec2000;
  document.getElementById('opt-kind-all').textContent = dict.optKindAll;
  document.getElementById('opt-kind-comercial').textContent = dict.optKindComercial;
  document.getElementById('opt-kind-clipe').textContent = dict.optKindClipe;
  document.getElementById('opt-kind-humor').textContent = dict.optKindHumor;
  document.getElementById('opt-kind-tv').textContent = dict.optKindTv;
  document.getElementById('opt-kind-novela').textContent = dict.optKindNovela;
  document.getElementById('opt-kind-trailer').textContent = dict.optKindTrailer;
  document.getElementById('opt-kind-bastidores').textContent = dict.optKindBastidores;
  document.getElementById('opt-kind-programa').textContent = dict.optKindPrograma;
  document.getElementById('opt-kind-reportagem').textContent = dict.optKindReportagem;
  document.getElementById('opt-kind-retrospectiva').textContent = dict.optKindRetrospectiva;
  document.getElementById('opt-kind-esporte').textContent = dict.optKindEsporte;
  document.getElementById('opt-kind-ciencia').textContent = dict.optKindCiencia;
  document.getElementById('lbl-shelf-reserve').textContent = dict.lblShelfReserve;
  document.getElementById('lbl-official-tapes-title').textContent = dict.lblOfficialTapesTitle;
  document.getElementById('lbl-custom-tapes-title').textContent = dict.lblCustomTapesTitle;
  document.getElementById('lbl-tape-name').textContent = dict.lblTapeName;
  el.customTapeName.placeholder = dict.phTapeName;
  document.getElementById('lbl-tape-links').textContent = dict.lblTapeLinks;
  document.getElementById('btn-save-tape').textContent = dict.btnSaveTape;
  if (state.formFeedbackKey) {
    el.customTapeFeedback.textContent = t(state.formFeedbackKey);
  }

  // Settings Modal
  document.getElementById('settings-modal-title').textContent = dict.settingsTitle;
  document.getElementById('lbl-volume').textContent = dict.lblVolume;
  document.getElementById('lbl-crt').textContent = dict.lblCrt;
  document.getElementById('lbl-live').textContent = dict.lblLive;
  document.getElementById('lbl-live-hint').textContent = dict.lblLiveHint;
  document.getElementById('lbl-screen-lock').textContent = dict.lblScreenLock;
  document.getElementById('lbl-screen-lock-hint').innerHTML = dict.lblScreenLockHint;
  document.getElementById('lbl-captions').textContent = dict.lblCaptions;
  document.getElementById('lbl-captions-hint').textContent = dict.lblCaptionsHint;
  document.getElementById('lbl-crop').textContent = dict.lblCrop;
  document.getElementById('opt-crop-43').textContent = dict.optCrop43;
  document.getElementById('opt-crop-169').textContent = dict.optCrop169;
  document.getElementById('lbl-channels-title').textContent = dict.lblChannels;
  document.getElementById('lbl-shortcuts-title').textContent = dict.lblShortcuts;
  document.getElementById('shortcuts-grid').innerHTML = dict.shortcutsHtml;
  document.getElementById('offline-notice-settings').innerHTML = dict.offlineNoticeSettings;

  // Install Modal
  document.getElementById('install-modal-title').textContent = dict.installTitle;
  document.getElementById('install-intro-text').innerHTML = dict.installIntro;
  document.getElementById('install-offline-note').innerHTML = dict.installOfflineNote;
  el.btnInstallClose.textContent = dict.installCloseBtn;
  renderInstallModalContent();

  // Hub Modal
  document.getElementById('hub-modal-title').textContent = dict.hubTitle;
  document.getElementById('hub-intro-text').innerHTML = dict.hubIntro;
  document.getElementById('hub-sec-inst').textContent = dict.hubSecInst;
  document.getElementById('hub-sec-comm').textContent = dict.hubSecComm;
  document.getElementById('hub-paypal-btn').textContent = dict.hubPaypal;

  updateRemoteVisuals();
  if (!el.vhsModal.classList.contains('hidden')) renderTapeGrid();
}

function switchLanguage(nextLang) {
  if (nextLang !== 'pt' && nextLang !== 'en') return;
  if (state.lang === nextLang) return;
  soundFX.click();
  state.lang = nextLang;
  try {
    localStorage.setItem(STORAGE_LANG_KEY, state.lang);
  } catch {
    // Ignore storage errors
  }
  applyLanguage();
}

function switchVhsTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.getElementById('tab-shelf').classList.toggle('active', tabName === 'shelf');
  document.getElementById('tab-record').classList.toggle('active', tabName === 'record');
}

function renderTapeHotspots() {
  document.querySelectorAll('.hs-tape').forEach((btn) => {
    const isActive = state.powered && state.mode === 'VCR' && btn.dataset.tapeId === state.tapeId;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function kindLabel(kind) {
  const map = {
    comercial: 'kindLabelComercial',
    clipe: 'kindLabelClipe',
    humor: 'kindLabelHumor',
    tv: 'kindLabelTv',
    novela: 'kindLabelNovela',
    trailer: 'kindLabelTrailer',
    bastidores: 'kindLabelBastidores',
    programa: 'kindLabelPrograma',
    reportagem: 'kindLabelReportagem',
    retrospectiva: 'kindLabelRetrospectiva',
    esporte: 'kindLabelEsporte',
    ciencia: 'kindLabelCiencia'
  };
  return map[kind] ? t(map[kind]) : kind;
}

function buildTapeCard(tape) {
  const isActive = state.mode === 'VCR' && state.tapeId === tape.id;
  const label = state.lang === 'en' && tape.labelEn ? tape.labelEn : tape.label;
  const desc = state.lang === 'en' && tape.descriptionEn ? tape.descriptionEn : (tape.description || '');
  const card = document.createElement('div');
  card.className = `tape-card${isActive ? ' active' : ''}`;
  card.style.setProperty('--tape-accent', tape.accent || '#c93b2b');

  const info = document.createElement('div');
  info.className = 'tape-card-info';
  info.innerHTML = `
    <h3>${escapeHtml(label)}</h3>
    <div class="tape-card-meta">${escapeHtml(tape.brand)} • ${tape.videos.length} ${t('videosCount')}${isActive ? ` • ${t('inDeck')}` : ''}</div>
    ${desc ? `<p class="tape-card-desc">${escapeHtml(desc)}</p>` : ''}
  `;

  const actions = document.createElement('div');
  actions.className = 'tape-card-actions';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'primary-btn';
  playBtn.textContent = t('btnInsert');
  playBtn.setAttribute('aria-label', `${t('btnInsert')} ${label}`);
  playBtn.addEventListener('click', () => insertTape(tape.id, 0, false));
  actions.appendChild(playBtn);

  if (tape.custom) {
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'danger-btn';
    delBtn.textContent = t('btnDelete');
    delBtn.setAttribute('aria-label', `${t('btnDelete')} ${label}`);
    delBtn.addEventListener('click', () => {
      state.customTapes = state.customTapes.filter((item) => item.id !== tape.id);
      if (state.tapeId === tape.id) state.tapeId = DEFAULT_VHS_TAPES[0].id;
      saveCustomTapes();
      renderTapeGrid();
      renderTapeHotspots();
    });
    actions.appendChild(delBtn);
  }

  card.appendChild(info);
  card.appendChild(actions);
  return card;
}

function playSearchResult({ tapeId, videoId, isReserve = false }) {
  const target = resolveVideoPlaybackTarget(getAllTapes(), { tapeId, videoId, isReserve });
  if (!target) return;
  closeDesktopSearch({ restoreFocus: false });
  closeModals({ restoreFocus: false });
  insertTape(target.tape.id, target.index, target.isReserve);
}

function updateSearchAiStatusUi() {
  if (!semanticClient) return;
  const ai = semanticClient.getState();
  let text = '';
  let showBtn = false;

  if (ai.status === 'idle') {
    text = t('searchAiIdle');
    showBtn = true;
  } else if (ai.status === 'loading') {
    text = t('searchAiLoading', { pct: ai.progressPct || 1 });
  } else if (ai.status === 'ready') {
    text = t('searchAiReady', { ms: ai.metrics.initMs ?? 0 });
  } else if (ai.status === 'incompatible') {
    text = t('searchAiIncompatible');
  } else if (ai.status === 'unsupported') {
    text = t('searchAiUnsupported');
  } else {
    text = t('searchAiError');
  }

  for (const [txtEl, btnEl] of [
    [el.topSearchAiText, el.topSearchAiBtn],
    [el.mobileSearchAiText, el.mobileSearchAiBtn]
  ]) {
    if (txtEl) txtEl.textContent = text;
    if (btnEl) {
      btnEl.textContent = t('searchAiEnableBtn');
      btnEl.classList.toggle('hidden', !showBtn);
    }
  }
}

function buildSearchResultCard(hit, compact = false) {
  const row = document.createElement('div');
  row.className = compact ? 'shelf-result-item' : 'search-result-card';
  const tapeName = state.lang === 'en' && hit.tape.labelEn ? hit.tape.labelEn : hit.tape.label;
  const extraTapes = (hit.destinations?.length || 1) - 1;
  const info = document.createElement('div');
  info.className = compact ? 'shelf-result-info' : 'search-result-main';

  const contextHtml = hit.context
    ? `<div class="search-result-context">${escapeHtml(hit.context)}</div>`
    : '';

  info.innerHTML = `
    <div class="${compact ? 'shelf-result-title' : 'search-result-title'}">${escapeHtml(hit.item.title)}</div>
    ${contextHtml}
    <div class="${compact ? 'shelf-result-badges' : 'search-result-badges'}">
      <span class="shelf-badge">${escapeHtml(tapeName)}</span>
      ${extraTapes > 0 ? `<span class="shelf-badge">${escapeHtml(t('searchMoreTapes', { count: extraTapes }))}</span>` : ''}
      ${hit.tape.custom ? `<span class="shelf-badge">${escapeHtml(t('customTapeBrand'))}</span>` : ''}
      ${hit.item.kind ? `<span class="shelf-badge">${escapeHtml(kindLabel(hit.item.kind))}</span>` : ''}
      ${hit.item.decade ? `<span class="shelf-badge">${escapeHtml(hit.item.decade)}</span>` : ''}
      ${hit.isReserve ? `<span class="shelf-badge shelf-badge-reserve">${escapeHtml(t('badgeReserveEn'))}</span>` : ''}
    </div>
  `;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = compact ? 'primary-btn' : 'primary-btn search-watch-btn';
  btn.textContent = t('searchWatchBtn');
  btn.setAttribute('aria-label', `${t('searchWatchBtn')} ${hit.item.title}`);
  btn.addEventListener('click', () => {
    playSearchResult({
      tapeId: hit.tape.id,
      videoId: hit.item.id,
      isReserve: hit.isReserve
    });
  });

  row.appendChild(info);
  row.appendChild(btn);
  return row;
}

function renderInteractiveSearchPanel({
  query,
  includeReserve,
  entityFilter,
  semanticScores,
  statusEl,
  chipsEl,
  suggestionsEl,
  resultsEl,
  onSelectEntity,
  onSelectSuggestion
}) {
  const trimmed = query.trim();
  if (!trimmed) {
    statusEl.textContent = '';
    chipsEl.classList.add('hidden');
    chipsEl.innerHTML = '';
    suggestionsEl.classList.add('hidden');
    suggestionsEl.innerHTML = '';
    resultsEl.innerHTML = `<div class="search-empty-box">${escapeHtml(t('searchStartPrompt'))}</div>`;
    return;
  }

  const out = searchCatalog(getAllTapes(), query, {
    includeReserve,
    entityFilter,
    semanticScores,
    lang: state.lang,
    limit: 40
  });

  clearTimeout(searchLiveTimer);
  searchLiveTimer = setTimeout(() => {
    statusEl.textContent = out.total
      ? t('searchResultsFound', { count: out.total })
      : t('searchNoResults');
  }, 180);

  // Disambiguation chips
  chipsEl.innerHTML = '';
  if (out.groups.length > 0) {
    chipsEl.classList.remove('hidden');
    const allChip = document.createElement('button');
    allChip.type = 'button';
    allChip.className = `search-chip-btn${entityFilter === null ? ' active' : ''}`;
    allChip.textContent = t('searchAllChip', { count: out.total });
    allChip.addEventListener('click', () => onSelectEntity(null));
    chipsEl.appendChild(allChip);

    out.groups.forEach((g) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `search-chip-btn${entityFilter === g.entityId ? ' active' : ''}`;
      chip.textContent = `${state.lang === 'en' ? g.labelEn : g.labelPt} (${g.count})`;
      chip.addEventListener('click', () => onSelectEntity(entityFilter === g.entityId ? null : g.entityId));
      chipsEl.appendChild(chip);
    });
  } else {
    chipsEl.classList.add('hidden');
  }

  // Grounded correction suggestions
  suggestionsEl.innerHTML = '';
  if (out.suggestions.length > 0) {
    suggestionsEl.classList.remove('hidden');
    const lbl = document.createElement('span');
    lbl.className = 'search-suggestions-label';
    lbl.textContent = t('searchDidYouMean');
    suggestionsEl.appendChild(lbl);

    out.suggestions.forEach((term) => {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'search-suggestion-btn';
      sBtn.textContent = term;
      sBtn.addEventListener('click', () => onSelectSuggestion(term));
      suggestionsEl.appendChild(sBtn);
    });
  } else {
    suggestionsEl.classList.add('hidden');
  }

  resultsEl.innerHTML = '';
  if (!out.results.length) {
    resultsEl.innerHTML = `<div class="search-empty-box">${escapeHtml(t('searchNoResults'))}</div>`;
    return;
  }

  out.results.forEach((hit) => {
    resultsEl.appendChild(buildSearchResultCard(hit, false));
  });
}

function renderDesktopSearch() {
  const query = el.topSearchInput.value || '';
  el.topSearchClear.classList.toggle('hidden', query.length === 0);
  const shouldShow = query.trim().length > 0;
  el.topSearchPanel.classList.toggle('hidden', !shouldShow);
  el.topSearchInput.setAttribute('aria-expanded', String(shouldShow));
  if (!shouldShow) {
    desktopEntityFilter = null;
    desktopSemanticScores = null;
    return;
  }

  renderInteractiveSearchPanel({
    query,
    includeReserve: Boolean(el.topSearchReserve?.checked),
    entityFilter: desktopEntityFilter,
    semanticScores: desktopSemanticScores,
    statusEl: el.topSearchStatus,
    chipsEl: el.topSearchChips,
    suggestionsEl: el.topSearchSuggestions,
    resultsEl: el.topSearchResults,
    onSelectEntity: (eid) => {
      desktopEntityFilter = eid;
      renderDesktopSearch();
    },
    onSelectSuggestion: (term) => {
      el.topSearchInput.value = term;
      desktopEntityFilter = null;
      triggerSemanticForDesktop(term);
      renderDesktopSearch();
    }
  });
}

function triggerSemanticForDesktop(query) {
  desktopSemanticScores = null;
  if (semanticClient && semanticClient.getState().status === 'ready' && query.trim().length >= 2) {
    semanticClient.query(query, (scoreMap) => {
      if ((el.topSearchInput.value || '').trim() === query.trim()) {
        desktopSemanticScores = scoreMap;
        renderDesktopSearch();
      }
    });
  }
}

function closeDesktopSearch({ restoreFocus = false, clearInput = false } = {}) {
  el.topSearchPanel.classList.add('hidden');
  el.topSearchInput.setAttribute('aria-expanded', 'false');
  if (clearInput) {
    el.topSearchInput.value = '';
    el.topSearchClear.classList.add('hidden');
    desktopEntityFilter = null;
    desktopSemanticScores = null;
  }
  if (restoreFocus) {
    el.topSearchInput.focus();
  }
}

function renderMobileSearch() {
  const query = el.mobileSearchInput.value || '';
  el.mobileSearchClear.classList.toggle('hidden', query.length === 0);
  renderInteractiveSearchPanel({
    query,
    includeReserve: Boolean(el.mobileSearchReserve?.checked),
    entityFilter: mobileEntityFilter,
    semanticScores: mobileSemanticScores,
    statusEl: el.mobileSearchStatus,
    chipsEl: el.mobileSearchChips,
    suggestionsEl: el.mobileSearchSuggestions,
    resultsEl: el.mobileSearchResults,
    onSelectEntity: (eid) => {
      mobileEntityFilter = eid;
      renderMobileSearch();
    },
    onSelectSuggestion: (term) => {
      el.mobileSearchInput.value = term;
      mobileEntityFilter = null;
      triggerSemanticForMobile(term);
      renderMobileSearch();
    }
  });
}

function triggerSemanticForMobile(query) {
  mobileSemanticScores = null;
  if (semanticClient && semanticClient.getState().status === 'ready' && query.trim().length >= 2) {
    semanticClient.query(query, (scoreMap) => {
      if ((el.mobileSearchInput.value || '').trim() === query.trim()) {
        mobileSemanticScores = scoreMap;
        renderMobileSearch();
      }
    });
  }
}

function syncSearchModalViewport() {
  if (!el.searchModal || el.searchModal.classList.contains('hidden')) return;
  const vv = window.visualViewport;
  const h = vv ? Math.round(vv.height) : window.innerHeight;
  if (h > 0) {
    el.searchModal.style.setProperty('--search-vvh', `${h}px`);
  }
}

function openSearchModal() {
  soundFX.click();
  updateSearchAiStatusUi();
  renderMobileSearch();
  modalManager.open(el.searchModal, { initialFocus: el.mobileSearchInput });
  syncSearchModalViewport();
}

function renderShelfSearchResults() {
  const query = el.shelfSearch?.value || '';
  const decade = el.shelfFilterDecade?.value || 'all';
  const kind = el.shelfFilterKind?.value || 'all';
  const includeReserve = Boolean(el.shelfFilterReserve?.checked);
  const hasFilter = query.trim().length > 0 || decade !== 'all' || kind !== 'all' || includeReserve;

  el.shelfSearchResults.classList.toggle('hidden', !hasFilter);
  if (!hasFilter) {
    el.shelfSearchResults.innerHTML = '';
    return;
  }

  const out = searchCatalog(getAllTapes(), query, {
    decade,
    kind,
    includeReserve,
    semanticScores: shelfSemanticScores,
    lang: state.lang,
    limit: 40
  });
  const hits = out.results;
  el.shelfSearchResults.innerHTML = '';

  const head = document.createElement('div');
  head.className = 'shelf-results-head';
  head.textContent = hits.length ? t('shelfResultsCount', { count: hits.length }) : t('shelfNoResults');
  el.shelfSearchResults.appendChild(head);

  if (!hits.length) return;

  const list = document.createElement('div');
  list.className = 'shelf-results-list';
  hits.slice(0, 40).forEach((hit) => {
    list.appendChild(buildSearchResultCard(hit, true));
  });
  el.shelfSearchResults.appendChild(list);
}

function renderTapeGrid() {
  el.tapeGrid.innerHTML = '';
  DEFAULT_VHS_TAPES.forEach((tape) => {
    el.tapeGrid.appendChild(buildTapeCard(tape));
  });

  const hasCustom = state.customTapes.length > 0;
  el.customTapeSection.classList.toggle('hidden', !hasCustom);
  el.customTapeGrid.innerHTML = '';
  state.customTapes.forEach((tape) => {
    el.customTapeGrid.appendChild(buildTapeCard(tape));
  });

  renderShelfSearchResults();
}

function renderSettingsChannels() {
  el.settingsChannelList.innerHTML = '';
  TV_CHANNELS.forEach((ch, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'channel-chip';
    const isActive = state.mode === 'TV' && state.channelIndex === idx;
    if (isActive) {
      btn.classList.add('active');
    }
    btn.setAttribute('aria-pressed', String(isActive));
    btn.innerHTML = `<strong>CH ${ch.number}</strong><span>${escapeHtml(ch.name)}</span>`;
    btn.addEventListener('click', () => {
      soundFX.click();
      tuneChannelNumber(Number(ch.number));
      closeModals({ restoreFocus: false });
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
  // Desktop & Mobile Smart Search
  el.topSearchForm.addEventListener('submit', (e) => e.preventDefault());
  el.topSearchInput.addEventListener('input', () => {
    desktopEntityFilter = null;
    const q = el.topSearchInput.value || '';
    triggerSemanticForDesktop(q);
    renderDesktopSearch();
  });
  el.topSearchInput.addEventListener('focus', () => {
    if ((el.topSearchInput.value || '').trim().length > 0) {
      renderDesktopSearch();
    }
  });
  el.topSearchClear.addEventListener('click', () => {
    closeDesktopSearch({ restoreFocus: true, clearInput: true });
  });
  el.topSearchClose.addEventListener('click', () => {
    closeDesktopSearch({ restoreFocus: true, clearInput: false });
  });
  el.topSearchReserve.addEventListener('change', renderDesktopSearch);
  el.topSearchAiBtn.addEventListener('click', () => semanticClient?.enable());

  el.dockSearch.addEventListener('click', openSearchModal);
  el.closeSearchModal.addEventListener('click', () => closeModals());
  el.mobileSearchForm.addEventListener('submit', (e) => e.preventDefault());
  el.mobileSearchInput.addEventListener('input', () => {
    mobileEntityFilter = null;
    const q = el.mobileSearchInput.value || '';
    triggerSemanticForMobile(q);
    renderMobileSearch();
  });
  el.mobileSearchClear.addEventListener('click', () => {
    el.mobileSearchInput.value = '';
    mobileEntityFilter = null;
    mobileSemanticScores = null;
    renderMobileSearch();
    el.mobileSearchInput.focus();
  });
  el.mobileSearchReserve.addEventListener('change', renderMobileSearch);
  el.mobileSearchAiBtn.addEventListener('click', () => semanticClient?.enable());
  el.searchModal.addEventListener('click', (e) => {
    if (e.target === el.searchModal) closeModals();
  });

  document.addEventListener('click', (e) => {
    if (
      !el.topSearchPanel.classList.contains('hidden') &&
      el.topSearchShell &&
      !el.topSearchShell.contains(e.target)
    ) {
      closeDesktopSearch({ restoreFocus: false });
    }
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncSearchModalViewport);
  }

  // VCR Hardware Hotspots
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
      showOSD(t('osdLiveMode'), state.liveSync ? t('osdOn') : t('osdOff'));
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

  // Compact Retro Remote Control
  el.retroRemote.addEventListener('click', (e) => {
    if (e.target.closest('.remote-btn')) blinkRemoteLed();
  });
  el.remotePower.addEventListener('click', togglePower);
  el.remotePlayPause.addEventListener('click', vcrPause);
  el.remotePrev.addEventListener('click', () => vcrSeek(-1));
  el.remoteNext.addEventListener('click', () => vcrSeek(1));
  el.remoteChDown.addEventListener('click', () => changeChannel(-1));
  el.remoteChUp.addEventListener('click', () => changeChannel(1));
  el.remoteVolDown.addEventListener('click', () => setVolume(state.volume - 10));
  el.remoteVolUp.addEventListener('click', () => setVolume(state.volume + 10));
  el.remoteMute.addEventListener('click', toggleMute);
  el.remoteTapes.addEventListener('click', () => openVhsModal('shelf'));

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
  el.dockInstall.addEventListener('click', async () => {
    if (!pwaController) return;
    const result = await pwaController.triggerInstall();
    if (result.mode === 'native') {
      if (result.outcome === 'accepted' && state.powered) {
        showOSD(t('osdPwaInstalled'));
      }
    } else if (result.mode === 'instructions') {
      openInstallModal();
    }
  });
  el.langPt.addEventListener('click', () => switchLanguage('pt'));
  el.langEn.addEventListener('click', () => switchLanguage('en'));
  el.dockHub.addEventListener('click', openHubModal);

  // Modals close buttons & backdrop clicks
  el.closeVhsModal.addEventListener('click', () => closeModals());
  el.closeSettingsModal.addEventListener('click', () => closeModals());
  el.closeInstallModal.addEventListener('click', () => closeModals());
  el.btnInstallClose.addEventListener('click', () => closeModals());
  el.closeHubModal.addEventListener('click', () => closeModals());
  el.vhsModal.addEventListener('click', (e) => {
    if (e.target === el.vhsModal) closeModals();
  });
  el.settingsModal.addEventListener('click', (e) => {
    if (e.target === el.settingsModal) closeModals();
  });
  el.installModal.addEventListener('click', (e) => {
    if (e.target === el.installModal) closeModals();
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
      state.formFeedbackKey = 'errTapeName';
      el.customTapeFeedback.textContent = t('errTapeName');
      el.customTapeName.focus();
      return;
    }
    if (!lines.length) {
      state.formFeedbackKey = 'errTapeLinks';
      el.customTapeFeedback.textContent = t('errTapeLinks');
      el.customTapeLinks.focus();
      return;
    }

    const newTape = {
      id: `custom-${Date.now()}`,
      label: name.toUpperCase(),
      brand: t('customTapeBrand'),
      accent: '#42b87a',
      custom: true,
      videos: lines.map((id, idx) => ({ id, title: `${name} #${idx + 1}` }))
    };

    state.customTapes.push(newTape);
    saveCustomTapes();
    state.formFeedbackKey = '';
    el.customTapeFeedback.textContent = '';
    el.customTapeName.value = '';
    el.customTapeLinks.value = '';
    insertTape(newTape.id);
  });

  // Settings Controls
  el.shelfSearch?.addEventListener('input', () => {
    shelfSemanticScores = null;
    const q = el.shelfSearch?.value || '';
    if (semanticClient && semanticClient.getState().status === 'ready' && q.trim().length >= 2) {
      semanticClient.query(q, (scoreMap) => {
        if ((el.shelfSearch?.value || '').trim() === q.trim()) {
          shelfSemanticScores = scoreMap;
          renderShelfSearchResults();
        }
      });
    }
    renderShelfSearchResults();
  });
  el.shelfFilterDecade?.addEventListener('change', renderShelfSearchResults);
  el.shelfFilterKind?.addEventListener('change', renderShelfSearchResults);
  el.shelfFilterReserve?.addEventListener('change', renderShelfSearchResults);
  el.toggleCaptions?.addEventListener('change', (e) => {
    state.preferCaptionsPt = e.target.checked;
    savePrefs();
    applyPreferredCaptions();
  });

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
      showOSD(state.screenLock ? t('osdLocked') : t('osdUnlocked'), state.screenLock ? t('osdLockedSub') : '');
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
      showOSD(t('osdUnlocked'), t('osdUnlockedSub'));
    }
  });
  el.selectCrop.addEventListener('change', (e) => {
    state.cropMode = e.target.value;
    savePrefs();
    updateDisplays();
  });

  // Global keyboard handler (modal focus trap & Escape first, then TV/VCR shortcuts)
  window.addEventListener('keydown', (e) => {
    if (modalManager && modalManager.handleKeydown(e)) {
      return;
    }
    if (modalManager && modalManager.isOpen()) {
      return;
    }
    if (e.key === 'Escape' && !el.topSearchPanel.classList.contains('hidden')) {
      e.preventDefault();
      closeDesktopSearch({ restoreFocus: true });
      return;
    }

    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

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
modalManager = createModalManager({
  modals: [el.vhsModal, el.settingsModal, el.installModal, el.hubModal, el.searchModal],
  getBackgroundElements: () => [el.appStage, el.controlsDock, el.topSearchShell],
  doc: document
});

semanticClient = createSemanticClient({
  workerUrl: './js/semantic-worker.js?v=2.5.1',
  expectedCatalogHash: SEARCH_INDEX_HASH,
  onStateChange: (aiState) => {
    updateSearchAiStatusUi();
    if (aiState.status === 'ready') {
      if (!el.topSearchPanel.classList.contains('hidden')) {
        triggerSemanticForDesktop(el.topSearchInput.value || '');
      }
      if (!el.searchModal.classList.contains('hidden')) {
        triggerSemanticForMobile(el.mobileSearchInput.value || '');
      }
    }
  }
});

pwaController = createPwaInstallController({
  win: window,
  nav: navigator,
  onStateChange: (pwaState) => {
    syncInstallUi(pwaState);
    if (pwaState.installed && state.powered) {
      showOSD(t('osdPwaInstalled'));
    }
  }
});

function applyDeepLinkFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const tapeParam = params.get('tape');
  const videoParam = params.get('v');
  const chParam = params.get('ch');
  const qParam = params.get('q');
  const includeReserve = params.get('reserve') === '1';

  if (videoParam || tapeParam) {
    const resolvedTape = tapeParam ? resolveTapeId(tapeParam) : null;
    if (videoParam) {
      const target = resolveVideoPlaybackTarget(getAllTapes(), {
        tapeId: resolvedTape,
        videoId: videoParam,
        isReserve: includeReserve
      });
      if (target) {
        insertTape(target.tape.id, target.index, target.isReserve);
        return;
      }
    }
    if (resolvedTape) {
      insertTape(resolvedTape, 0, includeReserve);
      return;
    }
  } else if (chParam) {
    const num = Number(chParam);
    if (Number.isInteger(num) && num >= 1 && num <= TV_CHANNELS.length) {
      tuneChannelNumber(num);
      return;
    }
  }

  if (qParam && qParam.trim()) {
    el.topSearchInput.value = qParam.trim();
    el.mobileSearchInput.value = qParam.trim();
    if (window.innerWidth > 768) {
      renderDesktopSearch();
    }
  }
}

loadSavedData();
bindEvents();
applyLanguage();
semanticClient.checkCachedAndAutoInit();
syncInstallUi(pwaController.getState());
updateDisplays();
initYouTubeAPI();
applyDeepLinkFromUrl();

const hubYearEl = document.getElementById('hub-year');
if (hubYearEl) hubYearEl.textContent = String(new Date().getFullYear());

if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => reg.update().catch(() => {}))
    .catch(() => {});
}

// Keep standby clock fresh
setInterval(() => {
  if (!state.powered) updateDisplays();
}, 15000);
