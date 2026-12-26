<!-- =============================================================================
NEXUSWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/NEXUSWAVE_BANNER.svg" alt="NEXUSWAVE-STUDIO banner" width="100%">
</p>

# NEXUSWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <b>日本語</b> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

### NEXUSWAVEのWebコンソール

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**現状:** バージョン 0.1.0。現時点では、オーディオチェーンの最初の部分、任意のアカウント、既定で無効の更新機能があります。自動テストとシミュレーションでのみ確認しています。以下のその他の機能は計画段階です。実機では何も試していません。

| | |
|---|---|
| テスト | 152 (`node --test`) |

## 概要

NEXUSWAVEは、アナログFM放送を生成、処理、配信、監視、制御するためのノード、サブシステム、ツールからなるモジュール式プラットフォームです。MPXベースバンドを扱い、RFの生成や増幅は行いません。

サーバーを介して1台または複数のノードを管理するブラウザーコンソールです。ノードは自律性を保ちます。現状はサーバーの状態とノード一覧を表示します。 設定ファイルで決めた間隔（既定は5秒、1秒未満にはなりません）でサーバーから読み込むオーディオチェーンの表示もあり、サーバーが模擬した値には「模擬」と表示されます。APIエラーにはHTTPステータスとサーバーのコードが含まれます。ブラウザーでは、下の画像を撮るためにヘッドレスで開いただけです。読み取りトークンを要求するサーバーでは、利用者に入力を求め、ページのメモリーにのみ保持します。アカウントパネル（任意の二要素認証付きサインイン。権限に応じてアカウント管理、監査ログの閲覧、暗号化バックアップの保存と復元）と、管理者向けの更新パネルがあります。更新パネルを使うには、サーバー側で更新を有効にする必要があります（既定では無効）。配色テーマはヘッダーで選びます。アカウントと更新のパネルはサーバーに接続したブラウザーでは試しておらず、テーマはブランドテーマのみ表示を確認しています。RDSエディターは放送局の設定を確認してファイルに保存します。サインインした操作者、技術者、管理者は、サーバー経由でRDSノードへ送ることもできます。実際のノードでの送信は試していません。エディターは番組種別名、国コードと言語コード、長い番組名、ラジオテキスト・プラス、グループの順序にも対応し、入力内容のプレビューを描きます。発生中のアラームとその履歴を、8言語のタイトルと対処とともに表示し、権限のある利用者が確認操作をできます。この画面はブラウザーでは未確認です。履歴画面では、サーバーが保存した各ノードの測定値を 15 分から 30 日の範囲でグラフ表示し、シミュレーション値に印を付け、CSV をダウンロードできます。作り物とシミュレーションの値でのみ試しています。送信機画面には出力タイムテーブルがあり、基本から完全までと RDS2 の 5 つのプロファイルを持つ RDS エディター（上級以上ではノードのライブテキストも）、無音時に予備ソースへ切り替える設定（有効にするまでオフ）と CSV をダウンロードできる送出ログの画面、サーバーが履歴を保存する期間の設定もあります。いずれもシミュレーションでのみ動作し、これらのルートを持つ NEXUSWAVE-SERVER が必要です。送信機画面では、送信機ノードの報告内容の表示、出力設定値の手動送信、出力をゼロに保っている原因の表示ができ、送出画面には CSV をダウンロードできる無音ログがあります。作り物のノードメッセージで確認しており、実際のノードでは試していません。システム領域では、QRコードで電話をペアリングし、ローカルネットワークでのサーバー検出を切り替えます。どちらも出荷時はオフで、管理者が変更します。送信機領域は、出力がノードの上限に制限されたときに警告し、報告が古いノードでは出力を保持中と表示しなくなりました。自動テストのみで、電話では確認していません。RDSエディターのコンプリートプロファイルには、出荷時オフの交通情報（TMC）と緊急警報（EWS）もあります。サーバーのスイッチ、確認を求める試験や警報、発信中は全領域に出る通知、最長時間、警報ログを備えます。受信機では確認していません。管理者は、オペレーターがコンソールから緊急警報や試験を開始することを許可できます（出荷時はオフ）。更新画面では、マシンの Debian パッケージの更新と、ノードへの署名済みファームウェアの送信もできます。どちらも有効にするまでオフで、シミュレーションでのみ試しています。

