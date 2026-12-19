import { ChildProfile, Question, SeasonId, SubjectId } from '../types/game';
import { GRADE_1_WEEKLY_QUESTIONS } from './weeklyBank/grade1';

function seasonForWeek(week: number): SeasonId {
  if (week <= 9) return 'spring_start';
  if (week <= 18) return 'seed_grow';
  if (week <= 27) return 'bloom_high';
  return 'golden_harvest';
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* =========================================================================
   CURATED QUESTION BANK — TIẾNG VIỆT & TIẾNG ANH (KẾT NỐI TRI THỨC)
   ========================================================================= */
export const QUESTION_BANK: Question[] = [
  // ---------- LỚP 1: TIẾNG VIỆT ----------
  {
    id: 'g1_vn_1',
    grade: 1,
    subject: 'vietnamese',
    season: 'spring_start',
    weekRange: [1, 10],
    kind: 'choice',
    prompt: 'Tiếng nào có âm đầu là "b"?',
    speakText: 'Tiếng nào có âm đầu là b?',
    speakLang: 'vi-VN',
    options: ['bà', 'cá', 'la', 'gà'],
    answer: 'bà',
    hint: 'Con tìm chữ bắt đầu bằng nét thẳng và bụng tròn bên phải nhé!',
    explanation: 'Tiếng "bà" bắt đầu bằng âm b.',
  },
  {
    id: 'g1_vn_2',
    grade: 1,
    subject: 'vietnamese',
    season: 'spring_start',
    weekRange: [1, 12],
    kind: 'choice',
    prompt: 'Chọn tiếng có dấu sắc (´):',
    speakText: 'Chọn tiếng có dấu sắc',
    speakLang: 'vi-VN',
    options: ['cá', 'cò', 'cỏ', 'cọ'],
    answer: 'cá',
    hint: 'Dấu sắc xiên lên bên phải như tia nắng vươn lên cao.',
    explanation: 'Tiếng "cá" mang dấu sắc; "cò" dấu huyền, "cỏ" dấu hỏi, "cọ" dấu nặng.',
  },
  {
    id: 'g1_vn_3',
    grade: 1,
    subject: 'vietnamese',
    season: 'spring_start',
    weekRange: [2, 18],
    kind: 'word_builder',
    prompt: 'Ghép các thẻ để được từ chỉ người bà:',
    speakText: 'Ghép các thẻ để được từ bà ngoại',
    speakLang: 'vi-VN',
    tiles: ['ngoại', 'bà', 'cây'],
    targetSequence: ['bà', 'ngoại'],
    hint: 'Mình gọi tiếng "bà" trước nhé!',
    explanation: 'Từ đúng là "bà ngoại".',
  },
  {
    id: 'g1_vn_4',
    grade: 1,
    subject: 'vietnamese',
    season: 'spring_start',
    weekRange: [4, 20],
    kind: 'choice',
    prompt: 'Điền âm đúng vào chỗ trống: "...ế gỗ"',
    subtext: 'g hay gh?',
    speakText: 'Chọn âm đúng để hoàn thành từ ghế gỗ',
    speakLang: 'vi-VN',
    options: ['gh', 'g'],
    answer: 'gh',
    hint: 'Trước i, e, ê ta viết "gh" nhé!',
    explanation: 'Vì đứng trước âm "ê" nên ta viết "ghế gỗ".',
  },
  {
    id: 'g1_vn_5',
    grade: 1,
    subject: 'vietnamese',
    season: 'seed_grow',
    weekRange: [7, 24],
    kind: 'choice',
    prompt: 'Tiếng nào chứa vần "ai"?',
    speakText: 'Tiếng nào chứa vần ai?',
    speakLang: 'vi-VN',
    options: ['mái nhà', 'đôi mắt', 'con sóc', 'lá sen'],
    answer: 'mái nhà',
    hint: 'Đọc to từng từ để nghe âm cuối "ai" nha.',
    explanation: 'Tiếng "mái" có âm đầu m, vần ai, dấu sắc.',
  },
  {
    id: 'g1_vn_6',
    grade: 1,
    subject: 'vietnamese',
    season: 'seed_grow',
    weekRange: [10, 35],
    kind: 'match_pairs',
    prompt: 'Nối tiếng để tạo thành từ có nghĩa:',
    pairs: [
      { left: 'bông', right: 'hoa' },
      { left: 'quả', right: 'cam' },
      { left: 'con', right: 'mèo' },
      { left: 'quyển', right: 'sách' },
    ],
    hint: 'Đọc ghép thử từ trái sang phải xem có quen thuộc không nhé!',
    explanation: 'bông hoa · quả cam · con mèo · quyển sách.',
  },
  {
    id: 'g1_vn_7',
    grade: 1,
    subject: 'vietnamese',
    season: 'bloom_high',
    weekRange: [18, 35],
    kind: 'word_builder',
    prompt: 'Sắp xếp thành câu hoàn chỉnh:',
    speakText: 'Bé chăm học bài',
    speakLang: 'vi-VN',
    tiles: ['bài.', 'học', 'Bé', 'chăm'],
    targetSequence: ['Bé', 'chăm', 'học', 'bài.'],
    hint: 'Chữ cái viết hoa đứng đầu câu và chữ có dấu chấm đứng cuối câu nhé!',
    explanation: 'Câu đúng là: "Bé chăm học bài."',
  },
  {
    id: 'g1_vn_8',
    grade: 1,
    subject: 'vietnamese',
    season: 'golden_harvest',
    weekRange: [22, 35],
    kind: 'choice',
    prompt: 'Chọn chữ thích hợp điền vào chỗ trống: "...on cò"',
    subtext: 'c hay k?',
    options: ['c', 'k'],
    answer: 'c',
    hint: 'Chữ "k" chỉ đứng trước i, e, ê thôi nhé!',
    explanation: 'Trước "o" ta dùng "c": con cò.',
  },
  {
    id: 'g1_vn_9',
    grade: 1,
    subject: 'vietnamese',
    season: 'golden_harvest',
    weekRange: [25, 35],
    kind: 'choice',
    prompt: 'Cuối câu hỏi ta dùng dấu câu nào?',
    options: ['Dấu chấm hỏi (?)', 'Dấu chấm (.)', 'Dấu phẩy (,)'],
    answer: 'Dấu chấm hỏi (?)',
    hint: 'Câu hỏi như "Bạn tên là gì..." cần dấu cong cong ở cuối.',
    explanation: 'Cuối câu hỏi luôn đặt dấu chấm hỏi (?).',
  },

  // ---------- LỚP 1: TIẾNG ANH ----------
  {
    id: 'g1_en_1',
    grade: 1,
    subject: 'english',
    season: 'spring_start',
    weekRange: [1, 14],
    kind: 'choice',
    prompt: 'Từ tiếng Anh nào có nghĩa là "quả bóng"?',
    speakText: 'ball',
    speakLang: 'en-US',
    options: ['ball', 'book', 'bag', 'bike'],
    answer: 'ball',
    hint: 'Bắt đầu bằng chữ B và nghe gần giống "bôn".',
    explanation: 'ball = quả bóng · book = quyển sách · bag = cặp sách.',
  },
  {
    id: 'g1_en_2',
    grade: 1,
    subject: 'english',
    season: 'spring_start',
    weekRange: [1, 16],
    kind: 'choice',
    prompt: '"cat" nghĩa là con vật nào?',
    speakText: 'cat',
    speakLang: 'en-US',
    options: ['Con mèo', 'Con chó', 'Con cá', 'Con chim'],
    answer: 'Con mèo',
    hint: 'Bạn nhỏ hay kêu "meo meo" trong nhà đấy!',
    explanation: 'cat = con mèo.',
  },
  {
    id: 'g1_en_3',
    grade: 1,
    subject: 'english',
    season: 'spring_start',
    weekRange: [3, 20],
    kind: 'match_pairs',
    prompt: 'Nối từ tiếng Anh với nghĩa tiếng Việt:',
    pairs: [
      { left: 'apple', right: 'quả táo' },
      { left: 'cake', right: 'bánh ngọt' },
      { left: 'milk', right: 'sữa' },
      { left: 'hat', right: 'cái mũ' },
    ],
    hint: 'Bấm một từ bên trái rồi bấm nghĩa tương ứng bên phải nhé!',
    explanation: 'apple = quả táo, cake = bánh ngọt, milk = sữa, hat = cái mũ.',
  },
  {
    id: 'g1_en_4',
    grade: 1,
    subject: 'english',
    season: 'seed_grow',
    weekRange: [8, 28],
    kind: 'choice',
    prompt: 'Từ "red" chỉ màu nào?',
    speakText: 'red',
    speakLang: 'en-US',
    options: ['Màu đỏ', 'Màu xanh lá', 'Màu vàng', 'Màu xanh dương'],
    answer: 'Màu đỏ',
    hint: 'Màu của quả táo chín và hoa hồng đỏ rực!',
    explanation: 'red = màu đỏ.',
  },
  {
    id: 'g1_en_5',
    grade: 1,
    subject: 'english',
    season: 'seed_grow',
    weekRange: [10, 35],
    kind: 'word_builder',
    prompt: 'Xếp thành câu "Đây là một cái bút":',
    speakText: 'This is a pen',
    speakLang: 'en-US',
    tiles: ['pen.', 'a', 'This', 'is'],
    targetSequence: ['This', 'is', 'a', 'pen.'],
    hint: 'Câu bắt đầu bằng "This is ...".',
    explanation: 'This is a pen. = Đây là một cái bút.',
  },
  {
    id: 'g1_en_6',
    grade: 1,
    subject: 'english',
    season: 'bloom_high',
    weekRange: [16, 35],
    kind: 'choice',
    prompt: 'Trong vườn thú, "monkey" là con gì?',
    speakText: 'monkey',
    speakLang: 'en-US',
    options: ['Con khỉ', 'Con hổ', 'Con voi', 'Con rùa'],
    answer: 'Con khỉ',
    hint: 'Bạn nhỏ rất thích leo trèo và ăn chuối.',
    explanation: 'monkey = con khỉ.',
  },
  {
    id: 'g1_en_7',
    grade: 1,
    subject: 'english',
    season: 'golden_harvest',
    weekRange: [24, 35],
    kind: 'match_pairs',
    prompt: 'Nối số đếm tiếng Anh với con số:',
    pairs: [
      { left: 'one', right: '1' },
      { left: 'three', right: '3' },
      { left: 'five', right: '5' },
      { left: 'ten', right: '10' },
    ],
    hint: 'Nhẩm đếm one, two, three, four, five... nhé!',
    explanation: 'one = 1, three = 3, five = 5, ten = 10.',
  },
];

/* =========================================================================
   PROCEDURAL MATH QUESTION GENERATOR (LỚP 1 — KẾT NỐI TRI THỨC THEO TUẦN)
   ========================================================================= */
function buildMathQuestions(week: number, seed: number): Question[] {
  const season = seasonForWeek(week);
  const qs: Question[] = [];
  const s = (offset: number) => Math.abs((seed * 31 + offset * 97 + week * 13) % 997);

  if (week <= 4) {
    const limit = week === 1 ? 5 : 10;
    const safeA = week === 1 ? (s(1) % 5) + 1 : (s(1) % 10) + 1;
    const safeB = week === 1 ? (s(2) % 5) + 1 : (s(2) % 10) + 1;
    const safeBigger = Math.max(safeA, safeB);
    qs.push({
      id: `gen_g1_m_cmp_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [1, 4],
      kind: 'choice',
      prompt: `Số nào lớn hơn giữa ${safeA} và ${safeB}?`,
      subtext: safeA === safeB ? 'Chọn đáp án đúng nhất' : `Quan sát dãy số 0 → ${limit}`,
      options:
        safeA === safeB
          ? ['Hai số bằng nhau', `${safeA} lớn hơn`, `${safeB} lớn hơn`]
          : [`${safeA}`, `${safeB}`, 'Bằng nhau'],
      answer: safeA === safeB ? 'Hai số bằng nhau' : `${safeBigger}`,
      hint: 'Số đứng sau trên dãy số 0, 1, 2, 3... luôn lớn hơn số đứng trước.',
      explanation:
        safeA === safeB
          ? `${safeA} = ${safeB}.`
          : `Trong hai số ${safeA} và ${safeB}, số lớn hơn là ${safeBigger}.`,
    });
    const countVal = week === 1 ? (s(3) % 4) + 2 : (s(3) % 5) + 5;
    qs.push({
      id: `gen_g1_m_cnt_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [1, 4],
      kind: 'number_pad',
      prompt: 'Đếm và nhập số chấm tròn:',
      visualCount: { a: countVal, label: 'Đếm từ trái sang phải' },
      numericAnswer: countVal,
      hint: `Bé chỉ tay đếm từng chấm một nhé!`,
      explanation: `Có tất cả ${countVal} chấm tròn.`,
    });
  } else if (week <= 8) {
    const total = (s(3) % 4) + 5;
    const part = (s(4) % (total - 2)) + 1;
    qs.push({
      id: `gen_g1_m_split_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [5, 8],
      kind: 'number_pad',
      prompt: `${total} gồm ${part} và mấy?`,
      subtext: 'Tách - gộp số (mấy và mấy)',
      visualCount: { a: total, b: part, operator: '-', label: `Tách ${total} thành ${part} và mấy?` },
      numericAnswer: total - part,
      hint: `Đếm xem còn lại mấy chấm tròn nhé!`,
      explanation: `${total} gồm ${part} và ${total - part}.`,
    });
    const a = (s(1) % 7) + 2;
    const b = (s(2) % 7) + 2;
    qs.push({
      id: `gen_g1_m_cmp_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [5, 8],
      kind: 'choice',
      prompt: `Điền dấu thích hợp: ${a} ... ${b}`,
      options: ['<', '>', '='],
      answer: a < b ? '<' : a > b ? '>' : '=',
      hint: 'Đầu nhọn luôn quay về phía số bé hơn.',
      explanation: a < b ? `${a} < ${b}.` : a > b ? `${a} > ${b}.` : `${a} = ${b}.`,
    });
  } else if (week <= 10) {
    const a = (s(5) % 4) + 2;
    const b = (s(6) % (10 - a)) + 1;
    qs.push({
      id: `gen_g1_m_add10_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [9, 10],
      kind: 'number_pad',
      prompt: `${a} + ${b} = ?`,
      visualCount: { a, b, operator: '+', label: 'Gộp hai nhóm chấm tròn' },
      numericAnswer: a + b,
      hint: `Giữ ${a} trong đầu, đếm thêm ${b} bước nữa nhé.`,
      explanation: `${a} + ${b} = ${a + b}.`,
    });
    qs.push({
      id: `gen_g1_m_story_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [9, 35],
      kind: 'choice',
      prompt: 'Bé có 4 chiếc bút màu, mẹ cho thêm 3 chiếc. Bé có tất cả mấy chiếc?',
      speakText: 'Bé có 4 chiếc bút màu, mẹ cho thêm 3 chiếc. Bé có tất cả mấy chiếc?',
      speakLang: 'vi-VN',
      visualCount: { a: 4, b: 3, operator: '+', label: '4 bút + 3 bút' },
      options: ['7 chiếc', '6 chiếc', '8 chiếc', '5 chiếc'],
      answer: '7 chiếc',
      hint: 'Lấy 4 cộng thêm 3 nhé!',
      explanation: '4 + 3 = 7 (chiếc bút màu).',
    });
  } else if (week <= 18) {
    const a = (s(5) % 5) + 3;
    const b = (s(6) % (10 - a)) + 1;
    qs.push({
      id: `gen_g1_m_add10_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [11, 18],
      kind: 'number_pad',
      prompt: `${a} + ${b} = ?`,
      visualCount: { a, b, operator: '+', label: 'Gộp hai nhóm chấm tròn' },
      numericAnswer: a + b,
      hint: `Giữ ${a} trong đầu, giơ thêm ${b} ngón tay và đếm tiếp nhé.`,
      explanation: `${a} + ${b} = ${a + b}.`,
    });
    const c = (s(7) % 4) + 6;
    const d = (s(8) % 5) + 1;
    qs.push({
      id: `gen_g1_m_sub10_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [11, 18],
      kind: 'choice',
      prompt: `${c} - ${d} = ?`,
      visualCount: { a: c, b: d, operator: '-', label: `Bớt đi ${d}` },
      options: [`${c - d}`, `${c - d + 1}`, `${Math.max(0, c - d - 1)}`, `${c - d + 2}`].filter(
        (v, idx, self) => self.indexOf(v) === idx
      ),
      answer: `${c - d}`,
      hint: `Từ ${c} đếm lùi ${d} bước nhé!`,
      explanation: `${c} - ${d} = ${c - d}.`,
    });
  } else if (week <= 24) {
    const tens = (s(9) % 7) + 2;
    const ones = s(10) % 9;
    const num = tens * 10 + ones;
    qs.push({
      id: `gen_g1_m_place_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [19, 24],
      kind: 'number_pad',
      prompt: `Số gồm ${tens} chục và ${ones} đơn vị là số mấy?`,
      subtext: 'Các số đến 100',
      numericAnswer: num,
      hint: `Viết chữ số hàng chục (${tens}) trước, hàng đơn vị (${ones}) sau.`,
      explanation: `${tens} chục và ${ones} đơn vị là số ${num}.`,
    });
    const x = (s(1) % 60) + 15;
    const y = (s(2) % 60) + 15;
    qs.push({
      id: `gen_g1_m_cmp100_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [19, 24],
      kind: 'choice',
      prompt: `Điền dấu thích hợp: ${x} ... ${y}`,
      options: ['<', '>', '='],
      answer: x < y ? '<' : x > y ? '>' : '=',
      hint: 'So sánh hàng chục trước, bằng nhau mới so sánh hàng đơn vị.',
      explanation: x < y ? `${x} < ${y}.` : x > y ? `${x} > ${y}.` : `${x} = ${y}.`,
    });
  } else {
    const a = (s(9) % 30) + 12;
    const b = (s(10) % 20) + 10;
    const safeA = Math.floor(a / 10) * 10 + (a % 5);
    const safeB = Math.floor(b / 10) * 10 + (b % 4);
    qs.push({
      id: `gen_g1_m_add100_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [25, 35],
      kind: 'number_pad',
      prompt: `${safeA} + ${safeB} = ?`,
      subtext: 'Cộng đơn vị với đơn vị, chục với chục',
      numericAnswer: safeA + safeB,
      hint: `Tính hàng đơn vị: ${safeA % 10} + ${safeB % 10}; hàng chục: ${Math.floor(safeA / 10)} + ${Math.floor(safeB / 10)}.`,
      explanation: `${safeA} + ${safeB} = ${safeA + safeB}.`,
    });
    qs.push({
      id: `gen_g1_m_pair_${week}`,
      grade: 1,
      subject: 'math',
      season,
      weekRange: [25, 35],
      kind: 'match_pairs',
      prompt: 'Nối phép tính với kết quả đúng:',
      pairs: [
        { left: '10 + 5', right: '15' },
        { left: '20 + 7', right: '27' },
        { left: '18 - 4', right: '14' },
        { left: '30 - 10', right: '20' },
      ],
      hint: 'Tính nhẩm hàng đơn vị trước thật dễ!',
      explanation: '10+5=15 · 20+7=27 · 18-4=14 · 30-10=20.',
    });
  }

  return qs;
}

export function buildSessionQuestions(
  profile: ChildProfile,
  options: {
    mode: 'daily' | 'week' | 'subject' | 'review';
    targetWeek?: number;
    subject?: SubjectId;
    count: number;
  }
): Question[] {
  const week = options.targetWeek ?? profile.currentWeek;
  const seed = week * 101 + profile.totalStars * 7 + profile.name.length * 19;

  const mathGenerated = buildMathQuestions(week, seed);

  // Deduplicate by id while keeping exact Grade 1 weekly bank first
  const seen = new Set<string>();
  const pool: Question[] = [];
  for (const q of [...GRADE_1_WEEKLY_QUESTIONS, ...mathGenerated, ...QUESTION_BANK]) {
    if (!seen.has(q.id)) {
      seen.add(q.id);
      pool.push(q);
    }
  }

  const priorityRank = (q: Question): number => {
    const exactWeek = q.weekRange[0] === week && q.weekRange[1] === week;
    if (exactWeek) return 0;
    const isMathGen = q.id.startsWith('gen_');
    if (isMathGen) return 1;
    const inRange = week >= q.weekRange[0] && week <= q.weekRange[1];
    if (inRange) return 2;
    const dist = Math.min(Math.abs(week - q.weekRange[0]), Math.abs(week - q.weekRange[1]));
    if (dist <= 2) return 3;
    return 4;
  };

  if (options.mode === 'review' && profile.weakQueue.length > 0) {
    const weakIds = new Set(profile.weakQueue.map((w) => w.questionId));
    const weakMatches = pool.filter((q) => weakIds.has(q.id));
    const rest = seededShuffle(
      pool.filter((q) => !weakIds.has(q.id) && priorityRank(q) <= 2),
      seed + 3
    );
    return [...weakMatches, ...rest].slice(0, options.count);
  }

  if (options.mode === 'subject' && options.subject) {
    const subjPool = pool.filter((q) => q.subject === options.subject);
    const tier0 = seededShuffle(subjPool.filter((q) => priorityRank(q) === 0), seed);
    const tier1 = seededShuffle(subjPool.filter((q) => priorityRank(q) === 1), seed + 2);
    const tier2 = seededShuffle(subjPool.filter((q) => priorityRank(q) === 2), seed + 4);
    const tier3 = seededShuffle(subjPool.filter((q) => priorityRank(q) === 3), seed + 6);
    const tier4 = seededShuffle(subjPool.filter((q) => priorityRank(q) === 4), seed + 8);
    const ordered = [...tier0, ...tier1, ...tier2, ...tier3, ...tier4];
    return ordered.slice(0, Math.min(options.count, ordered.length));
  }

  // Balanced mix across Tiếng Việt, Toán, Tiếng Anh with STRICT priority on exact week lesson
  const pickBySubject = (subj: SubjectId) => {
    const sPool = pool.filter((q) => q.subject === subj);
    const tier0 = seededShuffle(sPool.filter((q) => priorityRank(q) === 0), seed + subj.length);
    const tier1 = seededShuffle(sPool.filter((q) => priorityRank(q) === 1), seed + 3);
    const tier2 = seededShuffle(sPool.filter((q) => priorityRank(q) === 2), seed + 7);
    const tier3 = seededShuffle(sPool.filter((q) => priorityRank(q) === 3), seed + 11);
    const tier4 = seededShuffle(sPool.filter((q) => priorityRank(q) === 4), seed + 17);
    return [...tier0, ...tier1, ...tier2, ...tier3, ...tier4];
  };

  const vn = pickBySubject('vietnamese');
  const math = pickBySubject('math');
  const en = pickBySubject('english');

  const mixed: Question[] = [];
  const maxLen = Math.max(vn.length, math.length, en.length);
  for (let i = 0; i < maxLen; i++) {
    if (vn[i]) mixed.push(vn[i]);
    if (math[i]) mixed.push(math[i]);
    if (en[i]) mixed.push(en[i]);
  }

  // Pull exact-week questions to the very front, then keep subject balance
  const exactOnly = mixed.filter((q) => priorityRank(q) === 0);
  const remaining = mixed.filter((q) => priorityRank(q) > 0);
  const weakIds = new Set(profile.weakQueue.slice(0, 1).map((w) => w.questionId));
  const weakCarry = remaining.filter((q) => weakIds.has(q.id));
  const rest = remaining.filter((q) => !weakIds.has(q.id));

  return [...exactOnly, ...weakCarry, ...rest].slice(0, options.count);
}
