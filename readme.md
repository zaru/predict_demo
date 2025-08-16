# 非公開 URL は安全か？動画のデモスクリプト

## あるいは、そのランダム文字列は本当にランダムなのか？

## DEMO: 出力された乱数から予測してみる

- [js-randomness-predictor](https://github.com/matthewoestreich/js-randomness-predictor) というツールを使います

```bash
npm install -g js-randomness-predictor
```

```js
// ChromeのDevToolsで、4つ乱数の出力結果を得る
Array.from({ length: 4 }, Math.random);
```

```bash
// 生成した乱数を入力して実行すると、次の乱数を予測できる
js-randomness-predictor \
  --environment chrome \
  --sequence \
    0.008320063101796449 \ # ←生成した乱数
    0.9745605653695509 \
    0.29882177297695456 \
    0.2735565840354114
```

## DEMO: ランダム文字列から、予測してみる

- [v8_rand_buster](https://github.com/d0nutptr/v8_rand_buster)のリポジトリにある `xs128p.py` を使います

```bash

- `index.html` をブラウザで開く
- Step1:「生成」ボタンでランダム文字列を生成
- Step2: 「文字列をインデックスに変換」ボタンをクリックし、コピー
- Step3:
    - `codes.txt` にコピーした文字列を貼り付ける
    - 以下のスクリプトを実行する

```bash
# 実行マシンのスペックに依存しますが、MacBook Proであれば1-2分ほどで出力されます
cat codes.txt | tac | python xs128p.py --multiple 10000 --lead 20
```

- 次に、出力された2つの数値を使って、以下のコマンドを実行します

```bash
python xs128p.py --multiple 10000 --gen <前に出力された値>,20 | tac
```

- これでインデックス値が生成されるので、ブラウザに戻って「Step3」のテキストエリアにペースト
- 「文字列に変換」ボタンをクリックすると、次に生成されるランダム文字列を予測できます

