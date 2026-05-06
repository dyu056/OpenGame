import Phaser from 'phaser';
import gameConfig from '../gameConfig.json';
import {
  BaseBattleScene,
  type CardConfig,
  type EnemyBattleConfig,
  type QuizQuestion,
} from './BaseBattleScene';
import { Card } from '../ui/Card';
import { QuizModal } from '../ui/QuizModal';
import { StatusBar } from '../ui/StatusBar';
import { GameDataManager } from '../systems/GameDataManager';
import { shake } from '../ui/TweenPresets';

export class HanziBattleScene extends BaseBattleScene {
  private playerHPBar?: StatusBar;
  private enemyHPBar?: StatusBar;
  private comboText?: Phaser.GameObjects.Text;
  private shieldText?: Phaser.GameObjects.Text;
  private turnText?: Phaser.GameObjects.Text;
  private promptText?: Phaser.GameObjects.Text;
  private heroContainer?: Phaser.GameObjects.Container;
  private enemyContainer?: Phaser.GameObjects.Container;
  private quizModal?: QuizModal;
  private cardUIs: Card[] = [];
  private selectedHeroName: string = '小读者';
  private selectedGlyph: string = '字';
  private battleEnded: boolean = false;

  constructor() {
    super({ key: 'HanziBattleScene' });
  }

  protected override initializeBattle(): void {
    const selected = this.registry.get('selectedCharacter') ?? {};
    const hpBonus = Number(selected.metadata?.hpBonus ?? 0);

    this.playerHPBar = undefined;
    this.enemyHPBar = undefined;
    this.comboText = undefined;
    this.shieldText = undefined;
    this.turnText = undefined;
    this.promptText = undefined;
    this.heroContainer = undefined;
    this.enemyContainer = undefined;
    this.quizModal = undefined;
    this.cardUIs = [];
    this.battleEnded = false;
    this.selectedHeroName = selected.name ?? '小读者';
    this.selectedGlyph = selected.metadata?.glyph ?? '字';

    const battleConfig = (gameConfig.battleConfig ?? {}) as any;
    this.playerMaxHP = Number(battleConfig.playerMaxHP?.value ?? 110) + hpBonus;
    this.playerHP = this.playerMaxHP;
    this.enemyMaxHP = Number(battleConfig.enemyMaxHP?.value ?? 120);
    this.enemyHP = this.enemyMaxHP;
    this.handSize = Number(battleConfig.handSize?.value ?? 3);

    this.quizModal = new QuizModal(this, {
      width: 760,
      height: 540,
      showExplanation: true,
      questionStyle: {
        fontSize: '26px',
        fontFamily: 'Arial',
        color: '#fff7d6',
        lineSpacing: 8,
      },
      answerStyle: {
        fontSize: '20px',
        fontFamily: 'Arial',
      },
    });
    this.quizModal.on('answered', (correct: boolean, index: number) => {
      this.handleModalAnswer(correct, index);
    });

    this.events.once('shutdown', () => {
      this.quizModal?.destroy();
      this.cardUIs = [];
    });
  }

  protected override getCardDeck(): CardConfig[] {
    return [
      {
        id: 'read_spark',
        name: '认字星火',
        type: 'attack',
        value: 18,
        quizSubject: 'reading',
        description: '读准字音，打散迷雾',
      },
      {
        id: 'word_bridge',
        name: '组词桥',
        type: 'heavy_attack',
        value: 24,
        quizSubject: 'word',
        description: '找对词语，伤害更高',
      },
      {
        id: 'radical_guard',
        name: '部首盾',
        type: 'defend',
        value: 18,
        quizSubject: 'radical',
        description: '认清部件，获得护盾',
      },
      {
        id: 'pinyin_spring',
        name: '拼音泉',
        type: 'heal',
        value: 16,
        quizSubject: 'pinyin',
        description: '读音清亮，恢复学力',
      },
      {
        id: 'meaning_lamp',
        name: '字义灯',
        type: 'special',
        value: 22,
        quizSubject: 'meaning',
        description: '理解字义，攻击并恢复',
      },
      {
        id: 'stroke_focus',
        name: '笔画风',
        type: 'attack',
        value: 16,
        quizSubject: 'shape',
        description: '看清字形，稳稳出击',
      },
    ];
  }

