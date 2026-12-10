import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Member } from '../types';
import { memberIds, members } from '../data/members';
import { useIsMobile } from '../hooks/useViewport';
import { useSwipe } from '../hooks/useSwipe';

interface ProfileModalProps {
  member: Member | null;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ member, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (member) {
      const index = memberIds.indexOf(member.id);
      setCurrentIndex(index);
    }
  }, [member]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!member) return;
      
      if (e.key === 'ArrowLeft') {
        navigateMember('prev');
      } else if (e.key === 'ArrowRight') {
        navigateMember('next');
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [member, currentIndex, onClose]);

  const navigateMember = (direction: 'prev' | 'next') => {
    let newIndex = currentIndex;
    if (direction === 'prev') {
      newIndex = currentIndex === 0 ? memberIds.length - 1 : currentIndex - 1;
    } else {
      newIndex = currentIndex === memberIds.length - 1 ? 0 : currentIndex + 1;
    }
    setCurrentIndex(newIndex);
  };

  // スマホ：左スワイプで次、右スワイプで前（旧サイトと同じ向き）
  const swipe = useSwipe({
    onLeft: () => navigateMember('next'),
    onRight: () => navigateMember('prev'),
  });

  const currentMember = member ? members[memberIds[currentIndex]] : null;

  if (!currentMember) return null;

  const solidColor = currentMember.color.startsWith('linear-gradient') 
    ? currentMember.color2 || '#000' 
    : currentMember.color;

  return (
    <AnimatePresence>
      {member && (
        <div key="profile" {...swipe}>
          {/* バックドロップ */}
          <motion.div
            className="fixed inset-0 backdrop-blur-md z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* モーダル本体（レイアウトは旧サイトの .profile に合わせた 1000x600 の固定ステージ）
              スマホでは旧サイトの sp_style.css と同じく、幅を画面幅（100vw）にしたステージを 0.6 倍に縮める */}
          <div className="fixed inset-0 z-50 pointer-events-none">
            <div
              className="absolute top-1/2 left-1/2 h-[600px] -translate-x-1/2 -translate-y-1/2"
              style={{ width: isMobile ? '100vw' : 1000, scale: isMobile ? 0.6 : 1 }}
            >
              {/* 背景の円：中心はステージの (中央 - 200px, 300px) */}
              <div className="absolute left-[calc(50%-200px)] top-[300px]">
                <motion.div
                  className="absolute rounded-full"
                  style={{ background: currentMember.color, x: '-50%', y: '-50%' }}
                  initial={{ width: 0, height: 0 }}
                  animate={{ width: 500, height: 500 }}
                  exit={{ width: 0, height: 0 }}
                  transition={{ duration: 0.5 }}
                />
              </div>

              {/* 立ち絵：幅850px、ステージ左上から (-150px, -200px)。スマホは左へ寄せる */}
              <motion.img
                key={`tatie-${currentMember.id}`}
                src={`/img/member/${currentMember.id}.png`}
                alt={currentMember.name}
                className="absolute top-[-200px] w-[850px] max-w-none"
                style={{
                  left: (isMobile ? -300 : -150) + (currentMember.id === 'takei' ? (isMobile ? 30 : 100) : 0),
                  filter: `drop-shadow(15px 10px 0 ${solidColor})`
                }}
                initial={{ opacity: 0, x: 150 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              />

              {/* プロフィール情報（スマホは絵の下に 1.2 倍で置く） */}
              <motion.div
                key={`desc-${currentMember.id}`}
                className="absolute w-[440px] h-[310px] px-[30px] py-[20px] bg-black/70 text-white pointer-events-auto rounded-tl-[40px] rounded-br-[40px] rounded-tr-[10px] rounded-bl-[10px]"
                style={isMobile ? { top: 350, left: 15, scale: 1.2 } : { top: 20, left: 530 }}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                {currentMember.twitter && (
                  <a
                    href={currentMember.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-[10px] right-[20px]"
                  >
                    <img src="/img/icon_twitter.png" alt="X" className="w-10" />
                  </a>
                )}

                <p className="text-[25px] font-bold">{currentMember.name}</p>
                {currentMember.title && <p className="text-[22px] font-bold">"{currentMember.title}"</p>}
                <p
                  className="mt-4 text-[15px]"
                  dangerouslySetInnerHTML={{ __html: currentMember.description }}
                />
                <p className="mt-4 text-[15px]">
                  {currentMember.height && <>身長：{currentMember.height}{'　'}</>}
                  {currentMember.birthday && <>誕生日：{currentMember.birthday}</>}
                </p>

                {/* タグ：カードのすぐ下に並べる */}
                <div className="absolute top-full left-0">
                  {currentMember.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-block px-[10px] my-[6px] mx-[3px] rounded-[12px] shadow-[0_0_5px_black]"
                      style={{
                        backgroundColor: solidColor,
                        color: currentMember.tagColor
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* ナビゲーションボタン */}
            <button
              className="absolute top-[70%] max-[780px]:top-[86%] left-[100px] hover:left-[90px] w-14 h-14 text-[40px] font-bold [text-shadow:0_0_10px_white] transition-[left] duration-500 pointer-events-auto cursor-pointer"
              onClick={() => navigateMember('prev')}
            >
              ＜
            </button>
            <button
              className="absolute top-[70%] max-[780px]:top-[86%] right-[100px] hover:right-[90px] w-14 h-14 text-[40px] font-bold [text-shadow:0_0_10px_white] transition-[right] duration-500 pointer-events-auto cursor-pointer"
              onClick={() => navigateMember('next')}
            >
              ＞
            </button>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};