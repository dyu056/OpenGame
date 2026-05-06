import Phaser from 'phaser';
import {
  BaseEndingScene,
  type EndingData,
} from './BaseEndingScene';
import { GameDataManager } from '../systems/GameDataManager';

export class HanziVictoryScene extends BaseEndingScene {
  constructor() {
    super({ key: 'HanziVictoryScene' });
  }

  protected override getEndingData(): EndingData {
    return {
      title: '识字试炼完成',
      text: '你把字音、字形和字义重新连了起来，迷雾已经散开。',
      type: 'victory',
    };
  }

  protected override createBackground(): void {
    const cam = this.cameras.main;
    this.add.rectangle(
      cam.width / 2,
      cam.height / 2,
      cam.width,
      cam.height,
      0xf0dfb8,
    );
    this.add.rectangle(
      cam.width / 2,
      cam.height / 2,
      cam.width - 120,
      cam.height - 110,
      0xfffae8,
      0.92,
    ).setStrokeStyle(4, 0xb67b35, 0.7);
  }

  protected override createEndingContent(): void {
    const cam = this.cameras.main;
    this.add
      .text(cam.width / 2, 132, this.endingData?.title ?? '', {
        fontSize: '48px',
        fontFamily: 'Arial',
        color: '#3b2818',
        fontStyle: 'bold',
        stroke: '#fff2cf',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(cam.width / 2, 210, this.endingData?.text ?? '', {
        fontSize: '22px',
        fontFamily: 'Arial',
        color: '#5c3e22',
        align: 'center',
        wordWrap: { width: 760 },
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(cam.width / 2, cam.height - 110, '点击或按 Enter 返回标题', {
        fontSize: '18px',
        fontFamily: 'Arial',
        color: '#7a5832',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
  }

  protected override showResults(): void {
    const data = GameDataManager.getInstance();
    const questions = data.get('questions');
    const correct = data.get('correct');
    const accuracy =
      questions > 0 ? `${Math.round((correct / questions) * 100)}%` : '0%';
    const stats = [
      ['得分', data.get('score')],
      ['答对', `${correct}/${questions}`],
      ['准确率', accuracy],
      ['最佳连答', data.get('bestCombo')],
    ];

    stats.forEach(([label, value], index) => {
      const x = 356 + (index % 2) * 430;
      const y = 330 + Math.floor(index / 2) * 120;
      this.add.rectangle(x, y, 300, 78, 0xf8e6bf, 0.92).setStrokeStyle(2, 0xb67b35, 0.55);
      this.add
        .text(x - 96, y, String(label), {
          fontSize: '19px',
          fontFamily: 'Arial',
          color: '#765226',
          fontStyle: 'bold',
        })
        .setOrigin(0, 0.5);
      this.add
        .text(x + 96, y, String(value), {
          fontSize: '26px',
          fontFamily: 'Arial',
          color: '#2f2116',
          fontStyle: 'bold',
        })
        .setOrigin(1, 0.5);
    });
  }

  protected override onContinue(): void {
    this.scene.start('TitleScreen');
  }
}
