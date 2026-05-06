import Phaser from 'phaser';
import {
  BaseCharacterSelectScene,
  type GridConfig,
  type SelectableCharacter,
} from './BaseCharacterSelectScene';
import { GameDataManager } from '../systems/GameDataManager';

export class HanziSelectScene extends BaseCharacterSelectScene {
  constructor() {
    super({ key: 'HanziSelectScene' });
  }

  protected override getSelectableCharacters(): SelectableCharacter[] {
    return [
      {
        id: 'sun_reader',
        name: '日光读者',
        description: '读音更稳，适合第一次闯关',
        stats: { hp: 12, focus: 8 },
        metadata: { glyph: '日', color: 0xf2b544, hpBonus: 12 },
      },
      {
        id: 'wood_explorer',
        name: '木语探员',
        description: '擅长部首，护盾更厚',
        stats: { hp: 6, focus: 12 },
        metadata: { glyph: '木', color: 0x4f9d69, hpBonus: 6 },
      },
      {
        id: 'moon_scholar',
        name: '月影学士',
        description: '连答收益高，挑战更爽',
        stats: { hp: 0, focus: 16 },
        metadata: { glyph: '月', color: 0x6a7fd6, hpBonus: 0 },
      },
    ];
  }

  protected override getNextSceneKey(): string {
    return 'HanziBattleScene';
  }

  protected override getGridConfig(): GridConfig {
    return {
      maxColumns: 3,
      cardWidth: 245,
      cardHeight: 285,
      gapX: 28,
      gapY: 20,
    };
  }

  protected override createBackground(): void {
    const cam = this.cameras.main;
    this.add.rectangle(
      cam.width / 2,
      cam.height / 2,
      cam.width,
      cam.height,
      0xefe1c2,
    );
    this.add.rectangle(
      cam.width / 2,
      cam.height / 2,
      cam.width - 64,
      cam.height - 64,
      0xfff6df,
      0.86,
    ).setStrokeStyle(4, 0x9f6b38, 0.55);

    const chars = ['日', '月', '山', '水', '火', '木', '口', '田'];
    for (let i = 0; i < 28; i++) {
      const glyph = chars[i % chars.length];
      const x = 70 + ((i * 137) % (cam.width - 140));
      const y = 90 + ((i * 89) % (cam.height - 170));
      this.add
        .text(x, y, glyph, {
          fontSize: `${38 + (i % 4) * 8}px`,
          fontFamily: 'Arial',
          color: '#7c5a34',
          fontStyle: 'bold',
        })
        .setAlpha(0.12)
        .setRotation(((i % 5) - 2) * 0.08)
        .setOrigin(0.5);
    }
  }

  protected override createTitle(): void {
    const cam = this.cameras.main;
    this.titleText = this.add
      .text(cam.width / 2, 62, '选择识字伙伴', {
        fontSize: '42px',
        fontFamily: 'Arial',
        color: '#3b2818',
        fontStyle: 'bold',
        stroke: '#fff2cf',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.add
      .text(cam.width / 2, 112, '每位伙伴都会带来一点不同的学习节奏', {
        fontSize: '18px',
        fontFamily: 'Arial',
        color: '#6a4b2d',
      })
      .setOrigin(0.5);
  }

  protected override createControlHints(): void {
    const cam = this.cameras.main;
    this.add
      .text(cam.width / 2, cam.height - 38, '点选一张伙伴牌，进入字境试炼', {
        fontSize: '18px',
        fontFamily: 'Arial',
        color: '#5f4428',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
  }

  protected override createCharacterCard(
    container: Phaser.GameObjects.Container,
    character: SelectableCharacter,
    cardW: number,
    cardH: number,
  ): void {
    const color = Number(character.metadata?.color ?? 0x6688cc);
    const glyph = String(character.metadata?.glyph ?? '字');

    const paper = this.add.rectangle(0, 0, cardW - 28, cardH - 28, 0xfff9e8);
    paper.setStrokeStyle(2, color, 0.85);
    container.add(paper);

    const seal = this.add.rectangle(0, -cardH / 2 + 78, 92, 92, color, 0.92);
    seal.setStrokeStyle(3, 0x3b2818, 0.4);
    container.add(seal);

    const glyphText = this.add
      .text(0, -cardH / 2 + 78, glyph, {
        fontSize: '64px',
        fontFamily: 'Arial',
        color: '#fff8e8',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    container.add(glyphText);

    const name = this.add
      .text(0, 6, character.name, {
        fontSize: '24px',
        fontFamily: 'Arial',
        color: '#2f2116',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    container.add(name);

    const desc = this.add
      .text(0, 42, character.description ?? '', {
        fontSize: '15px',
        fontFamily: 'Arial',
        color: '#6c5136',
        align: 'center',
        wordWrap: { width: cardW - 58 },
        lineSpacing: 5,
      })
      .setOrigin(0.5, 0);
    container.add(desc);

    const statText = this.add
      .text(0, cardH / 2 - 54, `学力 +${character.stats?.hp ?? 0}   专注 +${character.stats?.focus ?? 0}`, {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#3f3020',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    container.add(statText);
  }

  protected override onCharacterSelected(character: SelectableCharacter): void {
    const data = GameDataManager.getInstance();
    data.reset();
    data.set('score', 0);
    data.set('questions', 0);
    data.set('correct', 0);
    data.set('wrong', 0);
    data.set('bestCombo', 0);
    data.set('cardsPlayed', 0);
    this.registry.set('selectedCharacter', character);
  }
}
