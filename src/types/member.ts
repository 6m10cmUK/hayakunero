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
}

export type MemberId = 
  | 'ami' | 'ane' | 'chiwa' | 'fran'
  | 'han' | 'imo' | 'kyomu' | 'mike' | 'retoro' | 'sayu'
  | 'shigure' | 'takei' | 'umu' | 'via' | 'yoro' | 'yupi' | 'zen';