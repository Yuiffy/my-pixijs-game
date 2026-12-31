// Keep the original six indices for old saves. Street effects belong to a
// specific drop, while unlocks only grant the corresponding base model.
export const cutters = 6;
export const parasol = 7;
export const anchor = 8;
export const signature = (n: number) => Number.isInteger(n) && n >= cutters && n <= anchor;
export const paired = (n: number) => n === 5 || n === cutters;
export const twoHanded = (n: number) => n === 1 || n === 4 || n === anchor;
export const availableWeapon = (s: { unlock: number[] }, n: number) => s.unlock.includes(n);
export const looks = ['饼干人', '獭獭栞人', '脆鲨人'];
export const frames = ['男主角', '女主角'];
export const shirts = ['短夹克', '连帽卫衣'];
export const suits = ['经典直筒', '阔腿工装', '学院百褶'];
export const coats = [
  ['原色', '#344261'],
  ['潮汐', '#279995'],
  ['蔷薇', '#cb567a'],
  ['奶茶', '#deaf7a'],
  ['霓虹', '#9259d6'],
];
export const neon = coats.length - 1;
export const missingGear = (s: { unlock: number[] }) => [cutters, parasol, anchor].filter((n) => !availableWeapon(s, n));
export const signatureRole = (role: string) => (role === 'sui' || role.startsWith('sui-') ? cutters : role === 'shiori' ? parasol : role === 'nana' ? anchor : null);
export const collections = [
  { name: '岁己', role: 'sui', detail: '短刃双持', color: '#ff9abc' },
  { name: '栞栞', role: 'shiori', detail: '开伞防守', color: '#8eece1' },
  { name: '海子姐', role: 'nana', detail: '牵引重击', color: '#79cbff' },
] as const;
