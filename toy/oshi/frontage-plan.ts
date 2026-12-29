// The front is addressed from the pavement. Bay zero is on the viewer's
// left, which reverses the order along a north-facing wall. Keep actual
// shops with rewards and their footprints in world.ts / tastings.ts.

export const windows = {
  post: ['鱼游小集', 'cards', 'pine', '明信片  ·  代寄'],
  tart: ['巷尾甜室', 'cream', 'milk', '手作甜点'],
  lilac: ['紫荆小裁缝', 'lilac', 'rose', '衣裳'],
  duck: ['阿叶鸭脚煲', 'grill', 'chili', '螺蛳汤底'],
  coffee: ['半日咖啡', 'lounge', 'walnut', '手冲咖啡'],
  noodle: ['老友粉', 'pot', 'pine', '酸笋  ·  锅气'],
  sour: ['酸嘢', 'pickle', 'chili', '现切现拌'],
  syrup: ['木薯糖水', 'syrup', 'pine', '手熬红糖'],
  wonton: ['鲜肉云吞', 'soup', 'chili', '现包'],
  mango: ['芒果糯米饭', 'fruit', 'gold', '椰浆'],
  rolls: ['手工卷粉', 'steam', 'pine', '石磨米浆'],
  freeze: ['阿姐炒冰', 'fruit', 'sea', '现刨水果'],
  pot: ['砂锅夜粥', 'soup', 'gold', '明火生滚'],
  bbq: ['炭烤肥牛', 'grill', 'walnut', '夜宵'],
  boil: ['牛杂汤', 'pot', 'chili', '鲜切牛杂'],
  tea: ['茉莉冰茶', 'cream', 'pine', '横州茉莉'],
  roast: ['烧卤铺', 'roast', 'chili', '叉烧  ·  脆皮鸭'],
  bamboo: ['酸笋行', 'pickle', 'walnut', '老坛腌制'],
  fruit: ['时令鲜果', 'fruit', 'gold', '芭乐  ·  沙田柚'],
  rice: ['米粉作坊', 'steam', 'sea', '鲜切粉'],
  bean: ['石磨豆浆', 'syrup', 'milk', '热饮'],
  sugar: ['马蹄糕', 'cake', 'pine', '原味  ·  椰汁'],
  flour: ['米面粮油', 'grains', 'walnut', '杂粮  ·  糯米'],
  tang: ['红豆沙', 'syrup', 'rose', '陈皮  ·  桂花'],
  breakfast: ['早早包点', 'bun', 'gold', '早点'],
  fen: ['水磨粉饺', 'steam', 'rose', '鲜肉  ·  马蹄'],
  news: ['街角书报', 'books', 'pine', '报刊  ·  杂志'],
  stitch: ['裁缝铺', 'cloth', 'wine', '改衣  ·  换拉链'],
  thread: ['棉麻布庄', 'weave', 'sea', '布匹零剪'],
  tire: ['补胎打气', 'motor', 'sea', '电动车维修'],
  tool: ['五金配件', 'tools', 'gold', '工具  ·  轴承'],
  pork: ['脆皮烧肉', 'roast', 'wine', '烧味斩料'],
  studio: ['山水印坊', 'cards', 'walnut', '照相  ·  晒印'],
  print: ['复印装订', 'books', 'sea', '图纸  ·  名片'],
  linens: ['衣裳里', 'lilac', 'wine', '小店'],
  bakes: ['手作西饼', 'cake', 'walnut', '现烤'],
  cream: ['栗子蛋糕', 'cream', 'rose', '鲜奶油'],
  cheongsam: ['旧时衣社', 'lilac', 'pine', '裙装'],
  bookstore: ['旧书铺', 'pages', 'walnut', '旧书交换'],
  keepsake: ['风物小馆', 'cards', 'milk', '手作  ·  礼物'],
  fine: ['留白花房', 'flower', 'milk', '鲜切花'],
  snack: ['糯米糍', 'bun', 'rose', '手工'],
  craft: ['夜读', 'lounge', 'sea', '茶与咖啡'],
  grill: ['烤鱼排档', 'grill', 'chili', '炭火现烤'],
  parlour: ['桂花茶室', 'teaHouse', 'pine', '茶点'],
  porridge: ['一碗粥', 'soup', 'milk', '早茶  ·  宵夜'],
  milk: ['糯香米露', 'syrup', 'sea', '手酿'],
} as const;
export type Tenant = keyof typeof windows;
export type Photo = (typeof windows)[Tenant][1] | 'entry';
export type Home = 'door' | 'gate' | 'brick' | 'tiles' | 'shutter' | 'fish';
type Front = Home | Tenant | 'original' | 'reserved' | 'counter';
type Quarter = 'goldfish' | 'morning' | 'night' | 'print' | 'yard' | 'shops' | 'park';
export const tenantKeys = Object.keys(windows) as Tenant[];

