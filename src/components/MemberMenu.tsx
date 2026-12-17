import { members, memberIds } from '../data/members';

interface MemberMenuProps {
  // ハイライト中のメンバー。名前だけでなく、絵の上のキャラにカーソルを合わせたときも光らせるため外から受け取る
  hoveredMember: string | null;
  onMemberHover: (memberId: string | null) => void;
  onMemberClick?: (memberId: string) => void;
}

export const MemberMenu: React.FC<MemberMenuProps> = ({ hoveredMember, onMemberHover, onMemberClick }) => (
  <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-auto">
    <div className="flex flex-col gap-4">
      {memberIds.map((id) => {
        const member = members[id];
        const isHovered = hoveredMember === id;

        // tagColorを使って文字色を決定（既存のデータを活用）
        const textColor = member.tagColor === 'black' ? 'text-black' : 'text-white';

        return (
          <button
            key={id}
            className="relative block text-left"
            onMouseEnter={() => onMemberHover(id)}
            onMouseLeave={() => onMemberHover(null)}
            onClick={() => onMemberClick?.(id)}
          >
            {/* 背景（固定） */}
            <div
              className={`absolute -inset-x-3.5 -inset-y-1 rounded-full transition-opacity duration-300 ${
                isHovered ? 'opacity-90' : 'opacity-0'
              }`}
              style={{
                background: member.color
              }}
            />

            {/* テキスト（動く） */}
            <span
              className={`relative block text-base transition-all duration-300 ${
                isHovered ? `translate-x-2 ${textColor}` : 'translate-x-0 text-black'
              }`}
            >
              {member.name}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
