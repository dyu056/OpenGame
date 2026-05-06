# 字境识字

基于 OpenGame 的 Game Skill 架构生成的中文识字小游戏。

## Skill 架构使用

- `templates/core`: Vite + Phaser 基础工程、加载器、标题页、LevelManager。
- `templates/modules/ui_heavy`: 复用 `BaseCharacterSelectScene`、`BaseBattleScene`、`BaseEndingScene`、`Card`、`QuizModal`、`StatusBar`、`GameDataManager`。
- 自定义场景只通过 skill 暴露的 hooks 接入玩法：伙伴选择、字卡出牌、识字题、连答、护盾、结算。

## 运行

```bash
npm install
npm run dev
```

构建检查：

```bash
npm run build
```
