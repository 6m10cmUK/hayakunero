import { useRef } from 'react';

// 横スワイプを判定する（縦スクロールっぽい動きは無視）
const MIN_DISTANCE = 30;

export const useSwipe = (handlers: { onLeft?: () => void; onRight?: () => void }) => {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) handlers.onLeft?.();
      else handlers.onRight?.();
    },
  };
};
