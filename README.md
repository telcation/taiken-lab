# 体験ラボ

プログラミング初心者向けの体験教材です。ブラウザで開くだけで動きます。インストールは不要です。

| ページ | 内容 | 本編（IDE で行う演習） |
|---|---|---|
| `index.html` | 入口。体験を選ぶ | |
| `incident.html` | 障害対応・ログ調査（図書貸出システム） | `user00-practice/IncidentResponseExperience` |
| `tdd.html` | テスト駆動開発（送料の計算） | `user00-practice/01_tdd_java-student` |
| `dice.html` | オブジェクト指向（サイコロ対決） | `user00-practice/janken-oop-taiken-student` |
| `notify.html` | 通知プログラムの失敗を直す（パン屋のお知らせ） | `telcation/notify-lab` |
| `api.html` | API 連携（喫茶店の表示板と次のバス） | `user00-practice/api-renkei-taiken-student` |
| `flower.html` | HTML/CSS フレームワーク（花店のページ） | `user00-practice/html-css-experience-materials` |
| `order.html` | リアクティブ Web アプリ（フードコートの呼び出し画面） | `user00-practice/reactive-taiken-student` |
| `change.html` | 要件・仕様変更（水族館の入館料） | `user00-practice/reqchange-taiken-student`（Java）、`user00-practice/reqchange-taiken-python-student`（Python） |
| `team.html` | GitHub の共同作業（夏まつりの案内ページ） | `user00-practice/team-practice` |
| `linux.html` | Linux のコマンド（島の気象観測所のサーバー） | `user00-practice/linux-taiken-student` |
| `room.html` | システム開発（公民館の部屋の予約） | `user00-practice/sysdev-taiken-java-student`（Java）、`user00-practice/sysdev-taiken-python-student`（Python） |
| `vba.html` | Excel VBA と生成AI（市民マラソンの申込名簿） | `user00-practice/00_excel_vba_copilot-student` |

機械を動かして学ぶ制御とアルゴリズム（`telcation/control-lab`）へは、入口からリンクしています。

## 決まり

- 本編の答えが先に分からないように、題材は本編と変えています。
- 練習の答えは JavaScript の中に入っていて、公開すると誰でも読めます。成績の評価には使わないでください。
- 進み具合と報告書は、開いているタブの中だけに残ります。サーバーには何も送りません。
- 画面の Java・Python・VBA のコードと、Git・Linux の動きは、JavaScript で再現しています。`library-app.js`・`tdd-code.js`・`dice-code.js`・`notify-code.js`・`api-code.js`・`change-code.js`・`team-code.js`・`linux-code.js`・`room-code.js`・`vba-code.js` を変えたら、画面の動きも同じになるように直してください。

## ファイル

- 共通：`lab.css`（全体）、`practice.css`・`practice.js`（練習ページ）、`class_logo.png`
- 障害対応：`incident.html`・`incident.css`・`incident.js`・`library-app.js`
- TDD：`tdd.html`・`tdd.js`・`tdd-code.js`
- サイコロ対決：`dice.html`・`dice.js`・`dice-code.js`
- 通知プログラム：`notify.html`・`notify.js`・`notify-code.js`。画面に出る鍵は作りものです
- API 連携：`api.html`・`api.js`・`api-code.js`。画面に出るバス会社と鍵は作りものです
- HTML/CSS フレームワーク：`flower.html`・`flower.js`・`flower-code.js`・`bootstrap.min.css`（Bootstrap 5.3.3。MIT ライセンス。書き換えない）。見本は、画面に出しているコードをそのままブラウザで表示しています
- リアクティブ Web アプリ：`order.html`・`order.js`・`order-code.js`。画面に出しているコードを、早送りの時計でそのまま動かして図にしています
- 要件・仕様変更：`change.html`・`change.js`・`change-code.js`。画面に出る水族館と料金は作りものです
- GitHub の共同作業：`team.html`・`team.js`・`team-code.js`。Git と GitHub の動きを再現しています。夏まつりと石田さんは作りものです
- Linux のコマンド：`linux.html`・`linux.js`・`linux-code.js`。黒い窓の動き（シェル）を再現しています。使えるコマンドは、課題に要るものだけです。観測所と記録は作りものです
- システム開発：`room.html`・`room.js`・`room-code.js`。公民館・団体・電話番号と、機能を作る日数は作りものです
- Excel VBA と生成AI：`vba.html`・`vba.js`・`vba-code.js`。AI の返事は用意した文で、本物の AI にはつながりません。大会・名前・電話番号は作りものです
