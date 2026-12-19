import {
  AccessoryItem,
  DailyPace,
  MascotId,
  MascotInfo,
  SeasonId,
  StickerItem,
  SubjectId,
  ThemeId,
  ThemeInfo,
} from '../types/game';

export const HERO_ISLAND_IMAGE = '/src/assets/images/hero_knowledge_island_1797670609729.jpg';
export const HERO_BE_CUA_IMAGE = '/src/assets/images/hero_be_cua_beach_1797672544116.jpg';
export const STUDY_DESK_IMAGE = '/src/assets/images/study_desk_vignette_1797670611268.jpg';

export const MASCOTS: Record<MascotId, MascotInfo> = {
  be_cua: {
    id: 'be_cua',
    name: 'Bé Cua',
    title: 'Bạn nhỏ mê biển xanh & khám phá',
    personality: 'Vui tính, ấm áp, luôn vỗ hai càng cổ vũ mỗi khi con hoàn thành bài.',
    image: '/src/assets/images/mascot_be_cua_1797672542762.jpg',
    fallbackColor: '#ea580c',
    cheers: [
      'Tuyệt quá {name} ơi! Hai càng vỗ bốp bốp khen con!',
      'Đúng rồi! {name} giỏi chẳng kém thợ lặn tìm ngọc đâu!',
      'Hoan hô {name}! Biển xanh sáng thêm một ngôi sao rồi!',
    ],
    hints: [
      'Bình tĩnh nha {name}, mình cùng mở vỏ sò gợi ý nhé:',
      'Không sao đâu {name}, thử nhìn mẹo nhỏ của Cua Nhỏ nè:',
    ],
  },
  soc_nau: {
    id: 'soc_nau',
    name: 'Sóc Nâu',
    title: 'Bạn chăm đọc & thích đếm hạt',
    personality: 'Ấm áp, kiên nhẫn, hay nhắc bé kiểm tra lại phép tính cẩn thận.',
    image: '/src/assets/images/mascot_soc_nau_1797670606482.jpg',
    fallbackColor: '#92400e',
    cheers: [
      'Tuyệt lắm {name} ơi! Hạt dẻ tri thức lại đầy thêm rồi!',
      'Đúng rồi {name}! Sóc Nâu vỗ tay khen bé chăm chỉ!',
      'Xuất sắc! {name} tinh mắt chẳng thua gì kính tròn của Sóc đâu!',
    ],
    hints: [
      'Mình thử đọc chậm lại cùng Sóc nhé!',
      'Không sao đâu {name}, thử nhìn gợi ý này xem sao:',
    ],
  },
  tho_trang: {
    id: 'tho_trang',
    name: 'Thỏ Trắng',
    title: 'Bạn năng động & mê tiếng Anh',
    personality: 'Vui tươi, luôn cổ vũ bé mỗi khi thử sức câu hỏi mới.',
    image: '/src/assets/images/mascot_tho_trang_1797670609728.jpg',
    fallbackColor: '#0369a1',
    cheers: [
      'Hay quá {name} ơi! Nhảy một bước thật cao nào!',
      'Chuẩn rồi! {name} giỏi ghê luôn!',
      'Thỏ Trắng rất tự hào về {name} hôm nay!',
    ],
    hints: [
      'Đừng vội nhé {name}, Thỏ có một mẹo nhỏ cho bé nè:',
      'Mình cùng nghe lại hoặc đọc kỹ từng chữ nha!',
    ],
  },
  sao_dao: {
    id: 'sao_dao',
    name: 'Sáo Đào',
    title: 'Bạn yêu âm vần & ca hát',
    personality: 'Ngọt ngào, giúp bé nhớ vần Tiếng Việt và phát âm Tiếng Anh tự nhiên.',
    image: '/src/assets/images/mascot_sao_dao_1797670609346.jpg',
    fallbackColor: '#be123c',
    cheers: [
      'Li lí li! Chúc mừng {name} trả lời đúng rồi!',
      'Giọng đọc của {name} hôm nay tươi vui quá chừng!',
      'Đẹp như nốt nhạc xuân! Cố lên tiếp nha {name}!',
    ],
    hints: [
      'Bấm nút Nghe đọc thử xem vần nào êm tai nhất nhé {name}:',
      'Sáo Đào thì thầm gợi ý nhỏ cho {name} đây:',
    ],
  },
  rua_nho: {
    id: 'rua_nho',
    name: 'Rùa Nhỏ',
    title: 'Bạn thông thái & đi chắc từng bước',
    personality: 'Bình tĩnh, không vội vàng, rất hợp với bé cần nhịp học nhẹ nhàng.',
    image: '/src/assets/images/mascot_rua_nho_1797670609589.jpg',
    fallbackColor: '#15803d',
    cheers: [
      'Chậm mà chắc — đúng phong cách của {name} rồi!',
      'Tuyệt vời! Từng bước nhỏ sẽ đưa {name} đi thật xa!',
      'Rùa Nhỏ cất thêm một trang sách đẹp cho {name} nhé!',
    ],
    hints: [
      'Thư giãn và nghĩ từ từ thôi {name}, mình xem gợi ý nha:',
      'Không cần vội đâu, cùng Rùa đếm lại từng bước nhé:',
    ],
  },
};

