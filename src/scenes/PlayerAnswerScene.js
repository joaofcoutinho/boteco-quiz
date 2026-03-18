import Phaser from 'phaser';
import { getActivePlayers } from '../config/players.js';
import { getShuffledRound } from '../config/questions.js';

const TIMER_DURATION = 15;

export default class PlayerAnswerScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PlayerAnswerScene' });
  }

  init(data) {
    this.questionIndex = data.questionIndex || 0;
    this.playerIndex = data.playerIndex || 0;
    this.answers = data.answers || [];
    this.usedQuestionIds = data.usedQuestionIds || [];

    this.players = getActivePlayers();

    // Sorteia perguntas apenas na primeira vez (1º jogador, 1ª pergunta)
    if (this.questionIndex === 0 && this.playerIndex === 0) {
      this.questions = getShuffledRound(this.usedQuestionIds, this.players.length);
      this.registry.set('roundQuestions', this.questions);
    } else {
      this.questions = this.registry.get('roundQuestions');
    }

    this.currentPlayer = this.players[this.playerIndex];
    this.currentQuestion = this.questions[this.questionIndex];
    // Mostra tela de "pronto" apenas no início da vez de cada jogador
    this.phase = this.questionIndex === 0 ? 'ready' : 'question_start';
    this.timerValue = TIMER_DURATION;
    this.timerEvent = null;
    this.selectedAnswer = null;
    this.timeUsed = 0;
  }

  create() {
    const W = 390, H = 844;

    window.setBg('bg_quiz.png');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);

    if (this.phase === 'ready') {
      // Indicador de qual jogador está jogando (pontos)
      this.players.forEach((p, i) => {
        const dotX = W / 2 - (this.players.length - 1) * 15 + i * 30;
        const g = this.add.graphics();
        g.fillStyle(i === this.playerIndex ? p.color : 0x333333, 1);
        g.fillCircle(dotX, 35, 7);
      });
      this.showReadyScreen();
    } else {
      this.startQuestion();
    }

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

    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.7).setDepth(50).setInteractive();

    const panelW = 280, panelH = 220;
    const panelX = W / 2 - panelW / 2;
    const panelY = H / 2 - panelH / 2;
    const panel = this.add.graphics().setDepth(51);
    panel.fillStyle(0x1A1A1A, 1);
    panel.fillRoundedRect(panelX, panelY, panelW, panelH, 16);
    panel.lineStyle(2, 0xF5A623, 1);
    panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 16);

    const title = this.add.text(W / 2, panelY + 28, '⚙️  Configurações', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '20px',
      color: '#F5A623',
    }).setOrigin(0.5).setDepth(51);

    const sep = this.add.graphics().setDepth(51);
    sep.lineStyle(1, 0x333333, 1);
    sep.lineBetween(panelX + 20, panelY + 50, panelX + panelW - 20, panelY + 50);

    // Toggle música
    const musicEnabled = { v: window._musicEnabled };
    const musicTrack = this.add.graphics().setDepth(51);
    const musicKnob = this.add.graphics().setDepth(52);
    const drawMusic = () => {
      musicTrack.clear();
      musicTrack.fillStyle(musicEnabled.v ? 0xF5A623 : 0x444444, 1);
      musicTrack.fillRoundedRect(W / 2 + 60, panelY + 72, 44, 26, 13);
      musicKnob.clear();
      musicKnob.fillStyle(0xFFFFFF, 1);
      musicKnob.fillCircle(musicEnabled.v ? W / 2 + 91 : W / 2 + 73, panelY + 85, 10);
    };
    drawMusic();
    this.add.text(W / 2 - 70, panelY + 85, '🎵  Música', {
      fontFamily: 'Nunito, sans-serif', fontSize: '15px', color: '#CCCCCC',
    }).setOrigin(0, 0.5).setDepth(51);
    this.add.rectangle(W / 2 + 82, panelY + 85, 44, 26, 0, 0).setDepth(53)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        musicEnabled.v = !musicEnabled.v;
        window.setMusicEnabled(musicEnabled.v);
        drawMusic();
        window.playSound('click');
      });

    // Toggle efeitos
    const sfxEnabled = { v: window._sfxEnabled };
    const sfxTrack = this.add.graphics().setDepth(51);
    const sfxKnob = this.add.graphics().setDepth(52);
    const drawSfx = () => {
      sfxTrack.clear();
      sfxTrack.fillStyle(sfxEnabled.v ? 0xF5A623 : 0x444444, 1);
      sfxTrack.fillRoundedRect(W / 2 + 60, panelY + 117, 44, 26, 13);
      sfxKnob.clear();
      sfxKnob.fillStyle(0xFFFFFF, 1);
      sfxKnob.fillCircle(sfxEnabled.v ? W / 2 + 91 : W / 2 + 73, panelY + 130, 10);
    };
    drawSfx();
    this.add.text(W / 2 - 70, panelY + 130, '🔊  Efeitos', {
      fontFamily: 'Nunito, sans-serif', fontSize: '15px', color: '#CCCCCC',
    }).setOrigin(0, 0.5).setDepth(51);
    this.add.rectangle(W / 2 + 82, panelY + 130, 44, 26, 0, 0).setDepth(53)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        sfxEnabled.v = !sfxEnabled.v;
        window._sfxEnabled = sfxEnabled.v;
        drawSfx();
        window.playSound('click');
      });

    const sep2 = this.add.graphics().setDepth(51);
    sep2.lineStyle(1, 0x333333, 1);
    sep2.lineBetween(panelX + 20, panelY + 162, panelX + panelW - 20, panelY + 162);

    const homeBtn = this.add.text(W / 2 - 60, panelY + panelH - 22, '🏠 INÍCIO', {
      fontFamily: 'Fredoka One, sans-serif', fontSize: '15px', color: '#F5A623',
    }).setOrigin(0.5).setDepth(52).setInteractive({ useHandCursor: true });

    const closeBtn = this.add.text(W / 2 + 60, panelY + panelH - 22, 'FECHAR', {
      fontFamily: 'Fredoka One, sans-serif', fontSize: '15px', color: '#666666',
    }).setOrigin(0.5).setDepth(52).setInteractive({ useHandCursor: true });

    const all = [overlay, panel, title, sep, sep2, musicTrack, musicKnob, sfxTrack, sfxKnob, homeBtn, closeBtn];

    const closeAll = () => {
      window.playSound('click');
      all.forEach(o => o.destroy());
      this.children.list
        .filter(o => o.depth >= 51 && o.depth <= 53)
        .forEach(o => o.destroy());
      this.settingsOpen = false;
    };

    homeBtn.on('pointerdown', () => {
      window.playSound('click');
      this.settingsOpen = false;
      this.scene.start('HomeScene');
    });
    closeBtn.on('pointerdown', closeAll);
    overlay.on('pointerdown', closeAll);
  }

  showReadyScreen() {
    const W = 390, H = 844;
    const player = this.currentPlayer;

    this.drawAvatarLarge(player, W / 2, H / 2 - 110, 70);

    const nameTxt = this.add.text(W / 2, H / 2, `Vez de ${player.name}! 👀`, {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '30px',
      color: '#FFFFFF',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0);

    const instrTxt = this.add.text(W / 2, H / 2 + 48, `${this.questions.length} perguntas • só você olhando!`, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      color: '#AAAAAA',
      wordWrap: { width: 300 },
      align: 'center',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: [nameTxt, instrTxt], alpha: 1, duration: 500, delay: 200 });

    // Botão ESTOU PRONTO
    const btnY = H - 120;
    const btnG = this.add.graphics();
    btnG.fillStyle(0xF5A623, 1);
    btnG.fillRoundedRect(W / 2 - 155, btnY - 32, 310, 64, 16);

    this.add.text(W / 2, btnY, '✅  ESTOU PRONTO', {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '24px',
      color: '#1A0A00',
    }).setOrigin(0.5);

    const btnHit = this.add.rectangle(W / 2, btnY, 310, 64, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    btnHit.on('pointerdown', () => { window.playSound('click'); this.startQuestion(); });
    btnHit.on('pointerover', () => btnG.setAlpha(0.8));
    btnHit.on('pointerout', () => btnG.setAlpha(1));

    this.tweens.add({
      targets: this.avatarObj,
      y: '-=10',
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  drawAvatarLarge(player, x, y, radius) {
    if (this.textures.exists(player.avatar) && this.textures.get(player.avatar).key !== '__MISSING') {
      const img = this.add.image(x, y, player.avatar);
      img.setDisplaySize(radius * 2, radius * 2);
      this.readyMask = this.make.graphics({ x: 0, y: 0, add: false });
      this.readyMask.fillStyle(0xffffff);
      this.readyMask.fillCircle(x, y, radius);
      img.setMask(this.readyMask.createGeometryMask());
      this.avatarObj = img;
    } else {
      const g = this.add.graphics();
      g.fillStyle(player.color, 1);
      g.fillCircle(x, y, radius);
      const initials = player.name.split(' ').map(n => n[0]).join('').substring(0, 2);
      const txt = this.add.text(x, y, initials, {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: `${radius * 0.8}px`,
        color: '#000000',
      }).setOrigin(0.5);
      this.avatarObj = txt;
      this.readyMask = null;
    }
  }

  startQuestion() {
    const W = 390, H = 844;

    if (this.readyMask) {
      this.readyMask.destroy();
      this.readyMask = null;
    }

    this.children.removeAll(true);

    window.setBg('bg_quiz.png');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);

    this.phase = 'question';
    const q = this.currentQuestion;

    // Indicador de progresso das perguntas deste jogador
    this.add.text(W / 2, 30, `${this.currentPlayer.name} — ${this.questionIndex + 1} / ${this.questions.length}`, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      color: '#888888',
    }).setOrigin(0.5);

    // Barra de timer
    this.timerBg = this.add.rectangle(W / 2, 45, W, 8, 0x333333).setOrigin(0.5, 0);
    this.timerBar = this.add.rectangle(0, 45, W, 8, 0x39FF14).setOrigin(0, 0);
    this.timerText = this.add.text(W - 15, 58, '15', {
      fontFamily: 'Bebas Neue, sans-serif',
      fontSize: '22px',
      color: '#39FF14',
    }).setOrigin(1, 0);

    // Avatar
    const player = this.currentPlayer;
    const avatarR = 40;
    const avatarY = 115;

    const ring = this.add.graphics();
    ring.lineStyle(4, player.color, 1);
    ring.strokeCircle(W / 2, avatarY, avatarR + 4);

    if (this.textures.exists(player.avatar) && this.textures.get(player.avatar).key !== '__MISSING') {
      const avImg = this.add.image(W / 2, avatarY, player.avatar).setDisplaySize(avatarR * 2, avatarR * 2);
      const avMask = this.make.graphics({ x: 0, y: 0, add: false });
      avMask.fillStyle(0xffffff);
      avMask.fillCircle(W / 2, avatarY, avatarR);
      avImg.setMask(avMask.createGeometryMask());
    } else {
      const avG = this.add.graphics();
      avG.fillStyle(player.color, 1);
      avG.fillCircle(W / 2, avatarY, avatarR);
      this.add.text(W / 2, avatarY, player.name.substring(0, 2).toUpperCase(), {
        fontFamily: 'Fredoka One, sans-serif',
        fontSize: '26px',
        color: '#000000',
      }).setOrigin(0.5);
    }

    // Pergunta
    const questionTxt = this.add.text(W / 2, 200, q.question, {
      fontFamily: 'Fredoka One, sans-serif',
      fontSize: '21px',
      color: '#FFFFFF',
      wordWrap: { width: 350 },
      align: 'center',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: questionTxt, alpha: 1, duration: 400, y: 210 });

    // Opções A B C D
    const labels = ['A', 'B', 'C', 'D'];
    const optColors = [0x2196F3, 0x9C27B0, 0xFF9800, 0x4CAF50];
    const optStartY = 330;
    const optH = 76;
    const optGap = 10;

    this.optionButtons = [];
    q.options.forEach((opt, i) => {
      const y = optStartY + i * (optH + optGap);
      const g = this.add.graphics();
      g.fillStyle(optColors[i], 0.9);
      g.fillRoundedRect(20, y, 350, optH, 14);
      g.setAlpha(0);

      const labelTxt = this.add.text(52, y + optH / 2, labels[i], {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '26px',
        color: '#FFFFFF',
      }).setOrigin(0.5).setAlpha(0);

      const optTxt = this.add.text(80, y + optH / 2, opt, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '15px',
        color: '#FFFFFF',
        wordWrap: { width: 270 },
      }).setOrigin(0, 0.5).setAlpha(0);

      const hit = this.add.rectangle(195, y + optH / 2, 350, optH, 0x000000, 0)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => this.selectAnswer(i));
      hit.on('pointerover', () => g.setAlpha(1));
      hit.on('pointerout', () => { if (this.selectedAnswer === null) g.setAlpha(0.9); });

      this.tweens.add({
        targets: [g, labelTxt, optTxt],
        alpha: 0.9,
        duration: 300,
        delay: 400 + i * 80,
      });

      this.optionButtons.push({ g, labelTxt, optTxt, hit });
    });

    this.timeUsed = 0;
    this.timerValue = TIMER_DURATION;
    this.startTimer();
  }

  startTimer() {
    const W = 390;
    this.shakeTimer = false;
    this.timerEvent = this.time.addEvent({
      delay: 100,
      callback: () => {
        this.timeUsed += 0.1;
        this.timerValue = Math.max(0, TIMER_DURATION - this.timeUsed);
        const pct = this.timerValue / TIMER_DURATION;

        this.timerBar.width = W * pct;
        this.timerText.setText(Math.ceil(this.timerValue).toString());

        if (this.timerValue <= 4) {
          this.timerBar.setFillStyle(0xFF2D55);
          this.timerText.setColor('#FF2D55');
          if (!this.shakeTimer) {
            this.shakeTimer = true;
            this.tweens.add({
              targets: this.timerText,
              scaleX: 1.3, scaleY: 1.3,
              duration: 200,
              yoyo: true,
              repeat: -1,
            });
          }
          // Tick a cada segundo nos últimos 4s
          const secondsLeft = Math.ceil(this.timerValue);
          if (secondsLeft !== this._lastTickSecond && secondsLeft > 0) {
            this._lastTickSecond = secondsLeft;
            window.playSound('tick');
          }
        } else if (this.timerValue <= 8) {
          this.timerBar.setFillStyle(0xFFE900);
          this.timerText.setColor('#FFE900');
        }

        if (this.timerValue <= 0) {
          this.timerEvent.remove();
          this.selectAnswer(-1);
        }
      },
      repeat: TIMER_DURATION * 10,
    });
  }

  selectAnswer(optionIndex) {
    if (this.phase !== 'question') return;
    this.phase = 'answered';

    if (this.timerEvent) this.timerEvent.remove();

    this.selectedAnswer = optionIndex;
    const isCorrect = optionIndex === this.currentQuestion.correct;
    window.playSound(optionIndex === -1 ? 'wrong' : isCorrect ? 'correct' : 'wrong');

    this.answers.push({
      playerId: this.currentPlayer.id,
      playerName: this.currentPlayer.name,
      questionId: this.currentQuestion.id,
      questionIndex: this.questionIndex,
      answer: optionIndex,
      timeUsed: Math.min(this.timeUsed, TIMER_DURATION),
      isTimeout: optionIndex === -1,
      isCorrect: optionIndex === this.currentQuestion.correct,
    });

    this.showAnswerSaved();
  }

  showAnswerSaved() {
    const W = 390, H = 844;
    const isLastQuestion = this.questionIndex >= this.questions.length - 1;
    const nextPlayerIndex = this.playerIndex + 1;
    const hasNextPlayer = nextPlayerIndex < this.players.length;

    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0).setDepth(10);
    this.tweens.add({ targets: overlay, alpha: 0.88, duration: 300 });

    if (!isLastQuestion) {
      // Mensagem rápida entre perguntas do mesmo jogador
      const icon = this.add.text(W / 2, H / 2 - 40, '✅', { fontSize: '64px' })
        .setOrigin(0.5).setDepth(11).setAlpha(0).setScale(0.5);
      const txt = this.add.text(W / 2, H / 2 + 40, 'GUARDADA!', {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '42px',
        color: '#F5A623',
      }).setOrigin(0.5).setDepth(11).setAlpha(0);

      this.tweens.add({ targets: icon, alpha: 1, scale: 1, duration: 300, ease: 'Back.easeOut' });
      this.tweens.add({ targets: txt, alpha: 1, duration: 300, delay: 150 });

      // Avança para próxima pergunta do mesmo jogador em 1.2s
      this.time.delayedCall(1200, () => this.nextStep());

    } else if (hasNextPlayer) {
      // Vez do próximo jogador
      const nextPlayer = this.players[nextPlayerIndex];
      const icon = this.add.text(W / 2, H / 2 - 90, '🤫', { fontSize: '72px' })
        .setOrigin(0.5).setDepth(11).setAlpha(0).setScale(0.5);
      const txt = this.add.text(W / 2, H / 2 + 10, 'PERFEITO!', {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '44px',
        color: '#F5A623',
      }).setOrigin(0.5).setDepth(11).setAlpha(0);
      const sub = this.add.text(W / 2, H / 2 + 70, `Agora é a vez de ${nextPlayer.name}!\nPasse o celular 📱`, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '17px',
        color: '#CCCCCC',
        align: 'center',
      }).setOrigin(0.5).setDepth(11).setAlpha(0);

      this.tweens.add({ targets: icon, alpha: 1, scale: 1, duration: 400, ease: 'Back.easeOut' });
      this.tweens.add({ targets: [txt, sub], alpha: 1, duration: 400, delay: 200 });

      // Avança para próximo jogador em 3s
      this.time.delayedCall(3000, () => this.nextStep());

    } else {
      // Último jogador terminou — vai para o final
      const icon = this.add.text(W / 2, H / 2 - 90, '🏁', { fontSize: '72px' })
        .setOrigin(0.5).setDepth(11).setAlpha(0).setScale(0.5);
      const txt = this.add.text(W / 2, H / 2 + 10, 'FIM!', {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '56px',
        color: '#F5A623',
      }).setOrigin(0.5).setDepth(11).setAlpha(0);
      const sub = this.add.text(W / 2, H / 2 + 75, 'Calculando resultado...', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '17px',
        color: '#AAAAAA',
      }).setOrigin(0.5).setDepth(11).setAlpha(0);

      this.tweens.add({ targets: icon, alpha: 1, scale: 1, duration: 400, ease: 'Back.easeOut' });
      this.tweens.add({ targets: [txt, sub], alpha: 1, duration: 400, delay: 200 });

      this.time.delayedCall(2500, () => this.nextStep());
    }
  }

  nextStep() {
    const isLastQuestion = this.questionIndex >= this.questions.length - 1;
    const nextPlayerIndex = this.playerIndex + 1;

    if (!isLastQuestion) {
      // Próxima pergunta, mesmo jogador
      this.scene.restart({
        questionIndex: this.questionIndex + 1,
        playerIndex: this.playerIndex,
        answers: this.answers,
        usedQuestionIds: this.usedQuestionIds,
      });
    } else if (nextPlayerIndex < this.players.length) {
      // Próximo jogador, começa do início
      this.scene.restart({
        questionIndex: 0,
        playerIndex: nextPlayerIndex,
        answers: this.answers,
        usedQuestionIds: this.usedQuestionIds,
      });
    } else {
      // Todos terminaram → resultado final
      this.scene.start('FinalResultScene', { answers: this.answers });
    }
  }
}
