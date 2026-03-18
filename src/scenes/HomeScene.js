import Phaser from 'phaser';
import { PLAYERS, isSelected, togglePlayer, getActivePlayers, getSelectedCount } from '../config/players.js';
import { getPlayerData } from '../utils/storage.js';

export default class HomeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HomeScene' });
  }

  create() {
    const W = 390, H = 844;

    window.setBg('splash_home.png');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.35);

    // Tenta iniciar a música (Safari desbloqueia via listener de touch em main.js)
    window.startBgMusic().catch(() => {});

    // Logo
    this.add.image(W / 2, 110, 'logo').setDisplaySize(220, 220);

    // Subtítulo
    this.add.text(W / 2, 228, 'Toque no seu personagem para entrar', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      color: '#AAAAAA',
    }).setOrigin(0.5);

    // Grid de personagens
    this.cardObjects = {};
    this.drawPlayerGrid();

    // Botão INICIAR
    this.startBtnG = this.add.graphics();
    this.startBtnHit = this.add.rectangle(W / 2, H - 160, 310, 64, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    this.startBtnTxt = this.add.text(W / 2, H - 160, '▶  INICIAR RODADA', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '22px',
      color: '#1A0A00',
    }).setOrigin(0.5);
    this.startBtnHit.on('pointerdown', () => {
      window.playSound('click');
      if (getSelectedCount() === 0) {
        this.showToast('Selecione ao menos 1 jogador!');
        return;
      }
      this.scene.start('PlayerAnswerScene', { questionIndex: 0, playerIndex: 0, answers: [], usedQuestionIds: [] });
    });
    this.updateStartButton();

    // Botão RANKING
    const rG = this.add.graphics();
    rG.fillStyle(0x333333, 1);
    rG.fillRoundedRect(W / 2 - 155, H - 112, 310, 44, 12);
    this.add.text(W / 2, H - 90, '🏆  VER RANKING', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '17px',
      color: '#FFE900',
    }).setOrigin(0.5);
    this.add.rectangle(W / 2, H - 90, 310, 44, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { window.playSound('click'); this.scene.start('RankingScene'); });

    // Botão de configurações — círculo estilizado
    const gearBg = this.add.graphics().setDepth(20);
    gearBg.fillStyle(0x000000, 0.55);
    gearBg.fillCircle(W - 30, 30, 22);
    gearBg.lineStyle(1.5, 0xF5A623, 0.7);
    gearBg.strokeCircle(W - 30, 30, 22);
    this.add.text(W - 30, 30, '⚙️', { fontSize: '20px' })
      .setOrigin(0.5).setDepth(21);
    this.add.rectangle(W - 30, 30, 44, 44, 0x000000, 0)
      .setDepth(22).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { window.playSound('click'); this.showSettingsMenu(); })
      .on('pointerover', () => { gearBg.clear(); gearBg.fillStyle(0x1A1A1A, 0.85); gearBg.fillCircle(W - 30, 30, 22); gearBg.lineStyle(2, 0xF5A623, 1); gearBg.strokeCircle(W - 30, 30, 22); })
      .on('pointerout', () => { gearBg.clear(); gearBg.fillStyle(0x000000, 0.55); gearBg.fillCircle(W - 30, 30, 22); gearBg.lineStyle(1.5, 0xF5A623, 0.7); gearBg.strokeCircle(W - 30, 30, 22); });
  }

  showSettingsMenu() {
    const W = 390, H = 844;
    if (this.settingsOpen) return;
    this.settingsOpen = true;

    // Overlay de fundo
    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6)
      .setDepth(30).setInteractive();

    // Painel
    const panelW = 280, panelH = 200;
    const panelX = W / 2 - panelW / 2;
    const panelY = H / 2 - panelH / 2;
    const panel = this.add.graphics().setDepth(31);
    panel.fillStyle(0x1A1A1A, 1);
    panel.fillRoundedRect(panelX, panelY, panelW, panelH, 16);
    panel.lineStyle(2, 0xF5A623, 1);
    panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 16);

    const title = this.add.text(W / 2, panelY + 28, '⚙️  Configurações', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '20px',
      color: '#F5A623',
    }).setOrigin(0.5).setDepth(31);

    // Separador
    const sep = this.add.graphics().setDepth(31);
    sep.lineStyle(1, 0x333333, 1);
    sep.lineBetween(panelX + 20, panelY + 50, panelX + panelW - 20, panelY + 50);

    // Toggle música
    const musicRow = this.createToggleRow(
      W / 2, panelY + 85,
      '🎵  Música de fundo',
      window._musicEnabled,
      (val) => { window.setMusicEnabled(val); },
      31
    );

    // Toggle efeitos
    const sfxRow = this.createToggleRow(
      W / 2, panelY + 140,
      '🔊  Efeitos sonoros',
      window._sfxEnabled,
      (val) => { window._sfxEnabled = val; },
      31
    );

    // Separador inferior
    const sep2 = this.add.graphics().setDepth(31);
    sep2.lineStyle(1, 0x333333, 1);
    sep2.lineBetween(panelX + 20, panelY + 162, panelX + panelW - 20, panelY + 162);

    // Botão fechar
    const closeBtn = this.add.text(W / 2 + 60, panelY + panelH - 22, 'FECHAR', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '15px',
      color: '#666666',
    }).setOrigin(0.5).setDepth(32).setInteractive({ useHandCursor: true });

    const closeAll = () => {
      window.playSound('click');
      [overlay, panel, title, sep, sep2, closeBtn, homeBtn].forEach(o => o.destroy());
      musicRow.forEach(o => o.destroy());
      sfxRow.forEach(o => o.destroy());
      this.settingsOpen = false;
    };

    // Botão voltar ao início
    const homeBtn = this.add.text(W / 2 - 60, panelY + panelH - 22, '🏠 INÍCIO', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '15px',
      color: '#F5A623',
    }).setOrigin(0.5).setDepth(32).setInteractive({ useHandCursor: true });
    homeBtn.on('pointerdown', () => {
      window.playSound('click');
      this.settingsOpen = false;
      this.scene.start('HomeScene');
    });

    closeBtn.on('pointerdown', closeAll);
    overlay.on('pointerdown', closeAll);
  }

  createToggleRow(cx, y, label, initialValue, onChange, depth) {
    const objs = [];

    const lbl = this.add.text(cx - 60, y, label, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      color: '#CCCCCC',
    }).setOrigin(0, 0.5).setDepth(depth);
    objs.push(lbl);

    let enabled = initialValue;

    const trackG = this.add.graphics().setDepth(depth);
    const knobG = this.add.graphics().setDepth(depth + 1);

    const draw = () => {
      trackG.clear();
      trackG.fillStyle(enabled ? 0xF5A623 : 0x444444, 1);
      trackG.fillRoundedRect(cx + 80, y - 13, 44, 26, 13);
      knobG.clear();
      knobG.fillStyle(0xFFFFFF, 1);
      knobG.fillCircle(enabled ? cx + 80 + 31 : cx + 80 + 13, y, 10);
    };
    draw();
    objs.push(trackG, knobG);

    const hitArea = this.add.rectangle(cx + 102, y, 44, 26, 0x000000, 0)
      .setDepth(depth + 2).setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => {
      enabled = !enabled;
      draw();
      onChange(enabled);
      window.playSound('click');
    });
    objs.push(hitArea);

    return objs;
  }

  drawPlayerGrid() {
    const W = 390;
    const cols = 3;
    const cellW = 110;
    const cellH = 118;
    const gapX = (W - cols * cellW) / (cols + 1);
    const startY = 248;

    PLAYERS.forEach((player, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = gapX + col * (cellW + gapX) + cellW / 2;
      const cy = startY + row * (cellH + 8) + cellH / 2;

      const selected = isSelected(player.id);

      // Fundo do card
      const cardG = this.add.graphics();
      this.drawCard(cardG, cx, cy, cellW, cellH, player, selected);

      // Avatar
      const avatarObj = this.drawAvatarCircle(player, cx, cy - 20, 34, selected);

      // Nome
      const nameTxt = this.add.text(cx, cy + 22, player.name.split(' ')[0], {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: '13px',
        color: selected ? '#FFFFFF' : '#CCCCCC',
      }).setOrigin(0.5);

      // Check badge
      const checkTxt = this.add.text(cx + 32, cy - 50, selected ? '✅' : '', {
        fontSize: '14px',
      }).setOrigin(0.5);

      // Área de toque
      const hit = this.add.rectangle(cx, cy, cellW, cellH, 0x000000, 0)
        .setInteractive({ useHandCursor: true });

      this.cardObjects[player.id] = { cardG, nameTxt, checkTxt, hit, cx, cy, cellW, cellH };

      hit.on('pointerdown', () => {
        window.playSound('click');
        if (player.banned) {
          this.showToast('🚫 Lucas está de castigo e não pode jogar!');
          return;
        }
        togglePlayer(player.id);
        this.refreshCard(player);
        this.updateStartButton();
      });
    });
  }

  drawCard(g, cx, cy, w, h, player, selected) {
    g.clear();
    if (selected) {
      g.fillStyle(0x000000, 0.85);
      g.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
      g.lineStyle(3, player.color, 1);
      g.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
    } else {
      g.fillStyle(0x111111, 0.92);
      g.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
      g.lineStyle(1, 0x555555, 1);
      g.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
    }
  }

  drawAvatarCircle(player, x, y, radius, selected) {
    const g = this.add.graphics();
    const alpha = selected ? 1 : 0.9;

    if (this.textures.exists(player.avatar) && this.textures.get(player.avatar).key !== '__MISSING') {
      if (selected) {
        g.lineStyle(3, player.color, 1);
        g.strokeCircle(x, y, radius + 3);
      }
      const img = this.add.image(x, y, player.avatar)
        .setDisplaySize(radius * 2, radius * 2)
        .setAlpha(alpha);
      const mask = this.make.graphics({ x: 0, y: 0, add: false });
      mask.fillStyle(0xffffff);
      mask.fillCircle(x, y, radius);
      img.setMask(mask.createGeometryMask());
    } else {
      g.fillStyle(player.color, alpha);
      g.fillCircle(x, y, radius);
      this.add.text(x, y, player.name.substring(0, 2).toUpperCase(), {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: '16px',
        color: '#000000',
      }).setOrigin(0.5).setAlpha(alpha);
    }
    return g;
  }

  refreshCard(player) {
    const obj = this.cardObjects[player.id];
    if (!obj) return;
    const selected = isSelected(player.id);
    const { cardG, nameTxt, checkTxt, cx, cy, cellW, cellH } = obj;

    this.drawCard(cardG, cx, cy, cellW, cellH, player, selected);
    nameTxt.setColor(selected ? '#FFFFFF' : '#888888');
    checkTxt.setText(selected ? '✅' : '');
  }

  updateStartButton() {
    const W = 390, H = 844;
    const count = getSelectedCount();
    const active = count > 0;

    this.startBtnG.clear();
    this.startBtnG.fillStyle(active ? 0xF5A623 : 0x555555, 1);
    this.startBtnG.fillRoundedRect(W / 2 - 155, H - 192, 310, 64, 16);

    this.startBtnTxt.setColor(active ? '#1A0A00' : '#888888');
    const label = active
      ? `▶  INICIAR (${count} jogador${count > 1 ? 'es' : ''})`
      : '▶  INICIAR RODADA';
    this.startBtnTxt.setText(label);
  }

  showToast(msg) {
    const W = 390, H = 844;
    const toast = this.add.text(W / 2, H - 230, msg, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      color: '#FFFFFF',
      backgroundColor: '#FF2D55',
      padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    this.tweens.add({ targets: toast, alpha: 1, duration: 200 });
    this.time.delayedCall(1800, () => {
      this.tweens.add({ targets: toast, alpha: 0, duration: 300, onComplete: () => toast.destroy() });
    });
  }
}
