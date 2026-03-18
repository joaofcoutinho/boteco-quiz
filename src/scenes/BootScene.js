import Phaser from 'phaser';
import { PLAYERS } from '../config/players.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const W = 390, H = 844;

    // Fundo escuro
    this.add.rectangle(W / 2, H / 2, W, H, 0x0D0605);

    // Partículas decorativas (bolinhas flutuantes)
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const r = Math.random() * 3 + 1;
      const alpha = Math.random() * 0.25 + 0.05;
      const dot = this.add.graphics();
      dot.fillStyle(0xF5A623, alpha);
      dot.fillCircle(x, y, r);
    }

    // Logo via DOM — posicionada dentro do #game-container para respeitar safe areas
    const logoEl = document.createElement('img');
    logoEl.src = 'assets/logo-botecoquiz.png';
    logoEl.id = 'boot-logo';
    Object.assign(logoEl.style, {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -200px)',
      width: '200px',
      height: '200px',
      objectFit: 'contain',
      zIndex: '10',
      pointerEvents: 'none',
      opacity: '0',
      transition: 'opacity 0.6s ease',
    });
    (document.getElementById('game-container') || document.body).appendChild(logoEl);
    // Fade-in da logo DOM
    requestAnimationFrame(() => requestAnimationFrame(() => { logoEl.style.opacity = '1'; }));

    // Título abaixo da logo
    this.add.text(W / 2, H / 2 + 30, 'BOTECO', {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '52px',
      color: '#F5A623',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5).setAlpha(0.9);

    this.add.text(W / 2, H / 2 + 82, 'QUIZ', {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '38px',
      color: '#FFFFFF',
      letterSpacing: 12,
    }).setOrigin(0.5).setAlpha(0.7);

    // Separador
    const sep = this.add.graphics();
    sep.fillStyle(0xF5A623, 0.4);
    sep.fillRect(W / 2 - 60, H / 2 + 118, 120, 2);

    // Barra de progresso — track
    this.add.graphics().fillStyle(0x2A1A0A, 1).fillRoundedRect(W / 2 - 130, H / 2 + 145, 260, 6, 3);
    // Barra de progresso — fill
    const progressBar = this.add.graphics();
    this.progressValue = 0;

    this.load.on('progress', (value) => {
      this.progressValue = value;
      progressBar.clear();
      progressBar.fillStyle(0xF5A623, 1);
      progressBar.fillRoundedRect(W / 2 - 130, H / 2 + 145, 260 * value, 6, 3);
    });

    // Texto "Carregando..."
    const msgs = [
      'Enchendo os copos...',
      'JP gostoso está se preparando... 😏',
      'Preparando o quiz...',
      'Abrindo as cervejas...',
      'Quase lá...',
    ];
    this.loadingTxt = this.add.text(W / 2, H / 2 + 168, msgs[0], {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      color: '#666666',
    }).setOrigin(0.5);

    let msgIdx = 0;
    this.time.addEvent({
      delay: 700,
      repeat: msgs.length - 1,
      callback: () => {
        msgIdx = Math.min(msgIdx + 1, msgs.length - 1);
        const isEasterEgg = msgs[msgIdx].includes('JP gostoso');
        this.loadingTxt
          .setText(msgs[msgIdx])
          .setColor(isEasterEgg ? '#F5A623' : '#666666')
          .setFontSize(isEasterEgg ? '14px' : '13px');
      },
    });

    // Versão
    this.add.text(W / 2, H - 30, 'v1.0 • só pra vocês 🍻', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '11px',
      color: '#333333',
    }).setOrigin(0.5);

    // Assets
    this.load.image('logo', 'assets/logo-botecoquiz.png');
    for (const player of PLAYERS) {
      this.load.image(player.avatar, player.avatarPath);
    }

    this.load.on('loaderror', (file) => {
      console.log(`Asset not found: ${file.key}`);
    });
  }

  create() {
    const W = 390, H = 844;

    // Barra cheia antes de sair
    const full = this.add.graphics();
    full.fillStyle(0xF5A623, 1);
    full.fillRoundedRect(W / 2 - 130, H / 2 + 145, 260, 6, 3);

    this.loadingTxt.setText('Pronto! 🎉').setColor('#F5A623');

    // Aguarda um pouco para apreciar a tela, depois faz fade e vai para Home
    this.time.delayedCall(500, () => {
      const logoEl = document.getElementById('boot-logo');
      if (logoEl) {
        logoEl.style.opacity = '0';
        setTimeout(() => logoEl.remove(), 600);
      }

      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('HomeScene');
      });
    });
  }
}
