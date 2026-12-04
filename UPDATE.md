# 更新手順（毎日の自動更新用）

このサイトは `index.html` 1ファイルで動く。中身は `src/` から `tools/build.py` で作る。**index.html を直接編集しない。**

- `src/data.js` … ポケモンの種族値・タイプ・特性（RAW_BASE / RAW_MEGA）、メガストーン
- `src/engine.js` … 技データ（MOVES）、ダメージ計算、相手の「よくある型」（OPP と、末尾近くの `UPD_S` / `UPD_D` / `ORDER_S` / `ORDER_D`）
- `src/ui.js` / `src/style.css` … 画面。「説明」タブにデータの時点を書いている（renderHelp 内の「シーズンM-…」の行）

## 毎日やること
1. 最新シーズンの使用率を複数サイトで確認（GameWith 以外も必ず使う）
   - シングル: https://champs.pokedb.tokyo/pokemon/list?season=<番号>&rule=0 （M-9 なら season=9。新シーズンなら番号を上げる）
   - ダブル: 同じURLで rule=1
   - 個別: https://champs.pokedb.tokyo/pokemon/show/<図鑑番号4桁>-<フォルム2桁>?season=<番号>&rule=0
   - 照合用: https://battlenest.jp/usage 、 https://championsbattledata.com/meta/doubles/ 、 https://pokest.com/usage
2. 順位が変わっていれば `ORDER_S` / `ORDER_D` を更新。上位40位以内で技・持ち物・性格・振りの一番多い組み合わせが変わったポケモンは `UPD_S` / `UPD_D` の型を直す（一番上 = 一番多い型）。
3. 公式のお知らせ（https://news.pokemon-home.com/ja/ の Pokémon Champions 関連）でアップデートがあれば、追加ポケモン・メガ・持ち物・技/特性の調整を反映。
4. `node tools/check.js` と `python3 tools/build.py` と `python3 tools/smoke.py` が全部 OK になるのを確認。
5. 変わったところがあるときだけコミットして main に push。変化なしなら何もしない。
6. 説明タブのデータの日付を更新する。

## 守ること
- 出典に Wikipedia は使わない。データサイト・公式のみ。
- 自分のパーティー（DEFAULT_PARTIES の「ドパガキ」）は変えない。
- 自信のないデータ（数値が1サイトでしか確認できない等）は入れない。