export const MASCOT_LIST: MascotInfo[] = Object.values(MASCOTS);

export const THEMES: Record<ThemeId, ThemeInfo> = {
  bamboo: {
    id: 'bamboo',
    name: 'Rừng Tre',
    description: 'Xanh lá dịu mắt, bình yên như vườn cây buổi sớm.',
    accentHex: '#15803d',
    softHex: '#eaf7ee',
    swatchClass: 'bg-emerald-700',
  },
  lagoon: {
    id: 'lagoon',
    name: 'Biển Của Cua',
    description: 'Xanh trong như vịnh biển, dịu mắt và tràn đầy năng lượng.',
    accentHex: '#0284c7',
    softHex: '#e6f4fd',
    swatchClass: 'bg-sky-600',
  },
  sun: {
    id: 'sun',
    name: 'Nắng Vàng',
    description: 'Ấm áp như mùa lúa chín và hoa cúc thu.',
    accentHex: '#b45309',
    softHex: '#fdf4e3',
    swatchClass: 'bg-amber-700',
  },
  blossom: {
    id: 'blossom',
    name: 'Hoa Đào',
    description: 'Tươi tắn, nhẹ nhàng như sắc xuân khai hội.',
    accentHex: '#be185d',
    softHex: '#fcecf3',
    swatchClass: 'bg-pink-700',
  },
};

export const THEME_LIST: ThemeInfo[] = Object.values(THEMES);

export const SUBJECT_META: Record<
  SubjectId,
  { id: SubjectId; name: string; shortName: string; bookName: string; colorHex: string; softBg: string }
> = {
  vietnamese: {
    id: 'vietnamese',
    name: 'Tiếng Việt',
    shortName: 'Tiếng Việt',
    bookName: 'Tiếng Việt — Kết nối tri thức',
    colorHex: '#c2410c',
    softBg: '#fff1e7',
  },
  math: {
    id: 'math',
    name: 'Toán',
    shortName: 'Toán',
    bookName: 'Toán — Kết nối tri thức',
    colorHex: '#0369a1',
    softBg: '#e7f3fc',
  },
  english: {
    id: 'english',
    name: 'Tiếng Anh',
    shortName: 'Tiếng Anh',
    bookName: 'Tiếng Anh — Global Success',
    colorHex: '#b45309',
    softBg: '#fef5e2',
  },
};

export const SEASON_META: Record<
  SeasonId,
  { id: SeasonId; name: string; subtitle: string; weeksLabel: string; semester: 1 | 2; accentHex: string; softHex: string }