// Named streets have a small number of deliberately placed landmarks.
// An unlabelled service court doesn't turn into another shopping street.
export function districtAt(x: number, z: number): Quarter {
  if (x >= 9 && x <= 52 && z < -94) return 'goldfish';
  if (x < -92 && z > 4 && z < 85) return 'morning';
  if (x > -84 && x < -8.5 && z > 8 && z < 84.5) return 'night';
  if (z > -96 && z < -82) return 'park';
  if (x > 92 && z > -53 && z < 31) return 'print';
  if ((x < -62 && z < -8) || (x > 90 && z < -53) || z < -96 || z > 92) return 'yard';
  return 'shops';
}

const selection: Record<Quarter, Front[]> = {
  goldfish: ['craft', 'snack', 'fine', 'cream', 'linens', 'tiles', 'bookstore', 'stitch', 'door', 'bakes'],
  morning: [
    'breakfast',
    'rice',
    'fruit',
    'pork',
    'flour',
    'milk',
    'sugar',
    'bean',
    'shutter',
    'tiles',
    'gate',
    'tool',
    'thread',
    'bamboo',
    'door',
  ],
  night: [
    'bbq',
    'grill',
    'pot',
    'boil',
    'tang',
    'roast',
    'tea',
    'milk',
    'porridge',
    'parlour',
    'gate',
    'brick',
    'shutter',
    'tiles',
    'bakes',
    'door',
  ],
  park: [
    'bookstore',
    'tang',
    'stitch',
    'linens',
    'news',
    'craft',
    'cheongsam',
    'fine',
    'sugar',
    'snack',
    'bakes',
    'parlour',
    'tiles',
    'gate',
    'door',
  ],
  print: [
    'news',
    'print',
    'bookstore',
    'fen',
    'porridge',
    'studio',
    'thread',
    'tire',
    'gate',
    'tiles',
    'door',
    'shutter',
    'brick',
    'pork',
    'snack',
  ],
  yard: [
    'door',
    'brick',
    'gate',
    'shutter',
    'tiles',
    'tire',
    'tool',
    'thread',
    'bean',
    'roast',
    'breakfast',
    'news',
    'fruit',
    'stitch',
    'bookstore',
  ],
  shops: [
    'linens',
    'cream',
    'keepsake',
    'craft',
    'cheongsam',
    'bakes',
    'milk',
    'news',
    'fine',
    'snack',
    'tiles',
    'door',
    'parlour',
    'grill',
    'rice',
    'sugar',
  ],
};
// In foodBar order. Match the five counters to the shop bays immediately behind them.
export const foodBays = [
  { x: -49, z: 12.75, photo: 'pot', face: 1, width: 7.5, name: '螺蛳鸭脚煲' },
  { x: -43, z: 20.25, photo: 'soup', face: -1, width: 7.5, name: '炒田螺' },
  { x: -43, z: 35.5, photo: 'syrup', face: 1, width: 9, name: '豆腐花' },
  { x: -51, z: 24, photo: 'grill', face: 0, width: 4, name: '烤生蚝' },
  { x: -35.5, z: 31, photo: 'fruit', face: 2, width: 3, name: '酸梅汤' },
] as const;

