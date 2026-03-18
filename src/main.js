import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import HomeScene from './scenes/HomeScene.js';
import PlayerAnswerScene from './scenes/PlayerAnswerScene.js';
import RevealScene from './scenes/RevealScene.js';
import FinalResultScene from './scenes/FinalResultScene.js';
import RankingScene from './scenes/RankingScene.js';

// Música de fundo via HTML Audio — bypassa o loader do Phaser para não travar o boot
// Preferências de som (persistidas na sessão)
window._musicEnabled = true;
window._sfxEnabled = true;

window.startBgMusic = () => {
  if (window._bgAudio) return Promise.resolve();
  const audio = new Audio('assets/sounds/musica-fundo.mp3');
  audio.loop = true;
  audio.volume = window._musicEnabled ? 0.15 : 0;
  window._bgAudio = audio;
  return audio.play();
};

window.setMusicEnabled = (enabled) => {
  window._musicEnabled = enabled;
  if (window._bgAudio) window._bgAudio.volume = enabled ? 0.35 : 0;
};

// Sistema de efeitos sonoros
const _sfxCache = {};
window.playSound = (name) => {
  if (!window._sfxEnabled) return;
  try {
    if (!_sfxCache[name]) _sfxCache[name] = new Audio(`assets/sounds/${name}.mp3`);
    const sfx = _sfxCache[name].cloneNode();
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
