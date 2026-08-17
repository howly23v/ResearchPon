# ResearchPon

Persona 5 × Holographic HUD × JARVIS で、世界の最新研究を眺める **Research Terminal**。

ResearchPhantom を延命するのではなく、

- 過去最高の UI / アニメーション
- 最新の研究データ
- データと UI を分離した安定アーキテクチャ

を一本化した本命プロジェクト。

## 3本柱

| プロジェクト | 役割 | 基準 |
| --- | --- | --- |
| **ResearchPon** | 最新データ + 全機能の本命 | このリポジトリ |
| [ResearchPon-Hologram](../ResearchPon-Hologram) | 黄金版コア①の保存 | `016fb8a7f730e2890cac73868cdc30033ea21e8e` |
| [ResearchPon-JARVIS](../ResearchPon-JARVIS) | 黄金版コア②の保存 | `25ab1dcb7f471e23e3603601168bc402bb40143d` |

黄金版コアは **動かさない博物館**。演出を失わないための基準実装。
本命の更新は常にこちらへ入れる。

## 開き方

1. `index.html` をダブルクリックする（ローカルでも動く）
2. または `python -m http.server 8080` のあと http://localhost:8080/

## ディレクトリ

```
src/
├── data/
│   └── seed-data.js      ← 研究データだけ更新する
├── ui/
│   ├── hologram.js       ← Matrix rain / HUD / flash
│   ├── jarvis.js         ← Volumetric modal
│   ├── particles.js      ← パーティクル + 接続線
│   └── animations.js     ← tilt / glitch / typewriter
├── styles/
│   ├── hologram.css
│   ├── jarvis.css
│   └── main.css
└── app.js                ← 描画・フィルタ・live fetch・スキーマ順合
```

`index.html` はシェルだけ。論文データをここに埋め込まない。

## データ更新ルール

Jules / 自動更新は **`src/data/seed-data.js` だけ** を書き換える。

詳しくは [DATA_CONTRACT.md](DATA_CONTRACT.md)。

検証:

```bash
node scripts/validate-seed.js
```

## なぜ分離したか

ResearchPhantom は単一 `index.html` に UI と SEED_DATA が同居していた。
論文更新 PR がファイル全体を置換し、

- 黄金版アニメーションの巻き戻り
- `summary` と `summary_jp` のスキーマ切断（カードが空表示）
- 国キー `China` とタブ `CN` の不一致

が起きた。ResearchPon では UI エンジンを固定し、データだけを差し替える。
