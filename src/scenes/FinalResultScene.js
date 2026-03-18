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
    const W = 390, H = 844;

    window.setBg('bg_final.png');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);
    window.playSound('reveal');

    // Calcular ranking da sessão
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

    // Título
    this.add.text(W / 2, 45, '🏁 FIM DE JOGO!', {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '44px',
      color: '#F5A623',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Pódio e resultado
    this.showPodium();
    this.showLoser();
    this.showButtons();
    this.spawnConfetti();
  }

  showPodium() {
    const W = 390;
    const podiumLabels = ['🥇', '🥈', '🥉'];
    const podiumMessages = ['Se safou!', 'Quase...', 'Por pouco!'];
    const top3 = this.ranking.slice(0, Math.min(3, this.ranking.length - 1));

    const startY = 110;
    const cardH = 66;

    top3.forEach((player, i) => {
      const y = startY + i * (cardH + 8);
      const delay = i * 300;

      this.time.delayedCall(delay, () => {
        const playerColor = player.color;
        const g = this.add.graphics();
        g.fillStyle(0x000000, 0.8);
        g.fillRoundedRect(20, y, 350, cardH, 12);
        g.lineStyle(3, playerColor, 1);
        g.strokeRoundedRect(20, y, 350, cardH, 12);
        g.setAlpha(0);
        g.setScale(0.8);

        const emoji = this.add.text(45, y + cardH / 2, podiumLabels[i], {
          fontSize: '28px',
        }).setOrigin(0.5).setAlpha(0);

        const nameTxt = this.add.text(75, y + cardH / 2 - 10, player.name, {
          fontFamily: 'Fredoka One, sans-serif',
          fontSize: '18px',
          color: '#' + playerColor.toString(16).padStart(6, '0'),
        }).setOrigin(0, 0.5).setAlpha(0);

        const msgTxt = this.add.text(75, y + cardH / 2 + 12, podiumMessages[i], {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '13px',
          color: '#AAAAAA',
        }).setOrigin(0, 0.5).setAlpha(0);

        const scoreTxt = this.add.text(355, y + cardH / 2, `${player.sessionScore} pts`, {
          fontFamily: 'Bebas Neue, sans-serif',
          fontSize: '24px',
          color: '#FFE900',
        }).setOrigin(1, 0.5).setAlpha(0);

        this.tweens.add({
          targets: [g, emoji, nameTxt, msgTxt, scoreTxt],
          alpha: 1,
          scaleX: 1, scaleY: 1,
          duration: 500,
          ease: 'Back.easeOut',
        });
      });
    });
  }

  showLoser() {
    const W = 390;
    const lastPlayers = this.getLastPlayers();
    const loserY = 340;
    const delay = this.ranking.length * 300 + 200;

    this.time.delayedCall(delay, () => {
      // Título dramático
      const titleTxt = this.add.text(W / 2, loserY, '😈 QUEM VAI BEBER?', {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '32px',
        color: '#FF2D55',
        stroke: '#000',
        strokeThickness: 3,
      }).setOrigin(0.5).setAlpha(0).setScale(0.5);

      this.tweens.add({
        targets: titleTxt,
        alpha: 1,
        scale: 1,
        duration: 600,
        ease: 'Back.easeOut',
      });

      if (lastPlayers.length > 1) {
        // Empate
        this.add.text(W / 2, loserY + 50, 'EMPATE! TODOS BEBEM! 🥃🥃', {
          fontFamily: 'Fredoka One, sans-serif',
          fontSize: '20px',
          color: '#FF9800',
          wordWrap: { width: 330 },
          align: 'center',
        }).setOrigin(0.5);
      }

      lastPlayers.forEach((loser, idx) => {
        const cardY = loserY + (lastPlayers.length > 1 ? 90 + idx * 90 : 50);
        this.createLoserCard(loser, cardY);
      });
    });
  }

  createLoserCard(loser, y) {
    const W = 390;
    const g = this.add.graphics();
    g.fillStyle(0x3D0000, 1);
    g.fillRoundedRect(20, y, 350, 80, 14);
    g.lineStyle(3, 0xFF2D55, 1);
    g.strokeRoundedRect(20, y, 350, 80, 14);
    g.setAlpha(0);

    const nameTxt = this.add.text(W / 2, y + 22, loser.name.toUpperCase(), {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '26px',
      color: '#FF2D55',
    }).setOrigin(0.5).setAlpha(0);

    const drinkTxt = this.add.text(W / 2, y + 52, loser.drinkLine, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      color: '#FFAAAA',
      wordWrap: { width: 320 },
      align: 'center',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: [g, nameTxt, drinkTxt],
      alpha: 1,
      duration: 600,
      ease: 'Power2',
    });

    // Borda piscando
    this.time.delayedCall(700, () => {
      this.tweens.add({
        targets: g,
        alpha: 0.3,
        duration: 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // Shake no texto do nome
    this.time.delayedCall(700, () => {
      this.tweens.add({
        targets: nameTxt,
        x: W / 2 + 5,
        duration: 80,
        yoyo: true,
        repeat: 5,
      });
    });
  }

  getLastPlayers() {
    if (this.ranking.length === 0) return [];
    const minScore = Math.min(...this.ranking.map(p => p.sessionScore));
    return this.ranking.filter(p => p.sessionScore === minScore);
  }

  showButtons() {
    const W = 390, H = 844;
    const delay = this.ranking.length * 300 + 1200;

    this.time.delayedCall(delay, () => {
      // Botão Nova Rodada
      const g1 = this.add.graphics();
      g1.fillStyle(0xF5A623, 1);
      g1.fillRoundedRect(20, H - 130, 165, 60, 14);

      this.add.text(102, H - 100, '🔄 NOVA\nRODADA', {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: '15px',
        color: '#1A0A00',
        align: 'center',
      }).setOrigin(0.5);

      const hit1 = this.add.rectangle(102, H - 100, 165, 60, 0, 0)
        .setInteractive({ useHandCursor: true });
      hit1.on('pointerdown', () => {
        this.scene.start('PlayerAnswerScene', {
          questionIndex: 0,
          playerIndex: 0,
          answers: [],
          usedQuestionIds: [],
        });
      });

      // Botão Ver Ranking
      const g2 = this.add.graphics();
      g2.fillStyle(0x333333, 1);
      g2.fillRoundedRect(205, H - 130, 165, 60, 14);

      this.add.text(287, H - 100, '🏆 VER\nRANKING', {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: '15px',
        color: '#FFE900',
        align: 'center',
      }).setOrigin(0.5);

      const hit2 = this.add.rectangle(287, H - 100, 165, 60, 0, 0)
        .setInteractive({ useHandCursor: true });
      hit2.on('pointerdown', () => this.scene.start('RankingScene'));
    });
  }

  spawnConfetti() {
    const W = 390, H = 844;
    const colors = [0xF5A623, 0xFF2D55, 0x39FF14, 0xFFE900, 0x4FC3F7, 0xDA70D6];

    for (let i = 0; i < 60; i++) {
      this.time.delayedCall(i * 50, () => {
        const x = Math.random() * W;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 8 + 4;
        const shape = Math.floor(Math.random() * 2);

        const g = this.add.graphics();
        g.fillStyle(color, 1);
        if (shape === 0) {
          g.fillRect(x, -20, size, size);
        } else {
          g.fillCircle(x, -20, size / 2);
        }
        g.setDepth(20);

        this.tweens.add({
          targets: g,
          y: H + 50,
          x: x + (Math.random() - 0.5) * 100,
          rotation: Math.random() * Math.PI * 4,
          duration: 2000 + Math.random() * 2000,
          ease: 'Linear',
          onComplete: () => g.destroy(),
        });
      });
    }
  }
}