> = {
  spring_start: {
    id: 'spring_start',
    name: 'Chặng 1: Mùa Khai Trường',
    subtitle: 'Làm quen âm vần, số đếm và lời chào đầu năm',
    weeksLabel: 'Tuần 1 – 9',
    semester: 1,
    accentHex: '#15803d',
    softHex: '#eaf7ee',
  },
  seed_grow: {
    id: 'seed_grow',
    name: 'Chặng 2: Mùa Gieo Hạt',
    subtitle: 'Mở rộng vốn từ, cộng trừ vững vàng và ôn tập học kỳ 1',
    weeksLabel: 'Tuần 10 – 18',
    semester: 1,
    accentHex: '#0369a1',
    softHex: '#e8f4fc',
  },
  bloom_high: {
    id: 'bloom_high',
    name: 'Chặng 3: Mùa Vươn Cao',
    subtitle: 'Đọc hiểu dài hơn, đo lường và giao tiếp đời sống',
    weeksLabel: 'Tuần 19 – 27',
    semester: 2,
    accentHex: '#be185d',
    softHex: '#fcecf3',
  },
  golden_harvest: {
    id: 'golden_harvest',
    name: 'Chặng 4: Mùa Gặt Vàng',
    subtitle: 'Tổng hợp kiến thức, kể chuyện hay và ôn tập cuối năm',
    weeksLabel: 'Tuần 28 – 35',
    semester: 2,
    accentHex: '#b45309',
    softHex: '#fdf4e3',
  },
};

export const PACE_META: Record<DailyPace, { label: string; questionCount: number; minutesLabel: string; desc: string }> = {
  gentle: {
    label: 'Nhẹ nhàng',
    questionCount: 5,
    minutesLabel: 'Khoảng 5 phút/ngày',
    desc: 'Phù hợp bé mới bắt đầu, giữ hứng thú nhẹ nhàng.',
  },
  balanced: {
    label: 'Vừa sức',
    questionCount: 8,
    minutesLabel: 'Khoảng 8–10 phút/ngày',
    desc: 'Cân bằng cả 3 môn Tiếng Việt, Toán và Tiếng Anh.',
  },
  challenge: {
    label: 'Thử thách',
    questionCount: 12,
    minutesLabel: 'Khoảng 12–15 phút/ngày',
    desc: 'Thêm câu xếp từ và ôn lại nhanh các phần hay nhầm.',
  },
};

export const ACCESSORIES: AccessoryItem[] = [
  {
    id: 'non_la',
    name: 'Nón lá nhỏ',
    cost: 0,
    description: 'Món quà chào mừng khi bé vào vườn tri thức.',
    badgeColor: '#b45309',
    iconKey: 'non_la',
  },
  {
    id: 'star_pin',
    name: 'Huy hiệu Sao sáng',
    cost: 15,
    description: 'Dành cho bé chăm chỉ hoàn thành những bài đầu tiên.',
    badgeColor: '#d97706',
    iconKey: 'star',
  },
  {
    id: 'lotus_flower',
    name: 'Bông hoa sen hồng',
    cost: 25,
    description: 'Cài lên góc ảnh bạn đồng hành thật duyên dáng.',
    badgeColor: '#be185d',
    iconKey: 'flower',
  },
  {
    id: 'reading_glasses',
    name: 'Kính thông thái',
    cost: 40,
    description: 'Tặng riêng cho bạn nhỏ ham đọc sách mỗi tối.',
    badgeColor: '#0369a1',
    iconKey: 'glasses',
  },
  {
    id: 'lantern_gold',
    name: 'Đèn lồng trung thu',
    cost: 60,
    description: 'Thắp sáng góc vườn học tập trong mùa thu vàng.',
    badgeColor: '#c2410c',
    iconKey: 'lantern',
  },
  {
    id: 'golden_crown',
    name: 'Vương miện Mùa Gặt',
    cost: 90,
    description: 'Phần thưởng cao quý cho bé kiên trì suốt năm học.',
    badgeColor: '#ca8a04',
    iconKey: 'crown',
  },
];

