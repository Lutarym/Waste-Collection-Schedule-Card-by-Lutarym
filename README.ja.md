# Waste Collection Schedule Card by Lutarym

[English](README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **日本語**

![さまざまなサイズのカードのプレビュー（収集対象のごみ箱が1つの場合と2つの場合）](docs/preview.png)

**Waste Collection Schedule** 統合用の Lovelace カードです。どのごみをどの日に出すかを大きく表示します。

- カードは次に出すごみ箱の色になり、収集日を大きく表示します。
- 同じ日に複数のごみ箱がある場合は、それぞれに色の領域が割り当てられ、上部に個数が表示されます。
- それ以降の予定は下に小さく表示されます。

**Version: 2.11.0**

## HACS でのインストール

1. HACS を開き、カスタムリポジトリで、このリポジトリをタイプ **ダッシュボード** として追加します。
2. カードをインストールし、Home Assistant を再読み込みします。
3. リソースは HACS が自動で登録します。

## エディターでの設定

カードはダッシュボードのビジュアルエディターで設定できます。ごみ箱の追加、削除、編集もそこで行えます。カードとエディターはドイツ語、英語、フランス語、日本語に対応し、Home Assistant の言語設定に従います。

## サイズと横長表示

- **セクションビュー:** カードエディターの「レイアウト」で高さと幅を設定します。内容も合わせて拡大縮小されます。
- **その他のビュー:** 高さは内容または `height` オプションで決まります。
- 幅の広いカードでは、以降の予定が対象のごみ箱の右側に表示されます。幅が狭く縦長のカードでは、文字がごみ箱の上に表示されます。とても小さいカードでは以降の予定は省略されますが、明日のごみ箱は表示されたままです。

## デモモード

`demo: true` を指定すると、実際のセンサーがなくてもサンプルデータを表示します。4つのごみ箱の予定は、今日、明日、5日後、12日後です。統合を設定する前に、見た目とアニメーションを確認できます。

```yaml
type: custom:lutarym-waste-collection-card
demo: true
```

## YAML での設定

```yaml
type: custom:lutarym-waste-collection-card
put_out: vorabend
show_dates: true
show_badges: true
animate: true
demo: false
bins:
  - entity: sensor.waste_collection_schedule_burnable
    name: 燃えるごみ
    color: "#3b3b3b"
  - entity: sensor.waste_collection_schedule_paper
    name: 古紙
    color: "#2f6fbf"
  - entity: sensor.waste_collection_schedule_plastic
    name: プラスチック
    color: "#e8a317"
  - entity: sensor.waste_collection_schedule_organic
    name: 生ごみ
    color: "#7a5230"
```

| オプション | 必須 | 初期値 | 説明 |
|---|---|---|---|
| `show_dates` | いいえ | true | 各ごみ箱の下に収集日を表示 |
| `show_badges` | いいえ | true | 近い予定に「今日」「明日」を表示 |
| `put_out` | いいえ | vorabend | ごみを出す時間の案内: `vorabend`（前日の夜）または `morgens`（当日の朝） |
| `height` | いいえ | 自動 | 固定の高さ（ピクセル）。セクションビューでは、そこで設定したサイズが優先されます |
| `animate` | いいえ | true | アニメーションのオン/オフ |
| `demo` | いいえ | false | 実際のセンサーの代わりにサンプルデータを表示 |
| `bins` | はい（デモモードを除く） | | ごみ箱の一覧 |
| `bins[].entity` | はい（デモモードを除く） | | 統合のセンサー |
| `bins[].name` | いいえ | ごみの種類またはセンサー名 | ごみ箱の表示名 |
| `bins[].color` | いいえ | #888888 | ごみ箱の色（16進数） |

## バージョン

| バージョン | 変更点 |
|---|---|
| 2.11.0 | カード、エディター、README がドイツ語、英語、フランス語、日本語に対応 |
| 2.10.1 | 修正: とても低いカードでも明日のごみ箱が表示されるようになりました |
| 2.10.0 | 高さを自由に設定でき、内容も合わせて拡大縮小。横長表示と新しいオプション `height` を追加 |
| 2.9.0 | センサーは日付の代わりに収集までの日数を返すこともできます |
| 2.8.0 | 「ガラスカード」と「ごみ箱を運ぶ人」を削除。オプション `style` と `title` は廃止され、残っていても無視されます |
| 2.7.0 | 新しい表示「大きなごみ箱」を標準に（同じ日に複数ある場合にも対応）、新しいオプション `put_out` |

これより前のバージョンは[ドイツ語の README](README.de.md#versionen) にあります。

## 補足

カードは、センサーの属性 `date` から収集日を読み取ります。属性がない場合は状態を読み取り、次の形式を認識します。

- 収集までの日数。例: `0`、`1`、`5日`、`5日後`
- `今日`、`明日`、`明後日`、およびドイツ語、英語、フランス語の同じ語
- `DD.MM.YYYY` または `YYYY-MM-DD` 形式の日付

それ以外の値では「予定なし」と表示されます。

## ライセンス

GNU General Public License v3.0 (GPL-3.0)。[LICENSE](LICENSE) を参照してください。
