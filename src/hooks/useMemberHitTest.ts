import { useCallback, useEffect, useRef } from 'react';
import { MEMBER_LAYER_ORDER, memberImagePositions } from '../data/memberPositions';

interface HitArea {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  alpha: Uint8ClampedArray; // 画像の不透明度（4 バイトおきの A 値）
  naturalWidth: number;
  naturalHeight: number;
}

// 集合絵（800x800 の座標）のある点に、どのキャラが描かれているかを返す。
// キャラごとの重ね画像の不透明な部分を当たり判定にして、手前のキャラから順に調べる。
export const useMemberHitTest = () => {
  const areas = useRef<HitArea[]>([]);

  useEffect(() => {
    let cancelled = false;
    // 手前のキャラから調べたいので、PSD の順番を逆にして読み込む
    const order = [...MEMBER_LAYER_ORDER].reverse();
    Promise.all(
      order.map(
        (id) =>
          new Promise<HitArea | null>((resolve) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              canvas.width = img.naturalWidth;
              canvas.height = img.naturalHeight;
              const ctx = canvas.getContext('2d');
              if (!ctx) return resolve(null);
              ctx.drawImage(img, 0, 0);
              const pos = memberImagePositions[id];
              resolve({
                id,
                x: pos.x,
                y: pos.y,
                width: pos.width,
                height: (pos.width * img.naturalHeight) / img.naturalWidth,
                alpha: ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight).data,
                naturalWidth: img.naturalWidth,
                naturalHeight: img.naturalHeight,
              });
            };
            img.onerror = () => resolve(null);
            img.src = `/img/overlay/${id}.png`;
          }),
      ),
    ).then((loaded) => {
      if (!cancelled) areas.current = loaded.filter((a): a is HitArea => a !== null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return useCallback((x: number, y: number): string | null => {
    for (const a of areas.current) {
      if (x < a.x || y < a.y || x >= a.x + a.width || y >= a.y + a.height) continue;
      const px = Math.floor(((x - a.x) / a.width) * a.naturalWidth);
      const py = Math.floor(((y - a.y) / a.height) * a.naturalHeight);
      if (a.alpha[(py * a.naturalWidth + px) * 4 + 3] > 32) return a.id;
    }
    return null;
  }, []);
};