type Address = [x: number, z: number, front: Front];
// IDs in the two original atlases. Two cropped shop windows also appear
// under new signs, so include those in the same exclusion radius.
export const florist = { x: -49, z: 20.25, id: 13 };
export const sharedPhoto = (id: number) => (id === 13 ? 'flower' : id === 10 ? 'pickle' : undefined);
export const machinery = { x: -133 - 17 / 6, z: 49 };
export const fixed: Address[] = [
  [machinery.x, machinery.z, 'reserved'],
  [7.975, -38.5, 'original'], // 灰柳饼家
  [-51, -72.5, 'reserved'],
  [33.92, -115, 'reserved'],
  [13.42, -115, 'post'],
  [20.25, -115, 'tart'],
  [27.08, -115, 'duck'],
  [40.75, -115, 'lilac'],
  [47.58, -115, 'coffee'],
  [12.5, -107, 'noodle'],
  [17.5, -107, 'sour'],
  [22.5, -107, 'syrup'],
  [27.5, -107, 'wonton'],
  [42, -107, 'mango'],
  [48, -107, 'rolls'],
  [30, -104, 'fish'],
  [39, -104, 'keepsake'],
  [30, -92, 'tea'],
  [39, -92, 'craft'],
  [13.33, -101, 'stitch'],
  [20, -101, 'bakes'],
  [26.67, -101, 'fine'],
  [42, -101, 'snack'],
  [48, -101, 'bookstore'],
  [59, -110.25, 'studio'],
  [26, -90, 'news'],
  [41, -90, 'cheongsam'],
  [-53, 20.25, 'freeze'],
  [-53, 12.75, 'tea'],
  [-53, 35.5, 'roast'],
  [-58.625, 49, 'milk'],
  [-44.75, 49, 'bakes'],
  [-38.25, 49, 'parlour'],
  [-31.75, 49, 'pot'],
  [-50.5, 40, 'studio'],
  [-35.5, 40, 'snack'],
  [-34, 35.5, 'coffee'],
  [-34, 12.75, 'parlour'],
  [-34, 20.25, 'bookstore'],
  [-38.5, 9, 'sour'],
  [florist.x, florist.z, 'original'],
  [-43, 12.75, 'tang'],
  [-37, 35.5, 'cream'],
  [-50.5, 31, 'rolls'],
  [-45.5, 31, 'bamboo'],
  [-38.5, 24, 'sugar'],
  [-121.2, 23, 'fruit'],
  [-122.45, 31, 'rice'],
  [-117.35, 31, 'roast'],
  [-105.9, 23, 'sugar'],
  [-105.2, 35, 'bamboo'],
  [-125, 35, 'bean'],
  [108, -40, 'print'],
  [108, -33.33, 'fen'],
  [108, -46.67, 'studio'],
  [124, -68, 'tool'],
  [-119, -31.83, 'news'],
  [-119, -47.17, 'door'],
  [-129, -35, 'tire'],
  [-135, -35, 'thread'],
  ...foodBays.map(({ x, z }): Address => [x, z, 'counter']),
];

export const isTenant = (key: Front): key is Tenant => Object.prototype.hasOwnProperty.call(windows, key);
export function streetPlan() {
  const byShop = new Map<Front, [number, number][]>();
  const byPhoto = new Map<Photo, [number, number][]>();
  const near = (points: [number, number][] | undefined, x: number, z: number, limit: number) => points?.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < limit * limit);
  function photoAt(x: number, z: number, photo?: Photo) {
    if (!photo) return;
    if (!byPhoto.has(photo)) byPhoto.set(photo, []);
    byPhoto.get(photo)!.push([x, z]);
  }
  const nearby = [florist];
  photoAt(florist.x, florist.z, 'flower');
  function legacy(x: number, z: number, roll: number) {
    const others = nearby.map((p) => ({ id: p.id, distance: (p.x - x) ** 2 + (p.z - z) ** 2 }));
    for (const range of [43, 32, 20, 0]) {
      for (let i = 0; i < 16; i++) {
        const id = (roll + 5 * i) % 16;
        const photo = sharedPhoto(id);
        if (photo && near(byPhoto.get(photo), x, z, 20)) continue;
        if (others.some((p) => p.id === id && p.distance < range * range)) continue;
        nearby.push({ x, z, id });
        photoAt(x, z, photo);
        return id;
      }
    }
    return roll;
  }
  function note(x: number, z: number, key: Front) {
    if (!byShop.has(key)) byShop.set(key, []);
    byShop.get(key)!.push([x, z]);
    const photo = isTenant(key) ? windows[key][1] : foodBays.find((p) => p.x === x && p.z === z)?.photo;
    photoAt(x, z, photo);
    return key;
  }
  for (const [x, z, name] of fixed) note(x, z, name);
  const choose = (x: number, z: number, width: number, hash: number): Front => {
    const anchor = fixed.find(([a, b]) => Math.abs(x - a) < 0.09 && Math.abs(z - b) < 0.09);
    if (anchor) return anchor[2];
    const area = districtAt(x, z);
    const isBack = area === 'yard' || area === 'print' || (area === 'morning' && (x > -101 || z > 47));
    if (hash % 100 < (isBack ? 16 : area === 'shops' ? 38 : 23)) return 'original';
    const menu = selection[area];
    const start = Math.floor(hash / 256) % menu.length;
    const closest = (key: Front, limit: number) => near(byShop.get(key), x, z, limit);
    // The apartment doors have a grille. They must not read as accessible
    // staircases. Prefer a wide yard wall on long blank building returns.
    for (let j = 0; j < menu.length; j++) {
      const key = menu[(start + j) % menu.length];
      if (isTenant(key)) {
        if ((isBack && hash % 5 < 2) || closest(key, 49)) continue;
        if (near(byPhoto.get(windows[key][1]), x, z, 20)) continue;
      } else if ((width > 7.5 && key === 'door') || closest(key, key === 'door' ? 22 : 13)) continue;
      return note(x, z, key);
    }
    return 'original';
  };
  return Object.assign(choose, { legacy });
}
