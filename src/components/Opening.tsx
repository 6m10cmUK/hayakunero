import { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate, type MotionValue } from 'framer-motion';
import { useStageScale } from '../hooks/useViewport';

// 旧サイト（backup_jquery/js/index.js）のオープニングを再現
// 1.0s 文字のタイピング → 4.0s 円が広がる → 4.5s 黒い三角 → 4.8s 集合絵入りの三角 → 6.8s 終了
//
// 旧サイトは図形の width/height を毎フレーム変えて中身を中央寄せしていたため、
// 端数の丸めで絵がガタガタ揺れていた。ここでは各レイヤーを画面いっぱいに固定し、
// clip-path（見える範囲）だけを広げることで、絵も図形の中心も一切動かさない。
const TEXT = 'はやく寝ろ';
const TIMING = { typing: 1000, expand: 4000, done: 6800 };
const SWING = [0.37, 0, 0.63, 1] as const; // jQuery の swing に近いイージング
const CIRCLE_RADIUS = 2500;
const TRIANGLE = { width: 3464, height: 3000 }; // 正三角形（高さ = 幅 × √3/2）

// 0→1 の進み具合を、expand になってから delay 秒後に 2 秒かけて進める
const useProgress = (active: boolean, delay: number) => {
  const progress = useMotionValue(0);
  useEffect(() => {
    if (!active) return;
    const controls = animate(progress, 1, { duration: 2, delay, ease: SWING });
    return () => controls.stop();
  }, [active, delay, progress]);
  return progress;
};

// 画面中央を中心に、幅 W・高さ H の上向き三角形で切り抜く
const useTriangleClip = (progress: MotionValue<number>) =>
  useTransform(progress, (v) => {
    const w = (TRIANGLE.width * v) / 2;
    const h = (TRIANGLE.height * v) / 2;
    return `polygon(50% calc(50% - ${h}px), calc(50% - ${w}px) calc(50% + ${h}px), calc(50% + ${w}px) calc(50% + ${h}px))`;
  });

const useCircleClip = (progress: MotionValue<number>, inset = 0) =>
  useTransform(progress, (v) => `circle(${Math.max(0, CIRCLE_RADIUS * v - inset)}px at 50% 50%)`);

interface OpeningProps {
  onFinish: () => void;
}

export const Opening: React.FC<OpeningProps> = ({ onFinish }) => {
  const [phase, setPhase] = useState<'wait' | 'typing' | 'expand'>('wait');
  const expanding = phase === 'expand';
  const stageScale = useStageScale();

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('typing'), TIMING.typing),
      setTimeout(() => setPhase('expand'), TIMING.expand),
      setTimeout(onFinish, TIMING.done),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onFinish]);

  const circle = useProgress(expanding, 0);
  const blackTriangle = useProgress(expanding, 0.5);
  const imageTriangle = useProgress(expanding, 0.8);

  const circleBorderClip = useCircleClip(circle);
  const circleFillClip = useCircleClip(circle, 2); // 内側を 2px 小さくして黒い縁にする
  const blackTriangleClip = useTriangleClip(blackTriangle);
  const imageTriangleClip = useTriangleClip(imageTriangle);

  return (
    // クリックでスキップ
    <div className="fixed inset-0 z-[200] overflow-hidden bg-white cursor-pointer" onClick={onFinish}>
      {/* タイピング文字 */}
      {phase !== 'wait' && (
        <p className="absolute top-[47%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[30px] font-bold whitespace-nowrap">
          {TEXT.split('').map((char, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.2, duration: 0.2 }}
            >
              {char}
            </motion.span>
          ))}
          <motion.span
            animate={{ opacity: [0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            |
          </motion.span>
        </p>
      )}

      {/* 白い円（黒い縁） */}
      <motion.div className="absolute inset-0 bg-black" style={{ clipPath: circleBorderClip }} />
      <motion.div className="absolute inset-0 bg-white" style={{ clipPath: circleFillClip }} />

      {/* 黒い三角 */}
      <motion.div className="absolute inset-0 bg-black" style={{ clipPath: blackTriangleClip }} />

      {/* 集合絵の三角：絵はトップ画面と同じ位置に固定し、見える範囲だけ広げる */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center bg-white"
        style={{ clipPath: imageTriangleClip }}
      >
        <div className="relative w-[800px] h-[800px] shrink-0" style={{ scale: stageScale }}>
          <img src="/img/ALL.jpeg" alt="" className="w-full h-full" />
        </div>
      </motion.div>
    </div>
  );
};
