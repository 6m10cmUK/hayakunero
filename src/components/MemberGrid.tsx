import { useState } from 'react';
import { motion } from 'framer-motion';
import { members, memberIds } from '../data/members';
import type { Member } from '../types';

interface MemberGridProps {
  onMemberSelect: (member: Member) => void;
}

export const MemberGrid: React.FC<MemberGridProps> = ({ onMemberSelect }) => {
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white">
      {/* 背景画像 - 画面中央に配置 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <img 
            src="/img/ALL.jpeg" 
            alt="Group photo"
            className="w-[800px] max-w-[80vw]"
          />
          
          {/* メンバー個別画像 */}
          <div className="absolute inset-0">
            {memberIds.map((id) => (
              <motion.img
                key={id}
                src={`/img/member/${id}.png`}
                alt={members[id].name}
                className={`absolute inset-0 w-full h-full object-contain ${
                  hoveredMember === id ? 'z-10' : 'z-0'
                }`}
                animate={{
                  opacity: hoveredMember === id ? 1 : 0
                }}
                transition={{ duration: 0.3 }}
              />
            ))}
            
            {/* オーバーレイ */}
            <motion.div
              className="absolute inset-0 bg-black/70 pointer-events-none"
              animate={{ opacity: hoveredMember ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* 左側メンバーリスト - アニメーションなし */}
      <div className="absolute left-5 top-1/2 -translate-y-1/2 p-5 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg z-20">
        <div className="space-y-2">
          {memberIds.map((id) => {
            const member = members[id];
            return (
              <button
                key={id}
                className="block w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors text-sm font-medium"
                onMouseEnter={() => setHoveredMember(id)}
                onMouseLeave={() => setHoveredMember(null)}
                onClick={() => onMemberSelect(member)}
              >
                {member.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};