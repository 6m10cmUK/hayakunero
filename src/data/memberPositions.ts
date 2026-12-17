// ホバー用画像（/img/overlay/[id].png）の位置情報
// ALL.psd（1280x1280）の各メンバーフォルダから切り出し、800x800pxのコンテナ基準（×0.625）に換算
export const memberImagePositions = {
  ami: { x: 147.5, y: 335.625, width: 231.875 },
  ane: { x: 140.625, y: 181.875, width: 243.125 },
  chiwa: { x: 303.125, y: 68.75, width: 182.5 },
  fran: { x: 301.25, y: 403.75, width: 237.5 },
  han: { x: 366.875, y: 145, width: 270 },
  imo: { x: 19.375, y: 233.125, width: 210 },
  kyomu: { x: 442.5, y: 16.25, width: 288.125 },
  mike: { x: 564.375, y: 166.25, width: 293.75 },
  retoro: { x: 424.375, y: 9.375, width: 318.125 },
  sayu: { x: 52.5, y: 439.375, width: 230.625 },
  shigure: { x: 287.5, y: 333.125, width: 329.375 },
  takei: { x: 33.75, y: 375.625, width: 283.125 },
  umu: { x: 175, y: 29.375, width: 201.25 },
  yoro: { x: 135, y: 528.75, width: 208.75 },
  yupi: { x: 401.25, y: 376.875, width: 393.75 },
  zen: { x: 31.25, y: 13.125, width: 248.125 }
};

// ALL.psd のフォルダ順（奥 → 手前）。重なり順や、画像のどのキャラに触れているかの判定に使う
export const MEMBER_LAYER_ORDER = [
  'retoro', 'zen', 'umu', 'ane', 'chiwa', 'imo', 'takei', 'kyomu',
  'han', 'mike', 'shigure', 'yupi', 'ami', 'sayu', 'fran', 'yoro',
] as const;