  protected override getQuestionBank(): QuizQuestion[] {
    return [
      {
        question: '“日”的读音是哪个？',
        options: ['ri', 'mu', 'yue', 'shan'],
        correctIndex: 0,
        explanation: '“日”读 ri，常表示太阳或一天。',
        difficulty: 1,
        subject: 'reading',
      },
      {
        question: '“山”的读音是哪个？',
        options: ['shui', 'shan', 'huo', 'kou'],
        correctIndex: 1,
        explanation: '“山”读 shan，表示高高的山。',
        difficulty: 1,
        subject: 'reading',
      },
      {
        question: '“木”的读音是哪个？',
        options: ['mu', 'ri', 'tian', 'ren'],
        correctIndex: 0,
        explanation: '“木”读 mu，表示树木、木头。',
        difficulty: 1,
        subject: 'reading',
      },
      {
        question: '哪个词语里可以用到“水”？',
        options: ['火车', '木马', '水果', '山羊'],
        correctIndex: 2,
        explanation: '“水果”里有“水”，也和水分多的果实有关。',
        difficulty: 1,
        subject: 'word',
      },
      {
        question: '哪个词语里可以用到“火”？',
        options: ['月亮', '火山', '木头', '人口'],
        correctIndex: 1,
        explanation: '“火山”是一个常见词，“火”在词语开头。',
        difficulty: 1,
        subject: 'word',
      },
      {
        question: '“日”和“月”合在一起，常组成哪个字？',
        options: ['明', '林', '休', '田'],
        correctIndex: 0,
        explanation: '日 + 月 = 明，“明”有明亮的意思。',
        difficulty: 2,
        subject: 'word',
      },
      {
        question: '“林”由哪两个相同的字组成？',
        options: ['两个日', '两个木', '两个口', '两个山'],
        correctIndex: 1,
        explanation: '木 + 木 = 林，很多树木在一起就是树林。',
        difficulty: 2,
        subject: 'radical',
      },
      {
        question: '“休”里面有哪个偏旁或部件？',
        options: ['亻', '氵', '火', '口'],
        correctIndex: 0,
        explanation: '“休”左边是单人旁“亻”，右边是“木”。',
        difficulty: 2,
        subject: 'radical',
      },
      {
        question: '“河”常见的偏旁是哪个？',
        options: ['木', '日', '氵', '口'],
        correctIndex: 2,
        explanation: '“河”左边是三点水“氵”，常和水有关。',
        difficulty: 2,
        subject: 'radical',
      },
      {
        question: '“水”的拼音是哪个？',
        options: ['shui', 'shan', 'mu', 'huo'],
        correctIndex: 0,
        explanation: '“水”的拼音是 shui。',
        difficulty: 1,
        subject: 'pinyin',
      },
      {
        question: '“火”的拼音是哪个？',
        options: ['kou', 'huo', 'ri', 'tian'],
        correctIndex: 1,
        explanation: '“火”的拼音是 huo。',
        difficulty: 1,
        subject: 'pinyin',
      },
      {
        question: '“口”的拼音是哪个？',
        options: ['mu', 'yue', 'kou', 'lin'],
        correctIndex: 2,
        explanation: '“口”的拼音是 kou，表示嘴或开口。',
        difficulty: 1,
        subject: 'pinyin',
      },
      {
        question: '“明”最接近哪个意思？',
        options: ['寒冷', '奔跑', '明亮', '安静'],
        correctIndex: 2,
        explanation: '“明”常表示明亮、清楚。',
        difficulty: 2,
        subject: 'meaning',
      },
      {
        question: '“休”最接近哪个意思？',
        options: ['飞行', '休息', '吃饭', '下雨'],
        correctIndex: 1,
        explanation: '“休”常见意思是休息。',
        difficulty: 2,
        subject: 'meaning',
      },
      {
        question: '“林”最接近哪个意思？',
        options: ['树林', '星星', '河流', '火光'],
        correctIndex: 0,
        explanation: '“林”表示成片的树木。',
        difficulty: 2,
        subject: 'meaning',
      },
      {
        question: '哪个字外形像一座高高的山？',
        options: ['口', '日', '山', '木'],
        correctIndex: 2,
        explanation: '“山”的字形像几座山峰连在一起。',
        difficulty: 1,
        subject: 'shape',
      },
      {
        question: '哪个字外形像一个方方的入口？',
        options: ['口', '水', '火', '月'],
        correctIndex: 0,
        explanation: '“口”像一个方形开口，也可以表示嘴。',
        difficulty: 1,
        subject: 'shape',
      },
      {
        question: '哪个字中间有一横，像田地被分开？',
        options: ['木', '山', '人', '田'],
        correctIndex: 3,
        explanation: '“田”的字形像被分成几块的田地。',
        difficulty: 2,
        subject: 'shape',
      },
    ];
  }

