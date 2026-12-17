import { useEffect, useMemo, useState } from 'react';
import { useStageScale } from '../hooks/useViewport';
import { memberImagePositions } from '../data/memberPositions';

// オープニング（試作）：「はやく寝ろ」がタイピング風に出たあと、色収差とブロックノイズで、キャラが数フレームずつずれて次々に登場し、
// 最後に背景の文字だけがノイズで入って終わる。
// 色収差：絵を R・G・B の 3 枚に分け、ずらして乗算で重ねる（ずれがゼロなら元の絵と同じ）
// ブロックノイズ：絵の横長の帯を切り出して左右に飛ばす
const TICK = 50; // ノイズを描き直す間隔（ms）。わざとカクつかせてデジタルっぽくする
const STAGGER = TICK; // キャラ同士の登場のずれ（約 3 フレーム）
const CHAR_GLITCH = 400; // 1 キャラのノイズが収まるまで
const TEXT_GLITCH = 450; // 最後の文字のノイズが収まるまで
const TAIL = 250; // 落ち着いてから終わるまで

// 最初のタイピング：TYPE_START から 1 文字ずつ出して、打ち終わったら HOLD だけ見せてから消す
const TYPING_TEXT = 'はやく寝ろ';
const TYPE_START = 300;
const TYPE_INTERVAL = 150;
const TYPE_HOLD = 450;
const TYPE_OUT = 350; // 打ち終わった文字がグリッチで消えるまで
const INTRO = TYPE_START + TYPING_TEXT.length * TYPE_INTERVAL + TYPE_HOLD + TYPE_OUT; // ここからキャラが出始める

// ALL.psd のフォルダ順（奥 → 手前）。重なり順はこれで固定し、登場順だけランダムにする
const LAYER_ORDER = [
  'retoro', 'zen', 'umu', 'ane', 'chiwa', 'imo', 'takei', 'kyomu',
  'han', 'mike', 'shigure', 'yupi', 'ami', 'sayu', 'fran', 'yoro',
] as const;
type CharId = (typeof LAYER_ORDER)[number];

// 文字だけの画像（ALL.psd の「フォルダー 2」を書き出したもの）。PSD の left 0 / top 16 / 幅 1234 を ×0.625
const TEXT_POSITION = { left: 0, top: 10, width: 771.25, height: 'auto' } as const;

// キャラが全員落ち着いてから一拍（BEAT）おいて、文字が入る
const BEAT = 450;
const TEXT_START = INTRO + (LAYER_ORDER.length - 1) * STAGGER + CHAR_GLITCH + BEAT;
const DONE = TEXT_START + TEXT_GLITCH + TAIL;

type Channel = 'r' | 'g' | 'b';
const CHANNELS: Channel[] = ['r', 'g', 'b'];
// 自分の色以外は 1（白）にして、乗算で重ねると元の色に戻るようにする
const CHANNEL_MATRIX: Record<Channel, string> = {
  r: '1 0 0 0 0  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0',
  g: '0 0 0 0 1  0 1 0 0 0  0 0 0 0 1  0 0 0 1 0',
  b: '0 0 0 0 1  0 0 0 0 1  0 0 1 0 0  0 0 0 1 0',
};

interface Block {
  top: number; // 絵の高さに対する %
  height: number; // %
  dx: number; // px
  channel: Channel | null;
}

