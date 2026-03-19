import Phaser from 'phaser';
import { getActivePlayers } from '../config/players.js';
import { getPlayerData } from '../utils/storage.js';

export default class FinalResultScene extends Phaser.Scene {
  constructor() {
    super({ key: 'FinalResultScene' });
  }

  init(data) {
    this.allAnswers = data.answers || [];
    this.players = getActivePlayers();
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;
    const CW = Math.min(W, 700);
    const LX = Math.floor((W - CW) / 2);

    window.setBg('bg_final.png');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);
    window.playSound('reveal');

    this.ranking = this.players.map(p => {
      const playerAnswers = this.allAnswers.filter(a => a.playerId === p.id);
      const sessionScore = playerAnswers.reduce((sum, a) => {
        if (a.isCorrect) {
          let bonus = 0;
          if (a.timeUsed <= 5) bonus = 50;
          else if (a.timeUsed <= 10) bonus = 25;
          return sum + 100 + bonus;
        }
        return sum;
      }, 0);
      const data = getPlayerData(p.id);
      return { ...p, sessionScore, totalScore: data.totalScore || 0 };
    }).sort((a, b) => b.sessionScore - a.sessionScore);

    this.add.text(W / 2, 45, 'FIM DE JOGO!', {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '44px',
      color: '#F5A623',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this._CW = CW;
    this._LX = LX;
    this.showPodium();
    this.showLoser();
    this.showButtons();
    this.spawnConfetti();
  }

  showPodium() {
    const W = this.scale.width;
    const CW = this._CW;
    const LX = this._LX;
    const podiumLabels = ['1', '2', '3'];
    const podiumMessages = ['Se safou!', 'Quase...', 'Por pouco!'];
    const top3 = this.ranking.slice(0, Math.min(3, this.ranking.length - 1));
    const startY = 110;
    const cardH = 66;
    const cardW = CW - 40;

    top3.forEach((player, i) => {
      const y = startY + i * (cardH + 8);
      this.time.delayedCall(i * 300, () => {
        const playerColor = player.color;
        const g = this.add.graphics();
        g.fillStyle(0x000000, 0.8);
        g.fillRoundedRect(LX + 20, y, cardW, cardH, 12);
        g.lineStyle(3, playerColor, 1);
        g.strokeRoundedRect(LX + 20, y, cardW, cardH, 12);
        g.setAlpha(0).setScale(0.8);

        const emoji = this.add.text(LX + 45, y + cardH / 2, podiumLabels[i], {
          fontFamily: 'Bebas Neue, sans-serif', fontSize: '28px', color: '#FFE900',
        }).setOrigin(0.5).setAlpha(0);

        const nameTxt = this.add.text(LX + 75, y + cardH / 2 - 10, player.name, {
          fontFamily: 'Fredoka One, sans-serif',
          fontSize: '18px',
          color: '#' + playerColor.toString(16).padStart(6, '0'),
        }).setOrigin(0, 0.5).setAlpha(0);

        const msgTxt = this.add.text(LX + 75, y + cardH / 2 + 12, podiumMessages[i], {
          fontFamily: 'Nunito, sans-serif', fontSize: '13px', color: '#AAAAAA',
        }).setOrigin(0, 0.5).setAlpha(0);

        const scoreTxt = this.add.text(LX + cardW - 15, y + cardH / 2, player.sessionScore + ' pts', {
          fontFamily: 'Bebas Neue, sans-serif', fontSize: '24px', color: '#FFE900',
        }).setOrigin(1, 0.5).setAlpha(0);

        this.tweens.add({ targets: [g, emoji, nameTxt, msgTxt, scoreTxt], alpha: 1, scaleX: 1, scaleY: 1, duration: 500, ease: 'Back.easeOut' });
      });
    });
  }

  showLoser() {
    const W = this.scale.width;
    const CW = this._CW;
    const LX = this._LX;
    const lastPlayers = this.getLastPlayers();
    const loserY = 340;
    const delay = this.ranking.length * 300 + 200;

    this.time.delayedCall(delay, () => {
      const titleTxt = this.add.text(W / 2, loserY, 'QUEM VAI BEBER?', {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '32px',
        color: '#FF2D55',
        stroke: '#000',
        strokeThickness: 3,
      }).setOrigin(0.5).setAlpha(0).setScale(0.5);
      this.tweens.add({ targets: titleTxt, alpha: 1, scale: 1, duration: 600, ease: 'Back.easeOut' });

      if (lastPlayers.length > 1) {
        this.add.text(W / 2, loserY + 50, 'EMPATE! TODOS BEBEM!', {
          fontFamily: 'Fredoka One, sans-serif',
          fontSize: '20px',
          color: '#FF9800',
          wordWrap: { width: CW - 60 },
          align: 'center',
        }).setOrigin(0.5);
      }

      lastPlayers.forEach((loser, idx) => {
        const cardY = loserY + (lastPlayers.length > 1 ? 90 + idx * 90 : 50);
        this.createLoserCard(loser, cardY, CW, LX);
      });
    });
  }

  createLoserCard(loser, y, CW, LX) {
    const W = this.scale.width;
    const cardW = CW - 40;
    const g = this.add.graphics();
    g.fillStyle(0x3D0000, 1);
    g.fillRoundedRect(LX + 20, y, cardW, 80, 14);
    g.lineStyle(3, 0xFF2D55, 1);
    g.strokeRoundedRect(LX + 20, y, cardW, 80, 14);
    g.setAlpha(0);

    const nameTxt = this.add.text(W / 2, y + 22, loser.name.toUpperCase(), {
      fontFamily: 'Bebas Neue, sans-serif', fontSize: '26px', color: '#FF2D55',
    }).setOrigin(0.5).setAlpha(0);

    const drinkTxt = this.add.text(W / 2, y + 52, loser.drinkLine, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      color: '#FFAAAA',
      wordWrap: { width: cardW - 40 },
      align: 'center',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: [g, nameTxt, drinkTxt], alpha: 1, duration: 600, ease: 'Power2' });

    this.time.delayedCall(700, () => {
      this.tweens.add({ targets: g, alpha: 0.3, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    this.time.delayedCall(700, () => {
      this.tweens.add({ targets: nameTxt, x: W / 2 + 5, duration: 80, yoyo: true, repeat: 5 });
    });
  }

  getLastPlayers() {
    if (this.ranking.length === 0) return [];
    const minScore = Math.min(...this.ranking.map(p => p.sessionScore));
    return this.ranking.filter(p => p.sessionScore === minScore);
  }

  showButtons() {
    const W = this.scale.width;
    const H = this.scale.height;
    const CW = this._CW;
    const delay = this.ranking.length * 300 + 1200;
    const btnH = 60;
    const btnW = Math.floor((CW - 60) / 2);
    const leftX = W / 2 - btnW - 10;
    const rightX = W / 2 + 10;
    const btnY = H - 100;

    this.time.delayedCall(delay, () => {
      const g1 = this.add.graphics();
      g1.fillStyle(0xF5A623, 1);
      g1.fillRoundedRect(leftX, btnY, btnW, btnH, 14);
      this.add.text(leftX + btnW / 2, btnY + btnH / 2, 'NOVA\nRODADA', {
        fontFamily: 'Fredoka One, sans-serif', fontSize: '15px', color: '#1A0A00', align: 'center',
      }).setOrigin(0.5);
      this.add.rectangle(leftX + btnW / 2, btnY + btnH / 2, btnW, btnH, 0, 0)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          this.scene.start('PlayerAnswerScene', { questionIndex: 0, playerIndex: 0, answers: [], usedQuestionIds: [] });
        });

      const g2 = this.add.graphics();
      g2.fillStyle(0x333333, 1);
      g2.fillRoundedRect(rightX, btnY, btnW, btnH, 14);
      this.add.text(rightX + btnW / 2, btnY + btnH / 2, 'VER\nRANKING', {
        fontFamily: 'Fredoka One, sans-serif', fontSize: '15px', color: '#FFE900', align: 'center',
      }).setOrigin(0.5);
      this.add.rectangle(rightX + btnW / 2, btnY + btnH / 2, btnW, btnH, 0, 0)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.scene.start('RankingScene'));
    });
  }

  spawnConfetti() {
    const W = this.scale.width;
    const H = this.scale.height;
    const colors = [0xF5A623, 0xFF2D55, 0x39FF14, 0xFFE900, 0x4FC3F7, 0xDA70D6];
    for (let i = 0; i < 80; i++) {
      this.time.delayedCall(i * 40, () => {
        const x = Math.random() * W;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 8 + 4;
        const g = this.add.graphics();
        g.fillStyle(color, 1);
        if (Math.random() > 0.5) g.fillRect(x, -20, size, size);
        else g.fillCircle(x, -20, size / 2);
        g.setDepth(20);
        this.tweens.add({
          targets: g,
          y: H + 50,
          x: x + (Math.random() - 0.5) * 120,
          rotation: Math.random() * Math.PI * 4,
          duration: 2000 + Math.random() * 2000,
          ease: 'Linear',
          onComplete: () => g.destroy(),
        });
      });
    }
  }
}
