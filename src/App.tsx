import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { members } from './data/members';
import { memberImagePositions } from './data/memberPositions';
import { MemberMenu } from './components/MemberMenu';
import { ProfileModal } from './components/ProfileModal';
import { GlitchOpening as Opening } from './components/GlitchOpening';
import { MobileMemberMenu } from './components/MobileMemberMenu';
import { Credits, Version } from './components/Credits';
import { STAGE_SIZE, useIsMobile, useStageScale } from './hooks/useViewport';
import { useMemberHitTest } from './hooks/useMemberHitTest';
import { useSwipe } from './hooks/useSwipe';

function App() {
  const [openingDone, setOpeningDone] = useState(false);
  const finishOpening = useCallback(() => setOpeningDone(true), []);
  const stageScale = useStageScale();
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // スマホ：右スワイプで一覧を開き、左スワイプで閉じる（プロフィール表示中はプロフィール側で処理）
  const swipe = useSwipe({
    onRight: () => setMobileMenuOpen(true),
    onLeft: () => setMobileMenuOpen(false),
  });
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const prevMemberRef = useRef<string | null>(null);
  const hitTest = useMemberHitTest();
  // カーソル位置を、縮小前の 800x800 の座標に直してから判定する
  const memberAt = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return hitTest(
      ((e.clientX - rect.left) / rect.width) * STAGE_SIZE,
      ((e.clientY - rect.top) / rect.height) * STAGE_SIZE,
    );
  };

  useEffect(() => {
    if (hoveredMember !== prevMemberRef.current) {
      // メンバーが変わったら一旦フェードアウト
      setShowOverlay(false);
      
      if (hoveredMember) {
        // 新しいメンバーの場合、少し待ってからフェードイン
        const timer = setTimeout(() => {
          setShowOverlay(true);
        }, hoveredMember && prevMemberRef.current ? 150 : 10);
        
        prevMemberRef.current = hoveredMember;
        return () => clearTimeout(timer);
      }
      
      prevMemberRef.current = null;
    }
  }, [hoveredMember]);

  return (
    <div
      className="relative w-full h-screen overflow-hidden bg-white"
      {...(isMobile && openingDone && !selectedMember ? swipe : {})}
    >
      {/* メインコンテンツ */}
      <div className="w-full h-full flex items-center justify-center">
        {/* 800x800 のまま、メンバー画像ごと同じ倍率で縮める（位置ずれ防止） */}
        {/* 絵の上のキャラにカーソルを合わせても、名前に合わせたときと同じくハイライトする。クリック（タップ）でプロフィール */}
        <div
          className={`relative w-[800px] h-[800px] shrink-0 ${hoveredMember ? 'cursor-pointer' : ''}`}
          style={{ scale: stageScale }}
          onMouseMove={(e) => !isMobile && setHoveredMember(memberAt(e))}
          onMouseLeave={() => setHoveredMember(null)}
          onClick={(e) => {
            const id = memberAt(e);
            if (id) setSelectedMember(id);
          }}
        >
          <img
            src="/img/ALL.jpeg"
            alt="Group photo"
            className="absolute inset-0 w-full h-full"
          />
          
          {/* 白いオーバーレイ（背景を薄くする） - 常に表示 */}
          <div 
            className="absolute inset-0 bg-white/50 pointer-events-none transition-opacity duration-300 ease-in-out"
            style={{
              opacity: hoveredMember ? (showOverlay ? 1 : 0) : 0
            }}
          />
          
          {/* メンバー個別画像 - 全て事前配置 */}
          {Object.keys(memberImagePositions).map((memberId) => {
            const position = memberImagePositions[memberId as keyof typeof memberImagePositions];
            const isHovered = hoveredMember === memberId;
            
            return (
              <img
                key={memberId}
                src={`/img/overlay/${memberId}.png`}
                alt={members[memberId].name}
                className="absolute transition-opacity duration-300 ease-in-out pointer-events-none"
                style={{
                  width: `${position.width}px`,
                  left: `${position.x}px`,
                  top: `${position.y}px`,
                  maxWidth: 'none',
                  filter: isHovered ? 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.9)) drop-shadow(0 0 40px rgba(255, 255, 255, 0.6))' : 'none',
                  opacity: isHovered && showOverlay ? 1 : 0
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 左側メニュー（オープニング後に左からスライドイン） */}
      {openingDone && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          {isMobile ? (
            <MobileMemberMenu
              open={mobileMenuOpen}
              onToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
              onMemberClick={setSelectedMember}
            />
          ) : (
            <MemberMenu
              hoveredMember={hoveredMember}
              onMemberHover={setHoveredMember}
              onMemberClick={setSelectedMember}
            />
          )}
          <Credits />
        </motion.div>
      )}

      {!openingDone && <Opening onFinish={finishOpening} />}
      <Version />

      {/* プロフィールモーダル */}
      <ProfileModal 
        member={selectedMember ? members[selectedMember] : null}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  );
}

export default App;