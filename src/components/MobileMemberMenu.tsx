import { members, memberIds } from '../data/members';

interface MobileMemberMenuProps {
  open: boolean;
  onToggle: () => void;
  onMemberClick: (memberId: string) => void;
}

// スマホ用メンバー一覧（旧サイトの .sp_left_menu を再現）
// 左上の「▶ member」か右スワイプで、左から半透明の一覧がスライドして出てくる
export const MobileMemberMenu: React.FC<MobileMemberMenuProps> = ({ open, onToggle, onMemberClick }) => (
  <div
    className="fixed top-0 h-full w-40 z-30 bg-black/70 backdrop-blur-[5px] text-[13px] transition-[left] duration-500 pointer-events-auto"
    style={{ left: open ? 0 : -160 }}
  >
    <button className="absolute top-[50px] -right-20 flex items-center gap-1" onClick={onToggle}>
      <span className={`inline-block transition-transform ${open ? '-rotate-90' : 'rotate-90'}`}>▲</span>
      member
    </button>

    {/* 旧サイトと同じ行間：1行 32px（文字 19px + 上下 5px + 間 3px） */}
    <div className="absolute top-1/2 -translate-y-1/2 flex flex-col gap-[3px]">
      {memberIds.map((id) => (
        <button
          key={id}
          className="block text-left text-white px-5 py-[5px] leading-[19px] rounded-[15px]"
          onClick={() => onMemberClick(id)}
        >
          {members[id].name}
        </button>
      ))}
    </div>
  </div>
);