  protected override getEnemyConfig(): EnemyBattleConfig | undefined {
    return {
      name: '迷雾字怪',
      maxHP: this.enemyMaxHP,
      textureKey: '',
      damageRange: [9, 16],
      actions: ['blur', 'confuse', 'scratch'],
    };
  }

  protected override getGameplayHints(): string[] {
    return [];
  }

  protected override createBackground(): void {
    const cam = this.cameras.main;
    this.add.rectangle(
      cam.width / 2,
      cam.height / 2,
      cam.width,
      cam.height,
      0xead8b1,
    );
    this.add.rectangle(
      cam.width / 2,
      345,
      cam.width - 80,
      440,
      0xfff8e7,
      0.72,
    ).setStrokeStyle(3, 0x8f6436, 0.5);

    for (let i = 0; i < 18; i++) {
      const x = 68 + i * 62;
      this.add.rectangle(x, 166, 34, 4, 0x9f6b38, 0.25);
      this.add.rectangle(x, 520, 34, 4, 0x9f6b38, 0.25);
    }

    const chars = ['日', '月', '山', '水', '火', '木', '田', '口'];
    chars.forEach((char, i) => {
      this.add
        .text(92 + i * 132, 102, char, {
          fontSize: '30px',
          fontFamily: 'Arial',
          color: '#6c4b2b',
          fontStyle: 'bold',
        })
        .setAlpha(0.35)
        .setOrigin(0.5);
    });
  }