## スクリーンショット

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="分野別メニューと主要な値の一覧を備えたコンソール。ダークテーマ（既定）。データは模擬です（サーバーの模擬チェーンと NEXUSWAVE-TEST のハートビート）。" width="80%">
</p>

<p align="center"><em>分野別メニューと主要な値の一覧を備えたコンソール。ダークテーマ（既定）。データは模擬です（サーバーの模擬チェーンと NEXUSWAVE-TEST のハートビート）。</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="ヘッダーで選んだライトテーマの同じ画面（模擬データ）。" width="80%">
</p>

<p align="center"><em>ヘッダーで選んだライトテーマの同じ画面（模擬データ）。</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="スマートフォンの幅での表示（模擬データ）。" width="40%">
</p>

<p align="center"><em>スマートフォンの幅での表示（模擬データ）。</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="閲覧者の確認を求めるサーバーのサインイン画面。" width="70%">
</p>

<p align="center"><em>閲覧者の確認を求めるサーバーのサインイン画面。</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="オーディオチェーンの画面。各ノードと主系・予備系（模擬）。" width="70%">
</p>

<p align="center"><em>オーディオチェーンの画面。各ノードと主系・予備系（模擬）。</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="自動化の画面（レベルは模擬）。音源とプロファイルを選ぶだけです。" width="70%">
</p>

<p align="center"><em>自動化の画面（レベルは模擬）。音源とプロファイルを選ぶだけです。</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="ノードへの指示はメニュー末尾の独立したグループにあります。送信機の起動は提供しません。" width="70%">
</p>

<p align="center"><em>ノードへの指示はメニュー末尾の独立したグループにあります。送信機の起動は提供しません。</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="架空の設定を入力したRDSエディターと、その内容のプレビュー。入力内容を描いたもので、受信機の読み取りではありません。何も送信されません。" width="70%">
</p>

<p align="center"><em>架空の設定を入力したRDSエディターと、その内容のプレビュー。入力内容を描いたもので、受信機の読み取りではありません。何も送信されません。</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="サーバーの模擬オーディオチェーンによるノードの測定値の履歴。すべて模擬の値です。" width="70%">
</p>

<p align="center"><em>サーバーの模擬オーディオチェーンによるノードの測定値の履歴。すべて模擬の値です。</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="送出：ソースの状態、無音記録と警報記録（模擬データ）。" width="70%">
</p>

<p align="center"><em>送出：ソースの状態、無音記録と警報記録（模擬データ）。</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="送信機の画面と出力タイムテーブル。ノードは模擬で、何も送信しません。" width="70%">
</p>

<p align="center"><em>送信機の画面と出力タイムテーブル。ノードは模擬で、何も送信しません。</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="システム：保存期間、端末のペアリング、サーバー（スイッチは出荷時オフ）。" width="70%">
</p>

<p align="center"><em>システム：保存期間、端末のペアリング、サーバー（スイッチは出荷時オフ）。</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="ヘルプと情報：バージョンとリンク。" width="70%">
</p>

<p align="center"><em>ヘルプと情報：バージョンとリンク。</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="撮影用に作成した管理者でサインインした、アカウント、バックアップ、監査ログ。ログの時刻は隠しています。" width="70%">
</p>

<p align="center"><em>撮影用に作成した管理者でサインインした、アカウント、バックアップ、監査ログ。ログの時刻は隠しています。</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="二要素認証の有効化。QR コードと秘密鍵は隠しています。" width="70%">
</p>

<p align="center"><em>二要素認証の有効化。QR コードと秘密鍵は隠しています。</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="一度だけ表示される復旧コード（ここでは隠しています）。" width="70%">
</p>

<p align="center"><em>一度だけ表示される復旧コード（ここでは隠しています）。</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="サーバーのシミュレーターを使った更新画面。試験用に作られたリリースが検証され、待機しています。" width="70%">
</p>