// 1 枚の絵の、ある 1 コマのずれ方。null なら非表示、power 0 ならそのまま
interface Glitch {
  shift: Record<Channel, { x: number; y: number }>;
  jump: number;
  blocks: Block[];
  power: number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

// strength: ずれの最大量（px）。キャラは小さめ、最後の文字は大きめ
const makeGlitch = (power: number, strength: number): Glitch | null => {
  if (power <= 0) return { shift: { r: { x: 0, y: 0 }, g: { x: 0, y: 0 }, b: { x: 0, y: 0 } }, jump: 0, blocks: [], power: 0 };
  if (Math.random() < 0.12 * power) return null; // たまに 1 コマ消える
  const amount = strength * power;
  const shift = (sign: number) => ({ x: sign * amount * rand(0.5, 1), y: rand(-0.25, 0.25) * amount });
  return {
    shift: { r: shift(-1), g: { x: 0, y: 0 }, b: shift(1) },
    jump: Math.random() < 0.3 * power ? rand(-1.5, 1.5) * amount : 0,
    blocks: Array.from({ length: Math.round(rand(2, 8) * power) }, () => ({
      top: rand(0, 100),
      height: rand(1, 12) * Math.max(power, 0.3),
      dx: rand(-4, 4) * amount,
      channel: Math.random() < 0.6 ? CHANNELS[Math.floor(Math.random() * 3)] : null,
    })),
    power,
  };
};

// 登場前は非表示（null）、登場後は duration かけてノイズが弱まる
const glitchAt = (elapsed: number, start: number, duration: number, strength: number) => {
  if (elapsed < start) return null;
  const t = Math.min(1, (elapsed - start) / duration);
  return makeGlitch((1 - t) ** 1.6, strength);
};

interface Frame {
  chars: Partial<Record<CharId, Glitch | null>>;
  text: Glitch | null;
  typing: Typing | null; // null ならタイピングの文字を消す
}

// タイピングの文字の 1 コマ分。out があればグリッチで消えている最中
interface Typing {
  count: number;
  out: { visible: boolean; split: number; jump: number; slices: { top: number; height: number; dx: number }[] } | null;
}

const makeTyping = (elapsed: number): Typing | null => {
  if (elapsed >= INTRO) return null;
  if (elapsed < TYPE_START) return { count: 0, out: null };
  const count = Math.min(TYPING_TEXT.length, Math.floor((elapsed - TYPE_START) / TYPE_INTERVAL) + 1);
  const outStart = INTRO - TYPE_OUT;
  if (elapsed < outStart) return { count, out: null };
  // 消える直前ほど激しく揺れて、ちらつきも増える
  const power = 0.3 + 0.7 * ((elapsed - outStart) / TYPE_OUT);
  return {
    count,
    out: {
      visible: Math.random() > 0.35 * power,
      split: rand(4, 12) * power,
      jump: Math.random() < 0.5 ? rand(-20, 20) * power : 0,
      slices: Array.from({ length: Math.round(rand(1, 4)) }, () => {
        const top = rand(0, 90);
        return { top, height: rand(8, 30), dx: rand(-50, 50) * power };
      }),
    },
  };
};

// 赤とシアンにずらした影で、文字の色収差を出す
const splitShadow = (px: number) => `${-px}px 0 rgba(255,0,80,0.85), ${px}px 0 rgba(0,220,255,0.85)`;

const shuffle = <T,>(items: readonly T[]) => [...items].sort(() => Math.random() - 0.5);

// ノイズのかかった 1 枚の絵。style で位置と大きさを決める
const GlitchImage: React.FC<{ src: string; glitch: Glitch | null; style: React.CSSProperties }> = ({
  src,
  glitch,
  style,
}) => {
  if (!glitch) return null;
  // ノイズが収まったら素の画像だけ出す（トップ画面と完全に同じ見た目にする）
  if (glitch.power === 0) return <img src={src} alt="" className="absolute max-w-none" style={style} />;
  return (
    <div className="absolute isolate" style={{ ...style, translate: `${glitch.jump}px 0` }}>
      {CHANNELS.map((c) => (
        <img
          key={c}
          src={src}
          alt=""
          // G はずらさないので、これで外枠の高さを決める（キャラ画像は高さを指定していないため）
          className={`${c === 'g' ? 'relative block w-full h-auto' : 'absolute inset-0 w-full h-full'} max-w-none mix-blend-multiply`}
          style={{ filter: `url(#opening-${c})`, translate: `${glitch.shift[c].x}px ${glitch.shift[c].y}px` }}
        />
      ))}
      {glitch.blocks.map((block, i) => (
        <img
          key={i}
          src={src}
          alt=""
          className="absolute inset-0 w-full h-full max-w-none"
          style={{
            clipPath: `inset(${block.top}% 0 ${Math.max(0, 100 - block.top - block.height)}% 0)`,
            translate: `${block.dx}px 0`,
            filter: block.channel ? `url(#opening-${block.channel})` : undefined,
          }}
        />
      ))}
    </div>
  );
};

// 最初のタイピング（点滅するカーソル付き）。out の間は色収差・横ずれ・帯ずれ・ちらつきで乱れる
const TypingText: React.FC<{ typing: Typing }> = ({ typing }) => {
  const { count, out } = typing;
  if (out && !out.visible) return null;
  return (
    <div className="absolute top-[47%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[30px] font-bold whitespace-nowrap">
      <p
        className="relative"
        style={out ? { textShadow: splitShadow(out.split), translate: `${out.jump}px 0` } : undefined}
      >
        {TYPING_TEXT.slice(0, count)}
        <span className={out ? 'invisible' : 'animate-[blink_0.8s_steps(1)_infinite]'}>|</span>
      </p>
      {out?.slices.map((slice, i) => (
        <p
          key={i}
          className="absolute inset-0 bg-white"
          style={{
            clipPath: `inset(${slice.top}% 0 ${Math.max(0, 100 - slice.top - slice.height)}% 0)`,
            translate: `${slice.dx}px 0`,
            textShadow: splitShadow(out.split * 1.5),
          }}
        >
          {TYPING_TEXT}
        </p>
      ))}
    </div>
  );
};

interface OpeningProps {
  onFinish: () => void;
}

export const GlitchOpening: React.FC<OpeningProps> = ({ onFinish }) => {
  const stageScale = useStageScale();
  const appearOrder = useMemo(() => shuffle(LAYER_ORDER), []);
  const [frame, setFrame] = useState<Frame>({ chars: {}, text: null, typing: { count: 0, out: null } });

  useEffect(() => {
    const startedAt = performance.now();
    const timer = setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const chars: Frame['chars'] = {};
      appearOrder.forEach((id, i) => {
        chars[id] = glitchAt(elapsed, INTRO + i * STAGGER, CHAR_GLITCH, 14);
      });
      setFrame({ chars, text: glitchAt(elapsed, TEXT_START, TEXT_GLITCH, 40), typing: makeTyping(elapsed) });
    }, TICK);
    const done = setTimeout(onFinish, DONE);
    return () => {
      clearInterval(timer);
      clearTimeout(done);
    };
  }, [appearOrder, onFinish]);

  return (
    // クリックでスキップ。絵はトップ画面と同じ位置・大きさに置き、終わった瞬間に入れ替わっても動かないようにする
    <div
      className="fixed inset-0 z-[200] overflow-hidden bg-white cursor-pointer flex items-center justify-center"
      onClick={onFinish}
    >
      <svg className="absolute w-0 h-0" aria-hidden>
        {CHANNELS.map((c) => (
          <filter key={c} id={`opening-${c}`} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={CHANNEL_MATRIX[c]} />
          </filter>
        ))}
      </svg>

      {/* 最初のタイピング。打ち終わると色収差と帯ずれで乱れて消える */}
      {frame.typing && <TypingText typing={frame.typing} />}

      <div className="relative w-[800px] h-[800px] shrink-0" style={{ scale: stageScale }}>
        {/* 最後に、文字だけがノイズで入る。PSD と同じくキャラの奥に置くので、キャラは揺れない */}
        <GlitchImage src="/img/opening/text.png" glitch={frame.text} style={TEXT_POSITION} />

        {LAYER_ORDER.map((id) => {
          const pos = memberImagePositions[id];
          return (
            <GlitchImage
              key={id}
              src={`/img/overlay/${id}.png`}
              glitch={frame.chars[id] ?? null}
              style={{ left: pos.x, top: pos.y, width: pos.width, height: 'auto' }}
            />
          );
        })}
      </div>
    </div>
  );
};
