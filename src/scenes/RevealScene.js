import Phaser from 'phaser';
import { getActivePlayers } from '../config/players.js';
import { addScore, addCorrect, incrementShots, getPlayerData } from '../utils/storage.js';

export default class RevealScene extends Phaser.Scene {
  constructor() {
    super({ key: 'RevealScene' });
  }

  init(data) {
    this.questionIndex = data.questionIndex;
    this.allAnswers = data.answers || [];
    this.usedQuestionIds = data.usedQuestionIds || [];
    this.players = getActivePlayers();
    this.questions = this.registry.get('roundQuestions');
    this.currentQuestion = this.questions[this.questionIndex];

    // Filtra respostas da pergunta atual
    this.currentAnswers = this.allAnswers.filter(a => a.questionIndex === this.questionIndex);
  }

  create() {
    const W = 390, H = 844;

    window.setBg('bg_reveal.png');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);

    // Título
    this.add.text(W / 2, 45, '🎯 RESPOSTA CORRETA!', {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '32px',
      color: '#FFE900',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    // Pergunta
    this.add.text(W / 2, 90, this.currentQuestion.question, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      color: '#CCCCCC',
      wordWrap: { width: 350 },
      align: 'center',
    }).setOrigin(0.5);

    // Resposta correta
    const correctAnswer = this.currentQuestion.options[this.currentQuestion.correct];
    const answerBg = this.add.graphics();
    answerBg.fillStyle(0x39FF14, 0.2);
    answerBg.fillRoundedRect(20, 125, 350, 50, 12);
    answerBg.lineStyle(2, 0x39FF14, 1);
    answerBg.strokeRoundedRect(20, 125, 350, 50, 12);
    this.add.text(W / 2, 150, `✅ ${correctAnswer}`, {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '20px',
      color: '#39FF14',
    }).setOrigin(0.5);

    // Processar pontuação e mostrar cards
    this.processAndShowCards();
  }

  processAndShowCards() {
    const W = 390;
    const startY = 200;
    const cardH = 72;
    const cardGap = 10;

    // Processar pontuação
    this.currentAnswers.forEach(answer => {
      if (answer.isCorrect) {
        let bonus = 0;
        if (answer.timeUsed <= 5) bonus = 50;
        else if (answer.timeUsed <= 10) bonus = 25;
        addScore(answer.playerId, 100 + bonus);
        addCorrect(answer.playerId);
        answer.points = 100 + bonus;
      } else {
        incrementShots(answer.playerId);
        answer.points = 0;
      }
    });

    // Mostrar cards com stagger
    this.currentAnswers.forEach((answer, i) => {
      const y = startY + i * (cardH + cardGap);
      const delay = i * 200;

      this.time.delayedCall(delay, () => {
        this.showPlayerCard(answer, 20, y, 350, cardH);
      });
    });

    // Botão próxima pergunta (aparece após delay)
    const totalDelay = this.currentAnswers.length * 200 + 800;
    this.time.delayedCall(totalDelay, () => {
      this.showNextButton();
    });
  }

  showPlayerCard(answer, x, y, w, h) {
    const W = 390;
    const player = this.players.find(p => p.id === answer.playerId);
    if (!player) return;

    let bgColor, borderColor, statusText, statusColor;

    if (answer.isCorrect) {
      bgColor = 0x1B4332;
      borderColor = 0x39FF14;
      statusText = '✅ ACERTOU!';
      statusColor = '#39FF14';
    } else if (answer.isTimeout) {
      bgColor = 0x3D2000;
      borderColor = 0xFF9800;
      statusText = '⏱️ TEMPO ESGOTADO';
      statusColor = '#FF9800';
    } else {
      bgColor = 0x3D0000;
      borderColor = 0xFF2D55;
      statusText = '❌ ERROU!';
      statusColor = '#FF2D55';
    }

    // Card (começa fora da tela)
    const g = this.add.graphics();
    g.setAlpha(0);
    g.fillStyle(bgColor, 1);
    g.fillRoundedRect(x, y, w, h, 12);
    g.lineStyle(2, borderColor, 1);
    g.strokeRoundedRect(x, y, w, h, 12);

    const playerColor = '#' + player.color.toString(16).padStart(6, '0');
    const nameTxt = this.add.text(x + 20, y + h / 2 - 10, player.name, {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '18px',
      color: playerColor,
    }).setOrigin(0, 0.5).setAlpha(0);

    const statusTxt = this.add.text(x + 20, y + h / 2 + 12, statusText, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      color: statusColor,
    }).setOrigin(0, 0.5).setAlpha(0);

    // Pontuação ou penalidade (sem spoilar "beba" — revelado só no final)
    const rightTxt = answer.isCorrect
      ? `+${answer.points} pts`
      : answer.isTimeout ? '⏱️ 0 pts' : '❌ 0 pts';
    const rightColor = answer.isCorrect ? '#FFE900' : '#888888';
    const scoreTxt = this.add.text(x + w - 15, y + h / 2, rightTxt, {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '22px',
      color: rightColor,
    }).setOrigin(1, 0.5).setAlpha(0);

    // Animação de entrada
    this.tweens.add({
      targets: [g, nameTxt, statusTxt, scoreTxt],
      alpha: 1,
      duration: 400,
      ease: 'Power2',
    });

  }

  showNextButton() {
    const W = 390, H = 844;
    const isLastQuestion = this.questionIndex >= this.questions.length - 1;
    const btnLabel = isLastQuestion ? '🏁 VER RESULTADO FINAL' : '➡️ PRÓXIMA PERGUNTA';
    const btnColor = isLastQuestion ? 0xFF2D55 : 0xF5A623;

    const btnG = this.add.graphics();
    btnG.fillStyle(btnColor, 1);
    btnG.fillRoundedRect(W / 2 - 155, H - 90, 310, 64, 16);
    btnG.setAlpha(0);

    const btnTxt = this.add.text(W / 2, H - 58, btnLabel, {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '20px',
      color: '#1A0A00',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: [btnG, btnTxt], alpha: 1, duration: 500 });

    const hitArea = this.add.rectangle(W / 2, H - 58, 310, 64, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => {
      if (isLastQuestion) {
        this.scene.start('FinalResultScene', { answers: this.allAnswers });
      } else {
        this.scene.start('PlayerAnswerScene', {
          questionIndex: this.questionIndex + 1,
          playerIndex: 0,
          answers: this.allAnswers,
          usedQuestionIds: [...this.usedQuestionIds, this.currentQuestion.id],
        });
      }
    });
  }
}
