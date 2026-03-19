import Phaser from 'phaser';
import { PLAYERS, isSelected, togglePlayer, getActivePlayers, getSelectedCount } from '../config/players.js';
import { getPlayerData } from '../utils/storage.js';

export default class HomeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HomeScene' });
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;
    const CW = Math.min(W, 700);
    const LX = Math.floor((W - CW) / 2);
    const btnW = Math.min(320, CW - 60);

    // Layout calculado de baixo pra cima para evitar sobreposição
    const BOTTOM_PAD   = Math.max(14, H * 0.018);
    const RANK_H       = 44;
    const BTN_GAP      = 8;
    const START_H      = 64;
    const GRID_PAD_BOT = 14;
    const GRID_PAD_TOP = 10;
    const LOGO_SIZE    = Math.min(180, H * 0.22);
    const LOGO_PAD_TOP = Math.max(10, H * 0.02);

    const rankBtnCY   = H - BOTTOM_PAD - RANK_H / 2;
    const startBtnCY  = rankBtnCY - RANK_H / 2 - BTN_GAP - START_H / 2;
    const gridBottom  = startBtnCY - START_H / 2 - GRID_PAD_BOT;
    const logoY       = LOGO_PAD_TOP + LOGO_SIZE / 2;
    const subtitleY   = logoY + LOGO_SIZE / 2 + 12;
    const gridTop     = subtitleY + 20 + GRID_PAD_TOP;

    // Salva posições para updateStartButton
    this._startBtnCY = startBtnCY;
    this._rankBtnCY  = rankBtnCY;
    this._btnW       = btnW;

    window.setBg('splash_home.png');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.38);
    window.startBgMusic().catch(() => {});

    this.add.image(W / 2, logoY, 'logo').setDisplaySize(LOGO_SIZE, LOGO_SIZE);

    this.add.text(W / 2, subtitleY, 'Toque no seu personagem para entrar', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      color: '#AAAAAA',
    }).setOrigin(0.5);

    this.cardObjects = {};
    this._CW = CW;
    this._LX = LX;
    this._gridTop    = gridTop;
    this._gridBottom = gridBottom;
    this.drawPlayerGrid();

    // Botão INICIAR (posicionado logo acima do Ranking)
    this.startBtnG = this.add.graphics();
    this.startBtnHit = this.add.rectangle(W / 2, startBtnCY, btnW, START_H, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    this.startBtnTxt = this.add.text(W / 2, startBtnCY, 'INICIAR RODADA', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '22px',
      color: '#1A0A00',
    }).setOrigin(0.5);
    this.startBtnHit.on('pointerdown', () => {
      window.playSound('click');
      if (getSelectedCount() === 0) { this.showToast('Selecione ao menos 1 jogador!'); return; }
      this.scene.start('PlayerAnswerScene', { questionIndex: 0, playerIndex: 0, answers: [], usedQuestionIds: [] });
    });
    this.updateStartButton();

    // Botão RANKING
    const rankW = btnW;
    const rG = this.add.graphics();
    rG.fillStyle(0x333333, 1);
    rG.fillRoundedRect(W / 2 - rankW / 2, rankBtnCY - RANK_H / 2, rankW, RANK_H, 12);
    this.add.text(W / 2, rankBtnCY, 'VER RANKING', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '17px',
      color: '#FFE900',
    }).setOrigin(0.5);
    this.add.rectangle(W / 2, rankBtnCY, rankW, RANK_H, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { window.playSound('click'); this.scene.start('RankingScene'); });

    const gearBg = this.add.graphics().setDepth(20);
    const drawGear = (hover) => {
      gearBg.clear();
      gearBg.fillStyle(hover ? 0x1A1A1A : 0x000000, hover ? 0.85 : 0.55);
      gearBg.fillCircle(W - 40, 40, 24);
      gearBg.lineStyle(hover ? 2 : 1.5, 0xF5A623, hover ? 1 : 0.7);
      gearBg.strokeCircle(W - 40, 40, 24);
    };
    drawGear(false);
    this.add.text(W - 40, 40, 'config', { fontSize: '18px', fontFamily: 'Nunito, sans-serif', color: '#F5A623' })
      .setOrigin(0.5).setDepth(21);
    this.add.rectangle(W - 40, 40, 48, 48, 0x000000, 0)
      .setDepth(22).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { window.playSound('click'); this.showSettingsMenu(); })
      .on('pointerover', () => drawGear(true))
      .on('pointerout', () => drawGear(false));
  }

  showSettingsMenu() {
    const W = this.scale.width;
    const H = this.scale.height;
    if (this.settingsOpen) return;
    this.settingsOpen = true;
    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6)
      .setDepth(30).setInteractive();
    const panelW = Math.min(320, W - 60);
    const panelH = 210;
    const panelX = W / 2 - panelW / 2;
    const panelY = H / 2 - panelH / 2;
    const panel = this.add.graphics().setDepth(31);
    panel.fillStyle(0x1A1A1A, 1);
    panel.fillRoundedRect(panelX, panelY, panelW, panelH, 18);
    panel.lineStyle(2, 0xF5A623, 1);
    panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 18);
    const title = this.add.text(W / 2, panelY + 30, 'Configuracoes', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '21px',
      color: '#F5A623',
    }).setOrigin(0.5).setDepth(31);
    const sep = this.add.graphics().setDepth(31);
    sep.lineStyle(1, 0x333333, 1);
    sep.lineBetween(panelX + 20, panelY + 55, panelX + panelW - 20, panelY + 55);
    const musicRow = this.createToggleRow(W / 2, panelY + 92, 'Musica de fundo', window._musicEnabled,
      (val) => { window.setMusicEnabled(val); }, 31);
    const sfxRow = this.createToggleRow(W / 2, panelY + 148, 'Efeitos sonoros', window._sfxEnabled,
      (val) => { window._sfxEnabled = val; }, 31);
    const sep2 = this.add.graphics().setDepth(31);
    sep2.lineStyle(1, 0x333333, 1);
    sep2.lineBetween(panelX + 20, panelY + 172, panelX + panelW - 20, panelY + 172);
    const closeBtn = this.add.text(W / 2 + 60, panelY + panelH - 20, 'FECHAR', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '15px',
      color: '#666666',
    }).setOrigin(0.5).setDepth(32).setInteractive({ useHandCursor: true });
    const homeBtn = this.add.text(W / 2 - 60, panelY + panelH - 20, 'INICIO', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '15px',
      color: '#F5A623',
    }).setOrigin(0.5).setDepth(32).setInteractive({ useHandCursor: true });
    const closeAll = () => {
      window.playSound('click');
      [overlay, panel, title, sep, sep2, closeBtn, homeBtn].forEach(o => o.destroy());
      musicRow.forEach(o => o.destroy());
      sfxRow.forEach(o => o.destroy());
      this.settingsOpen = false;
    };
    homeBtn.on('pointerdown', () => { window.playSound('click'); this.settingsOpen = false; this.scene.start('HomeScene'); });
    closeBtn.on('pointerdown', closeAll);
    overlay.on('pointerdown', closeAll);
  }

  createToggleRow(cx, y, label, initialValue, onChange, depth) {
    const objs = [];
    const lbl = this.add.text(cx - 70, y, label, {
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
    hitArea.on('pointerdown', () => { enabled = !enabled; draw(); onChange(enabled); window.playSound('click'); });
    objs.push(hitArea);
    return objs;
  }

  drawPlayerGrid() {
    const W = this.scale.width;
    const CW = this._CW;
    const LX = this._LX;
    const cols = 3;
    const numRows = Math.ceil(PLAYERS.length / cols);
    const gridGap = 8;
    // Calcula cellH a partir do espaço disponível entre gridTop e gridBottom
    const availH = this._gridBottom - this._gridTop;
    const cellH = Math.floor(Math.min(
      130,
      Math.max(70, (availH - (numRows - 1) * gridGap) / numRows)
    ));
    const cellW = Math.min(Math.floor(cellH / 1.05), Math.floor((CW - 40) / cols));
    const totalGridW = cols * cellW;
    const gapX = Math.floor((CW - totalGridW) / (cols + 1));
    const startY = this._gridTop;

    PLAYERS.forEach((player, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = LX + gapX + col * (cellW + gapX) + cellW / 2;
      const cy = startY + row * (cellH + gridGap) + cellH / 2;
      const selected = isSelected(player.id);
      const cardG = this.add.graphics();
      this.drawCard(cardG, cx, cy, cellW, cellH, player, selected);
      const avatarRadius = Math.floor(cellW * 0.29);
      this.drawAvatarCircle(player, cx, cy - cellH * 0.17, avatarRadius, selected);
      const nameTxt = this.add.text(cx, cy + cellH * 0.24, player.name.split(' ')[0], {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: '14px',
        color: selected ? '#FFFFFF' : '#CCCCCC',
      }).setOrigin(0.5);
      const checkTxt = this.add.text(cx + cellW * 0.3, cy - cellH * 0.43, selected ? 'V' : '', {
        fontSize: '14px',
        color: '#39FF14',
      }).setOrigin(0.5);
      const hit = this.add.rectangle(cx, cy, cellW, cellH, 0x000000, 0).setInteractive({ useHandCursor: true });
      this.cardObjects[player.id] = { cardG, nameTxt, checkTxt, hit, cx, cy, cellW, cellH };
      hit.on('pointerdown', () => {
        window.playSound('click');
        if (player.banned) { this.showToast('Lucas esta de castigo e nao pode jogar!'); return; }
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
      if (selected) { g.lineStyle(3, player.color, 1); g.strokeCircle(x, y, radius + 3); }
      const img = this.add.image(x, y, player.avatar).setDisplaySize(radius * 2, radius * 2).setAlpha(alpha);
      const mask = this.make.graphics({ x: 0, y: 0, add: false });
      mask.fillStyle(0xffffff);
      mask.fillCircle(x, y, radius);
      img.setMask(mask.createGeometryMask());
    } else {
      g.fillStyle(player.color, alpha);
      g.fillCircle(x, y, radius);
      this.add.text(x, y, player.name.substring(0, 2).toUpperCase(), {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: String(Math.floor(radius * 0.9)) + 'px',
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
    checkTxt.setText(selected ? 'V' : '');
  }

  updateStartButton() {
    const W = this.scale.width;
    const btnW = this._btnW || Math.min(320, Math.min(W, 700) - 60);
    const btnCY = this._startBtnCY || H - 130;
    const count = getSelectedCount();
    const active = count > 0;
    this.startBtnG.clear();
    this.startBtnG.fillStyle(active ? 0xF5A623 : 0x555555, 1);
    this.startBtnG.fillRoundedRect(W / 2 - btnW / 2, btnCY - 32, btnW, 64, 16);
    this.startBtnTxt.setColor(active ? '#1A0A00' : '#888888');
    const plural = count > 1 ? 'es' : '';
    this.startBtnTxt.setText(active ? 'INICIAR (' + count + ' jogador' + plural + ')' : 'INICIAR RODADA');
  }

  showToast(msg) {
    const W = this.scale.width;
    const H = this.scale.height;
    const toast = this.add.text(W / 2, H - H * 0.27, msg, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      color: '#FFFFFF',
      backgroundColor: '#FF2D55',
      padding: { x: 16, y: 10 },
    }).setOrigin(0.5).setDepth(20).setAlpha(0);
    this.tweens.add({ targets: toast, alpha: 1, duration: 200 });
    this.time.delayedCall(1800, () => {
      this.tweens.add({ targets: toast, alpha: 0, duration: 300, onComplete: () => toast.destroy() });
    });
  }
}
