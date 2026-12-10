import { useSyncExternalStore } from 'react';

// 旧サイトの sp_style.css と同じ切り替え幅
export const MOBILE_MAX_WIDTH = 780;

// 集合絵（800x800px 基準）を画面に収める倍率。メンバー画像も同じ倍率で縮めるので位置がずれない
export const STAGE_SIZE = 800;

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
};

// innerWidth はスクロールバーやはみ出しを含むので、実際の表示幅（clientWidth/Height）を使う
const viewport = () => document.documentElement;

const getStageScale = () =>
  Math.min(1, (viewport().clientWidth * 0.9) / STAGE_SIZE, (viewport().clientHeight * 0.9) / STAGE_SIZE);

export const useStageScale = () => useSyncExternalStore(subscribe, getStageScale);

export const useIsMobile = () =>
  useSyncExternalStore(subscribe, () => viewport().clientWidth <= MOBILE_MAX_WIDTH);