<p align="center"><em>サーバーのシミュレーターを使った更新画面。試験用に作られたリリースが検証され、待機しています。</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="ブランドのライトテーマ（模擬データ）。" width="70%">
</p>

<p align="center"><em>ブランドのライトテーマ（模擬データ）。</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="Forest テーマ（模擬データ）。" width="70%">
</p>

<p align="center"><em>Forest テーマ（模擬データ）。</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="ダークのハイコントラストテーマ（模擬データ）。" width="70%">
</p>

<p align="center"><em>ダークのハイコントラストテーマ（模擬データ）。</em></p>

## プロジェクトの状況

🟢 完了・検証済み · 🟡 既知の制限付きで動作 · 🟠 一部のみ、または未検証 · 🔴 未対応

| 項目 | 状態 | 意味 |
|---|---|---|
| ソフトウェア | 🟠 | 一部実装済み。オーディオチェーンの状態、アラーム、読み取りトークン、アカウント、更新は実装済みで、テストとシミュレーションでのみ確認しています。その他の予定機能は未実装です。 |
| テスト | 🟠 | 合成データと代替オブジェクトによる自動テスト。実機、実際のブローカー、ブラウザーでは未確認です。 |
| ハードウェア | 🔴 | 実機では何も動かしていません。 |
| ドキュメント | 🟠 | 8言語のREADMEと初期メモ。コードとともに拡充します。 |

## 予定する範囲

- ノードと健全性の概要
- 確認を伴う設定とコマンド
- 8言語と配色テーマ（ライト、ダーク、高コントラスト）

## アーキテクチャ

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - アーキテクチャ" width="100%">
</p>

主な構成要素: Overview, Node list, API client.

## リポジトリの構成

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - リポジトリの構成" width="100%">
</p>

## 使い始める

リポジトリをクローンし、検査とテストを実行します（Python 3.11以降。その他のツールはリポジトリの言語によります）。

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## 基本ルール

- ここにあるものは実機で検証していません。結果は文書、テスト、シミュレーターによるものです。
- 重要な保護は物理回路か独立した制御器が担い、どの権限やコマンドでも無効にできません。各ノードは自律性を保ちます。
- ベンチではダミーロードを使うかRF段を接続せず、国の法令を守ってください。

## 関連リポジトリ

**NEXUSWAVE** は独立したリポジトリで構成されています。それぞれに固有のバージョン、テスト、README があります。全体は次のとおりです。

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - NEXUSWAVEのドキュメント、ブランド、README生成ツール
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - NEXUSWAVEの共有コントラクト、モデル、スキーマ
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - NEXUSWAVEのバージョン管理されたHTTP、WebSocket、MQTTの契約
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - NEXUSWAVE APIのクライアントライブラリ
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - NEXUSWAVEのシミュレーター、適合ベクトル、試験ベンチ
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - 再利用可能なDSPアルゴリズムとMPX・RDSエンジン
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - NEXUSWAVEノード共通の組み込みソフトウェア
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - IP音声からステレオMPXとRDSへ
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - RDS生成ノード
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - 音声処理と音源冗長化のノード
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - 音声・MPX・RDSのモニター兼アナライザー
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - 送信機のテレメトリ、アラーム、権限付き制御
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - NEXUSWAVEのAPIサーバー
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - 転送、検出、安全な通信
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - サーバーのテレメトリ・アラームサービス
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - 共有Webコンポーネントとデザイン規則
* **NEXUSWAVE-STUDIO** (このリポジトリ) - NEXUSWAVEのWebコンソール
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - 操作用のローカルタッチスクリーン
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - 電子回路、機構、アナログMPX系
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - 試験・診断・保守のユーティリティ
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - コンピューターで NEXUSWAVE を導入・更新
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Androidでの遠隔操作と監視
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - iPhone での遠隔操作と監視
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - Wear OSウォッチでの状態とアラーム

## 👤 作者

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## ライセンス

GPL-3.0-or-later。[LICENSE](LICENSE)を参照。第三者のコードを再利用する前にライセンスを確認してください。