export const STICKERS: StickerItem[] = [
  {
    id: 'first_sprout',
    name: 'Chồi non đầu tiên',
    season: 'spring_start',
    description: 'Hoàn thành bài luyện tập đầu tiên trong năm học.',
    conditionLabel: '1 bài học',
    color: '#15803d',
    iconKey: 'sprout',
  },
  {
    id: 'vn_reader',
    name: 'Bạn nhỏ mê chữ',
    season: 'spring_start',
    description: 'Trả lời đúng từ 5 câu Tiếng Việt trở lên.',
    conditionLabel: '5 câu Tiếng Việt đúng',
    color: '#c2410c',
    iconKey: 'book',
  },
  {
    id: 'math_counter',
    name: 'Bàn tính vui',
    season: 'spring_start',
    description: 'Trả lời đúng từ 5 câu Toán trở lên.',
    conditionLabel: '5 câu Toán đúng',
    color: '#0369a1',
    iconKey: 'abacus',
  },
  {
    id: 'eng_hello',
    name: 'Người bạn thế giới',
    season: 'seed_grow',
    description: 'Trả lời đúng từ 5 câu Tiếng Anh trở lên.',
    conditionLabel: '5 câu Tiếng Anh đúng',
    color: '#b45309',
    iconKey: 'globe',
  },
  {
    id: 'streak_3',
    name: 'Ngọn lửa 3 ngày',
    season: 'seed_grow',
    description: 'Duy trì thói quen học 3 ngày liên tiếp.',
    conditionLabel: 'Chuỗi 3 ngày',
    color: '#ea580c',
    iconKey: 'flame',
  },
  {
    id: 'stars_10',
    name: 'Mười ngôi sao sáng',
    season: 'seed_grow',
    description: 'Tích luỹ đủ 10 sao trên hành trình học.',
    conditionLabel: '10 sao',
    color: '#ca8a04',
    iconKey: 'sun',
  },
  {
    id: 'lotus_bloom',
    name: 'Ao sen nở hoa',
    season: 'bloom_high',
    description: 'Hoàn thành 3 tuần học bất kỳ từ 2 sao trở lên.',
    conditionLabel: '3 tuần đạt 2+ sao',
    color: '#be185d',
    iconKey: 'lotus',
  },
  {
    id: 'streak_7',
    name: 'Cây tre kiên cường',
    season: 'bloom_high',
    description: 'Học đều đặn 7 ngày liên tiếp cùng bạn đồng hành.',
    conditionLabel: 'Chuỗi 7 ngày',
    color: '#0f766e',
    iconKey: 'music',
  },
  {
    id: 'stars_30',
    name: 'Khu vườn rực nắng',
    season: 'bloom_high',
    description: 'Thu thập được 30 ngôi sao tri thức.',
    conditionLabel: '30 sao',
    color: '#0284c7',
    iconKey: 'bird',
  },
  {
    id: 'autumn_lantern',
    name: 'Đêm rằm phá cỗ',
    season: 'golden_harvest',
    description: 'Hoàn thành một tuần ôn tập học kỳ.',
    conditionLabel: 'Ôn tập HK1 / HK2',
    color: '#dc2626',
    iconKey: 'lantern',
  },
  {
    id: 'rice_harvest',
    name: 'Bông lúa vàng óng',
    season: 'golden_harvest',
    description: 'Trả lời đúng từ 15 câu ở mỗi môn học.',
    conditionLabel: 'Đều cả 3 môn',
    color: '#b45309',
    iconKey: 'rice',
  },
  {
    id: 'year_champion',
    name: 'Nhà thám hiểm cả năm',
    season: 'golden_harvest',
    description: 'Thu thập đủ 60 sao trên bản đồ Vườn Tri Thức.',
    conditionLabel: '60 sao',
    color: '#7c2d12',
    iconKey: 'trophy',
  },
];

export const GARDEN_STAGES = [
  { minStars: 0, title: 'Bãi cát mới đón nắng', description: 'Mỗi bài học nhỏ sẽ mang thêm vỏ sò đẹp về cho Bé Cua.' },
  { minStars: 6, title: 'Rạn san hô thức giấc', description: 'Những nhánh san hô hồng và vỏ ốc đã nở quanh bờ cát!' },
  { minStars: 16, title: 'Vịnh sao biển rực rỡ', description: 'Thuyền giấy đỏ và sao biển cùng bơi vào vịnh học tập.' },
  { minStars: 32, title: 'Rừng dừa rợp bóng', description: 'Nhà cây đọc sách của Bé Cua đã rợp bóng xanh mát.' },
  { minStars: 55, title: 'Đảo Bé Cua toả sáng', description: 'Cả vịnh ngọc lấp lánh đầy sao vàng và ngọc nắng!' },
];
