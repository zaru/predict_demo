// --- 文字範囲定義（互換漢字を除く）---
const UNIFIED_IDEOGRAPH_BMP = [
  [0x3400, 0x4DBF], // Ext A
  [0x4E00, 0x9FFF], // 基本
];

// サロゲート拡張（多くの環境で豆腐になりがち）
const UNIFIED_IDEOGRAPH_SIP = [
  [0x20000, 0x2A6DF], // Ext B
  [0x2A700, 0x2B73F], // Ext C
  [0x2B740, 0x2B81F], // Ext D
  [0x2B820, 0x2CEAF], // Ext E
  [0x2CEB0, 0x2EBEF], // Ext F
  [0x30000, 0x3134F], // Ext G
  [0x31350, 0x323AF], // Ext H
];

// 互換漢字（除外）
const COMPATIBILITY_IDEOGRAPHS = [
  [0xF900, 0xFAFF],
  [0x2F800, 0x2FA1F],
];

function inRanges(cp, ranges) {
  for (const [a, b] of ranges) if (cp >= a && cp <= b) return true;
  return false;
}

function isUnifiedIdeograph(cp, { bmpOnly }) {
  if (cp >= 0xD800 && cp <= 0xDFFF) return false; // サロゲート単体は除外
  if (inRanges(cp, COMPATIBILITY_IDEOGRAPHS)) return false; // 互換漢字は除外
  if (inRanges(cp, UNIFIED_IDEOGRAPH_BMP)) return true;
  if (!bmpOnly && inRanges(cp, UNIFIED_IDEOGRAPH_SIP)) return true;
  return false;
}

// --- Canvas で“豆腐”判定（必要な場合だけ使う）---
function makeRenderableChecker({
                                 font =
                                 'system-ui, "Noto Sans CJK JP", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Meiryo", "MS PGothic", sans-serif',
                                 size = 48,
                               } = {}) {
  // OffscreenCanvas があれば使う
  const canvas =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(size, size)
      : (() => {
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        return c;
      })();
  const ctx = canvas.getContext("2d");
  
  function drawToData(text) {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#000";
    ctx.textBaseline = "top";
    ctx.font = `${Math.floor(size * 0.8)}px ${font}`;
    ctx.fillText(text, 0, 0);
    return ctx.getImageData(0, 0, size, size).data;
  }
  
  // “豆腐”比較用に U+FFFD（�）をベースラインに
  const tofuData = drawToData("\uFFFD");
  
  return function isRenderableChar(ch) {
    // コントロール/非文字など早期除外
    const cp = ch.codePointAt(0);
    if (cp === undefined) return false;
    if (cp <= 0x1f || (cp >= 0x7f && cp <= 0x9f)) return false;
    
    const data = drawToData(ch);
    
    // 1) まったくの空白（全ピクセル透明）を除外
    let anyInk = false;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] !== 0) {
        anyInk = true;
        break;
      }
    }
    if (!anyInk) return false;
    
    // 2) “�”と画素が完全一致なら豆腐扱いで除外
    //   （フォントにより豆腐の見た目は違うが、同環境同フォントなら一致しやすい）
    let same = true;
    for (let i = 0; i < data.length; i++) {
      if (data[i] !== tofuData[i]) {
        same = false;
        break;
      }
    }
    return !same;
  };
}

// --- メインビルダー ---
// bmpOnly: true なら BMP 内（基本＋拡張A）のみ＝文字化けしにくい
// verifyRenderable: Canvas で実描画OKなものだけ通す（遅いので必要なときだけ）
function buildKanjiChars({
                           bmpOnly = true,
                           verifyRenderable = false,
                           font,
                         } = {}) {
  const out = [];
  const isRenderable =
    verifyRenderable ? makeRenderableChecker({ font }) : null;
  
  const ranges = [
    ...UNIFIED_IDEOGRAPH_BMP,
    ...(bmpOnly ? [] : UNIFIED_IDEOGRAPH_SIP),
  ];
  
  for (const [start, end] of ranges) {
    for (let cp = start; cp <= end; cp++) {
      if (!isUnifiedIdeograph(cp, { bmpOnly })) continue;
      const ch = String.fromCodePoint(cp);
      if (verifyRenderable && !isRenderable(ch)) continue;
      out.push(ch);
      if (out.length >= 10000) {
        break;
      }
    }
  }
  return out;
}


// 生成してインデックスアクセス
const chars = buildKanjiChars({ bmpOnly: true });
console.log(chars.length);

// 指定した漢字のインデックスを取得
function getCharIndex(ch) {
  const index = chars.indexOf(ch);
  if (index === -1) {
    throw new Error(`Character "${ch}" not found in the kanji character set.`);
  }
  return index;
}




function generateRandomString(length) {
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    result += chars[randomIndex];
  }
  return result;
}

