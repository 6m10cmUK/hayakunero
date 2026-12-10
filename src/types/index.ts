export interface Member {
  id: string;
  name: string;
  color: string;
  color2?: string;
  title: string;
  description: string;
  height: string;
  birthday: string;
  twitter: string;
  tags: string[];
  tagColor: 'white' | 'black';
  imagePosition?: {
    x: number;  // px単位での横位置調整
    y: number;  // px単位での縦位置調整
    scale: number; // 倍率（1が標準）
  };
}

export type MemberId = 
  | 'ami' | 'ane' | 'chiwa' | 'fran'
  | 'han' | 'imo' | 'kyomu' | 'mike' | 'retoro' | 'sayu'
  | 'shigure' | 'takei' | 'umu' | 'yoro' | 'yupi' | 'zen';