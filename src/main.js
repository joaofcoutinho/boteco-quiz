import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import HomeScene from './scenes/HomeScene.js';
import PlayerAnswerScene from './scenes/PlayerAnswerScene.js';
import RevealScene from './scenes/RevealScene.js';
import FinalResultScene from './scenes/FinalResultScene.js';
import RankingScene from './scenes/RankingScene.js';

// Preferências de som (persistidas na sessão)
window._musicEnabled = true;
window._sfxEnabled = true;

// Safari/iOS exige um gesto do usuário para desbloquear o áudio.
// Este listener captura o primeiro toque e desbloqueia tudo.
function _unlockAudio() {
  document.removeEventListener('touchstart', _unlockAudio, true);
  document.removeEventListener('touchend', _unlockAudio, true);
  document.removeEventListener('click', _unlockAudio, true);

  // Desbloqueia o AudioContext (necessário no Safari)
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      setTimeout(() => ctx.close && ctx.close(), 500);
    }
  } catch (e) {}

  // Retenta a música de fundo se estava bloqueada
  if (window._bgAudio && window._bgAudio.paused) {
    window._bgAudio.play().catch(() => {});
  }
}
document.addEventListener('touchstart', _unlockAudio, true);
document.addEventListener('touchend', _unlockAudio, true);
document.addEventListener('click', _unlockAudio, true);

// Música de fundo via HTML Audio
// FIX Safari: verifica se está pausada (bloqueada) antes de retornar cedo
window.startBgMusic = () => {
  if (window._bgAudio && !window._bgAudio.paused) return Promise.resolve();
  if (!window._bgAudio) {
    const audio = new Audio('assets/sounds/musica-fundo.mp3');
    audio.loop = true;
    audio.volume = window._musicEnabled ? 0.15 : 0;
    audio.preload = 'auto';
    window._bgAudio = audio;
  }
  return window._bgAudio.play();
};

window.setMusicEnabled = (enabled) => {
  window._musicEnabled = enabled;
  if (window._bgAudio) window._bgAudio.volume = enabled ? 0.35 : 0;
};

// Sistema de efeitos sonoros
// FIX Safari: cria novo Audio a cada chamada — cloneNode() é instável no Safari iOS
window.playSound = (name) => {
  if (!window._sfxEnabled) return;
  try {
    const sfx = new Audio(`assets/sounds/${name}.mp3`);
    sfx.volume = 0.6;
    sfx.play().catch(() => {});
  } catch (e) {}
};

// Troca o background via CSS — bypassa o loader do Phaser para imagens grandes
window.setBg = (filename) => {
  const el = document.getElementById('bg-layer');
  if (!el) return;
  if (filename) {
    el.style.backgroundImage = `url('assets/backgrounds/${filename}')`;
    el.style.opacity = '1';
  } else {
    el.style.backgroundImage = 'none';
    el.style.opacity = '0';
  }
};

const config = {
  type: Phaser.AUTO,
  parent: 'game-container', // usa o container com safe-area insets
  width: 390,
  height: 844,
  transparent: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, HomeScene, PlayerAnswerScene, RevealScene, FinalResultScene, RankingScene],
};

new Phaser.Game(config);
