// 旧サイトと同じく、右上にバージョン表記、右下にクレジットを出す
export const VERSION = 'ver 0.2.0β';

// 旧サイトのメニュー文字と同じ白いふち取り
const glow =
  '[text-shadow:3px_3px_3px_white,-3px_-3px_3px_white,-3px_3px_3px_white,3px_-3px_3px_white,3px_0_3px_white,-3px_0_3px_white,0_3px_3px_white,0_-3px_3px_white]';

// オープニング中も表示する
export const Version: React.FC = () => (
  <p className="fixed top-0 right-0 mx-[5px] text-[10px] text-black z-[300] pointer-events-none">{VERSION}</p>
);

// オープニング後、メニューと一緒に出す
export const Credits: React.FC = () => (
  <div
    className={`fixed right-[50px] bottom-[max(10px,calc(50%-370px))] text-right text-[15px] font-['M_PLUS_Rounded_1c',sans-serif] z-20 ${glow} max-[780px]:right-6 max-[780px]:bottom-6 max-[780px]:text-[13px] max-[780px]:leading-[19px] max-[780px]:space-y-[13px]`}
  >
    <p>illustration: 白湯丸太</p>
    <p>Design &amp; Coding: 木林ユピテル</p>
  </div>
);
