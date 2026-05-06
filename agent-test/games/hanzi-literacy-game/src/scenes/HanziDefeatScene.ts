import Phaser from 'phaser';
import {
  BaseEndingScene,
  type EndingData,
} from './BaseEndingScene';
import { GameDataManager } from '../systems/GameDataManager';

export class HanziDefeatScene extends BaseEndingScene {
  constructor() {
    super({ key: 'HanziDefeatScene' });
  }

  protected override getEndingData(): EndingData {
    return {
      title: '再读一遍就会更亮',
      text: '迷雾还没有完全散开，不过你已经记住了不少字。换个伙伴再来一次。',
      type: 'defeat',
    };
  }

  protected override createBackground(): void {
    const cam = this.cameras.main;
    this.add.rectangle(
      cam.width / 2,
      cam.height / 2,
      cam.width,
      cam.height,
      0x302d3e,
    );
    this.add.rectangle(
      cam.width / 2,
      cam.height / 2,
      cam.width - 120,
      cam.height - 110,
      0xeee1c4,
      0.9,
    ).setStrokeStyle(4, 0x7873a6, 0.7);
  }

  protected override createEndingContent(): void {
    const cam = this.cameras.main;
    this.add
      .text(cam.width / 2, 132, this.endingData?.title ?? '', {
        fontSize: '44px',
        fontFamily: 'Arial',
        color: '#35243c',
        fontStyle: 'bold',
        stroke: '#fff1d5',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(cam.width / 2, 212, this.endingData?.text ?? '', {
        fontSize: '22px',
        fontFamily: 'Arial',
        color: '#5c465f',
        align: 'center',
        wordWrap: { width: 760 },
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(cam.width / 2, cam.height - 110, '点击或按 Enter 返回标题', {
        fontSize: '18px',
        fontFamily: 'Arial',
        color: '#564269',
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
      this.add.rectangle(x, y, 300, 78, 0xf7ebd1, 0.9).setStrokeStyle(2, 0x7873a6, 0.6);
      this.add
        .text(x - 96, y, String(label), {
          fontSize: '19px',
          fontFamily: 'Arial',
          color: '#6a5570',
          fontStyle: 'bold',
        })
        .setOrigin(0, 0.5);
      this.add
        .text(x + 96, y, String(value), {
          fontSize: '26px',
          fontFamily: 'Arial',
          color: '#30253a',
          fontStyle: 'bold',
        })
        .setOrigin(1, 0.5);
    });
  }

  protected override onContinue(): void {
    this.scene.start('TitleScreen');
  }
}
