import Phaser from 'phaser';
import { getActivePlayers } from '../config/players.js';
import { getRanking, resetAllData } from '../utils/storage.js';

export default class RankingScene extends Phaser.Scene {
  constructor() {
    super({ key: 'RankingScene' });
  }

  create() {
    const W = 390, H = 844;
    const players = getActivePlayers();
    const ranking = getRanking(players);

    window.setBg(null);
    this.add.rectangle(W / 2, H / 2, W, H, 0x0D0D0D);
    const g = this.add.graphics();
    // Grade decorativa
    g.lineStyle(1, 0xF5A623, 0.05);
    for (let y = 0; y < H; y += 40) g.lineBetween(0, y, W, y);
    for (let x = 0; x < W; x += 40) g.lineBetween(x, 0, x, H);

    // Título
    this.add.text(W / 2, 55, '🏆 RANKING GERAL', {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '40px',
      color: '#F5A623',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.add.text(W / 2, 90, 'Histórico de todas as rodadas', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      color: '#666666',
    }).setOrigin(0.5);

    // Cards do ranking
    const medals = ['🥇', '🥈', '🥉'];
    const startY = 120;
    const cardH = 70;

    ranking.forEach((player, i) => {
      const y = startY + i * (cardH + 8);
      const isTop3 = i < 3;
      const borderColor = i === 0 ? 0xFFD700 : i === 1 ? 0xC0C0C0 : i === 2 ? 0xCD7F32 : 0x333333;

      const bg = this.add.graphics();
      bg.fillStyle(0x000000, 0.8);
      bg.fillRoundedRect(15, y, W - 30, cardH, 10);
      if (isTop3) {
        bg.lineStyle(2, borderColor, 1);
        bg.strokeRoundedRect(15, y, W - 30, cardH, 10);
      }

      // Posição
      const posTxt = isTop3 ? medals[i] : `${i + 1}º`;
      this.add.text(38, y + cardH / 2, posTxt, {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: isTop3 ? '24px' : '20px',
        color: '#FFFFFF',
      }).setOrigin(0.5);

      // Nome
      const playerColor = '#' + player.color.toString(16).padStart(6, '0');
      this.add.text(70, y + cardH / 2 - 10, player.name, {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: '18px',
        color: playerColor,
      }).setOrigin(0, 0.5);

      // Stats
      this.add.text(70, y + cardH / 2 + 13, `✅ ${player.totalCorrect || 0} certas   🍺 ${player.totalShots || 0} goles`, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        color: '#888888',
      }).setOrigin(0, 0.5);

      // Score
      this.add.text(W - 25, y + cardH / 2, `${player.totalScore || 0}`, {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '28px',
        color: '#FFE900',
      }).setOrigin(1, 0.5);

      this.add.text(W - 25, y + cardH / 2 + 16, 'pts', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        color: '#666666',
      }).setOrigin(1, 0.5);
    });

    // Botão Voltar
    const btnY = H - 60;
    const bg2 = this.add.graphics();
    bg2.fillStyle(0xF5A623, 1);
    bg2.fillRoundedRect(W / 2 - 130, btnY - 28, 260, 56, 14);

    this.add.text(W / 2, btnY, '← VOLTAR AO INÍCIO', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '18px',
      color: '#1A0A00',
    }).setOrigin(0.5);

    const hit = this.add.rectangle(W / 2, btnY, 260, 56, 0, 0)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => this.scene.start('HomeScene'));

    // Botão reset (pequeno, discreto)
    const resetTxt = this.add.text(W / 2, H - 20, 'Zerar histórico', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '12px',
      color: '#444444',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    resetTxt.on('pointerdown', () => {
      resetAllData(players);
      this.scene.restart();
    });
  }
}