  protected override createCombatants(): void {
    const heroColor = Number(
      (this.registry.get('selectedCharacter') ?? {}).metadata?.color ??
        0x4f9d69,
    );

    this.heroContainer = this.add.container(224, 334);
    const heroBack = this.add.rectangle(0, 20, 190, 220, 0xfff4d8, 0.92);
    heroBack.setStrokeStyle(3, heroColor, 0.9);
    this.heroContainer.add(heroBack);
    this.heroContainer.add(
      this.add.rectangle(0, -58, 98, 98, heroColor, 0.95).setStrokeStyle(3, 0x3a2a19, 0.45),
    );
    this.heroContainer.add(
      this.add
        .text(0, -58, this.selectedGlyph, {
          fontSize: '72px',
          fontFamily: 'Arial',
          color: '#fffaf0',
          fontStyle: 'bold',
        })
        .setOrigin(0.5),
    );
    this.heroContainer.add(
      this.add
        .text(0, 52, this.selectedHeroName, {
          fontSize: '22px',
          fontFamily: 'Arial',
          color: '#2d2118',
          fontStyle: 'bold',
        })
        .setOrigin(0.5),
    );
    this.heroContainer.add(
      this.add
        .text(0, 88, '识字力觉醒', {
          fontSize: '16px',
          fontFamily: 'Arial',
          color: '#6f553b',
        })
        .setOrigin(0.5),
    );

    this.enemyContainer = this.add.container(910, 324);
    const enemyBack = this.add.rectangle(0, 22, 210, 240, 0x303048, 0.92);
    enemyBack.setStrokeStyle(3, 0x6e6ea8, 0.75);
    this.enemyContainer.add(enemyBack);
    this.enemyContainer.add(
      this.add
        .text(0, -48, '雾', {
          fontSize: '90px',
          fontFamily: 'Arial',
          color: '#d7d7ff',
          fontStyle: 'bold',
          stroke: '#101020',
          strokeThickness: 5,
        })
        .setOrigin(0.5),
    );
    this.enemyContainer.add(
      this.add
        .text(0, 58, '迷雾字怪', {
          fontSize: '24px',
          fontFamily: 'Arial',
          color: '#f0eaff',
          fontStyle: 'bold',
        })
        .setOrigin(0.5),
    );
    this.enemyContainer.add(
      this.add
        .text(0, 94, '会把字音和字义搅乱', {
          fontSize: '15px',
          fontFamily: 'Arial',
          color: '#bfc0ef',
        })
        .setOrigin(0.5),
    );

    this.tweens.add({
      targets: this.enemyContainer,
      y: 336,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  protected override createHUD(): void {
    this.add
      .text(34, 28, '字境试炼', {
        fontSize: '28px',
        fontFamily: 'Arial',
        color: '#2e2116',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    this.playerHPBar = new StatusBar(this, 222, 72, {
      width: 260,
      height: 26,
      maxValue: this.playerMaxHP,
      initialValue: this.playerHP,
      label: '学力',
      showValue: true,
      fillColor: 0x4f9d69,
      backgroundColor: 0x5c4a36,
      borderColor: 0x2e2116,
    });

    this.enemyHPBar = new StatusBar(this, 900, 72, {
      width: 260,
      height: 26,
      maxValue: this.enemyMaxHP,
      initialValue: this.enemyHP,
      label: '迷雾',
      showValue: true,
      fillColor: 0x6a7fd6,
      backgroundColor: 0x36364d,
      borderColor: 0x202033,
    });

    this.turnText = this.add
      .text(576, 48, '第 1 回合', {
        fontSize: '22px',
        fontFamily: 'Arial',
        color: '#3c2b1d',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.comboText = this.add
      .text(576, 80, '连答 0', {
        fontSize: '18px',
        fontFamily: 'Arial',
        color: '#8b3f2f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.shieldText = this.add
      .text(360, 105, '护盾 0', {
        fontSize: '16px',
        fontFamily: 'Arial',
        color: '#27606f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.promptText = this.add
      .text(576, 128, '准备开始', {
        fontSize: '22px',
        fontFamily: 'Arial',
        color: '#5b3e22',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
  }

  protected override createHandArea(): void {
    const cam = this.cameras.main;
    this.add.rectangle(
      cam.width / 2,
      cam.height - 98,
      cam.width - 86,
      214,
      0x2f251c,
      0.18,
    ).setStrokeStyle(2, 0x8f6436, 0.45);
    this.add
      .text(68, cam.height - 192, '字卡', {
        fontSize: '20px',
        fontFamily: 'Arial',
        color: '#4c321d',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);
  }

  protected override onTurnStart(turnNumber: number): void {
    this.turnText?.setText(`第 ${turnNumber} 回合`);
  }

  protected override onPlayerTurnStart(): void {
    this.promptText?.setText('选择一张字卡');
    this.clearCardUI();

    const cam = this.cameras.main;
    const spacing = 174;
    const startX = cam.width / 2 - ((this.hand.length - 1) * spacing) / 2;
    const y = cam.height - 104;

    this.hand.forEach((card, index) => {
      const cardUI = new Card(this, startX + index * spacing, y, card, {
        width: 150,
        height: 190,
        hoverLift: 14,
        nameStyle: { fontSize: '18px' },
        descStyle: { fontSize: '13px' },
      });
      cardUI.playDrawAnimation(startX + index * spacing, cam.height + 70);
      cardUI.on('selected', (selectedCard: CardConfig) => {
        this.cardUIs.forEach((ui) => ui.setDisabled(true));
        cardUI.playUsedAnimation();
        this.handleCardPlayed(selectedCard);
      });
      this.cardUIs.push(cardUI);
    });
  }

  protected override onCardSelected(card: CardConfig): void {
    GameDataManager.getInstance().addTo('cardsPlayed', 1);
    this.promptText?.setText(`${card.name} 已点亮`);
  }

  protected override onQuizPhaseStart(): void {
    if (!this.currentQuestion) return;
    this.promptText?.setText('辨清这一题');
    this.quizModal?.showQuestion(this.currentQuestion);
  }

  protected override onQuizAnswered(
    correct: boolean,
    question: QuizQuestion,
    selectedIndex: number,
  ): void {
    const data = GameDataManager.getInstance();
    data.addTo('questions', 1);
    data.addTo(correct ? 'correct' : 'wrong', 1);
    if (correct) {
      data.addTo('score', Math.round(10 * this.comboMultiplier));
      this.promptText?.setText('答对了，字光变强');
    } else {
      this.promptText?.setText(`正确答案是 ${question.options[question.correctIndex]}`);
    }
  }

  protected override resolveCardAction(
    card: CardConfig,
    successful: boolean,
  ): void {
    this.quizModal?.hide();

    if (card.type === 'special') {
      const baseEffect = successful ? card.value : Math.floor(card.value * 0.3);
      this.dealDamageToEnemy(baseEffect);
      if (successful) {
        this.healPlayer(8);
      } else {
        this.addPlayerShield(4);
      }
      this.onActionExecuted(
        card,
        Math.floor(baseEffect * this.comboMultiplier),
        this.comboStreak,
      );
      this.time.delayedCall(800, () => {
        if (!this.checkBattleEnd()) {
          this.setPhase('ENEMY_TURN');
        }
      });
      return;
    }

    super.resolveCardAction(card, successful);
  }

  protected override onActionExecuted(
    card: CardConfig,
    finalDamage: number,
    combo: number,
  ): void {
    this.playerHPBar?.setValue(this.playerHP);
    this.enemyHPBar?.setValue(this.enemyHP);
    this.shieldText?.setText(`护盾 ${this.playerShield}`);

    if (card.type === 'heal') {
      this.showFloatingText(`+${finalDamage}`, 224, 252, {
        color: '#2d9b67',
        fontSize: '28px',
      });
    }
    if (card.type === 'defend') {
      this.showFloatingText(`盾 +${finalDamage}`, 224, 252, {
        color: '#2876a8',
        fontSize: '26px',
      });
    }
    if (card.type === 'special' && combo > 0) {
      this.showFloatingText('悟字', 576, 300, {
        color: '#a246b7',
        fontSize: '30px',
      });
    }
  }

  protected override onEnemyTurnStart(): void {
    this.promptText?.setText('迷雾字怪反击');
  }

  protected override onEnemyAction(): void {
    const enemy = this.getEnemyConfig();
    const [min, max] = enemy?.damageRange ?? [8, 15];
    const damage = Phaser.Math.Between(min, max) + Math.floor(this.turnNumber / 3);
    this.dealDamageToPlayer(damage);
  }

  protected override onPlayerDamaged(
    damage: number,
    remainingHP: number,
  ): void {
    this.playerHPBar?.setValue(remainingHP);
    this.shieldText?.setText(`护盾 ${this.playerShield}`);
    if (this.heroContainer) shake(this, this.heroContainer, 8, 220);
    this.showFloatingText(damage > 0 ? `-${damage}` : '挡住了', 224, 236, {
      color: damage > 0 ? '#c13e2d' : '#2876a8',
      fontSize: '28px',
    });
  }

  protected override onEnemyDamaged(
    damage: number,
    remainingHP: number,
  ): void {
    this.enemyHPBar?.setValue(remainingHP);
    if (this.enemyContainer) shake(this, this.enemyContainer, 10, 260);
    this.showFloatingText(`-${damage}`, 910, 232, {
      color: '#ffcf5c',
      fontSize: '32px',
    });
    GameDataManager.getInstance().addTo('score', damage);
  }

  protected override onComboChanged(
    newCombo: number,
    multiplier: number,
  ): void {
    this.comboText?.setText(`连答 ${newCombo}  x${multiplier.toFixed(1)}`);
    const data = GameDataManager.getInstance();
    data.set('bestCombo', Math.max(data.get('bestCombo'), newCombo));
  }

  protected override onBattleEnd(victory: boolean): void {
    if (this.battleEnded) return;
    this.battleEnded = true;
    this.isBattleActive = false;
    this.clearCardUI();
    this.quizModal?.hide();
    GameDataManager.getInstance().setFlag('lastVictory', victory);
    this.promptText?.setText(victory ? '迷雾散开了' : '字光暂时暗下');

    this.time.delayedCall(900, () => {
      this.scene.start(victory ? 'HanziVictoryScene' : 'HanziDefeatScene');
    });
  }

  protected override handleCardPlayed(card: CardConfig): void {
    if (this.currentPhase !== 'PLAYER_TURN') return;
    this.selectedCard = card;
    this.discardCard(card);
    this.onCardSelected(card);
    this.currentQuestion = this.takeQuestion(card.quizSubject);

    if (this.currentQuestion) {
      this.setPhase('QUIZ_PHASE');
    } else {
      this.resolveCardAction(card, true);
    }
  }

  private handleModalAnswer(correct: boolean, selectedIndex: number): void {
    if (!this.currentQuestion || !this.selectedCard) return;

    const card = this.selectedCard;
    const question = this.currentQuestion;
    this.selectedCard = undefined;
    this.updateCombo(correct);
    this.onQuizAnswered(correct, question, selectedIndex);

    this.quizModal?.once('feedbackDismissed', () => {
      if (!this.isBattleActive) return;
      this.resolveCardAction(card, correct);
    });
  }

  private takeQuestion(subject?: string): QuizQuestion | undefined {
    if (this.questionBank.length === 0) {
      this.questionBank = [...this.getQuestionBank()];
    }

    let candidates = this.questionBank
      .map((question, index) => ({ question, index }))
      .filter((entry) => !subject || entry.question.subject === subject);

    if (candidates.length === 0 && subject) {
      candidates = this.questionBank.map((question, index) => ({
        question,
        index,
      }));
    }

    if (candidates.length === 0) return undefined;
    const picked = Phaser.Utils.Array.GetRandom(candidates);
    return this.questionBank.splice(picked.index, 1)[0];
  }

  private clearCardUI(): void {
    this.cardUIs.forEach((card) => {
      if (card.active) card.destroy();
    });
    this.cardUIs = [];
  }
}
