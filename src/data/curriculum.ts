import { CurriculumWeek, GradeLevel, SeasonId } from '../types/game';

function seasonForWeek(week: number): SeasonId {
  if (week <= 9) return 'spring_start';
  if (week <= 18) return 'seed_grow';
  if (week <= 27) return 'bloom_high';
  return 'golden_harvest';
}

const GRADE_1_WEEKS: Array<[string, string, string, string, boolean?]> = [
  // HK1: 18 tuần — KNTT Tiếng Việt 1 Tập 1 (Làm quen + Bài 1–83), Toán 1 Tập 1 (Chủ đề 1–5)
  ['Chào lớp 1', 'Làm quen & Bài 1–3: a, b, c, dấu huyền, sắc', 'Các số 0, 1, 2, 3, 4, 5', 'Unit 1: In the school playground (B)'],
  ['Đôi mắt xinh', 'Bài 4–9: e, ê, o, ô, ơ, d, đ, dấu hỏi, nặng', 'Các số 6, 7, 8, 9, 10', 'Unit 1: ball, bike, book (letter B)'],
  ['Đi học vui', 'Bài 10–15: i, k, h, l, u, ư, ch, kh', 'Nhiều hơn, ít hơn, bằng nhau', 'Unit 2: In the dining room (C)'],
  ['Gia đình yêu thương', 'Bài 16–20: m, n, g, gi, gh, nh, ng, ngh', 'So sánh các số đến 10 (>, <, =)', 'Unit 2: cake, car, cat, cup'],
  ['Nhà của bé', 'Bài 21–25: r, s, t, tr, th, ia, ua, ưa', 'Mấy và mấy (tách - gộp số)', 'Unit 3: At the street market (A)'],
  ['Thiên nhiên quanh ta', 'Bài 26–30: ph, qu, v, x, y & chính tả', 'Luyện tập chung các số đến 10', 'Unit 3: apple, bag, can, hat'],
  ['Cây xanh và nắng', 'Bài 31–35: an, ăn, ân, on, ôn, ơn, en, ên, in, un, am, ăm, âm', 'Hình vuông, tròn, tam giác, chữ nhật', 'Unit 4: In the bedroom (D)'],
  ['Lắp ghép vui', 'Bài 36–40: om, ôm, ơm, em, êm, im, um, ai, ay, ây, oi, ôi, ơi', 'Thực hành lắp ghép, xếp hình', 'Review 1: Units 1–4', true],
  ['Giữa học kỳ 1', 'Bài 41–45: ui, ưi, ao, eo, au, âu, êu, iu, ưu', 'Phép cộng trong phạm vi 10 (bài 1)', 'Unit 5: At the fish and chip shop (I)'],
  ['Bạn tốt của em', 'Bài 46–50: ac, ăc, âc, oc, ôc, uc, ưc, at, ăt, ât, ot, ôt, ơt', 'Phép cộng trong phạm vi 10 (bài 2)', 'Unit 5: chicken, chips, fish, milk'],
  ['Vườn rau của bà', 'Bài 51–55: et, êt, it, ut, ưt, ap, ăp, âp, op, ôp, ơp', 'Phép trừ trong phạm vi 10 (bài 1)', 'Unit 6: In the classroom (E)'],
  ['Buổi sáng trong lành', 'Bài 56–60: ep, êp, ip, up, anh, ênh, inh, ach, êch, ich, ang, ăng, âng', 'Phép trừ trong phạm vi 10 (bài 2)', 'Unit 6: bell, pen, pencil, red'],
  ['Động vật đáng yêu', 'Bài 61–65: ong, ông, ung, ưng, iêc, iên, iêp, iêng, iêm, yên, iêt, iêu, yêu', 'Bảng cộng, bảng trừ phạm vi 10', 'Unit 7: In the garden (G)'],
  ['Tiếng hát trên đồi', 'Bài 66–70: uôi, uôm, uôc, uôt, uôn, uông, ươi, ươu', 'Luyện tập cộng, trừ phạm vi 10', 'Unit 7: garden, gate, girl, goat'],
  ['Bầu trời xanh', 'Bài 71–75: ươc, ươt, ươm, ươp, ươn, ương, oa, oe', 'Khối lập phương, khối hộp chữ nhật', 'Unit 8: In the park (H)'],
  ['Mùa đông ấm áp', 'Bài 76–80: oan, oăn, oat, oăt, oai, uê, uy, uân, uât, uyên, uyêt', 'Vị trí, định hướng trong không gian', 'Unit 8: hair, hand, head, horse'],
  ['Ôn tập cuối kỳ 1', 'Bài 81–83: Ôn tập tổng hợp âm vần HK1', 'Ôn tập số, hình học & phép tính HK1', 'Review 2: Units 5–8', true],
  ['Tổng kết học kỳ 1', 'Đọc hiểu đoạn ngắn & chính tả cuối HK1', 'Đánh giá cuối học kỳ 1', 'Fun time 2: Speaking review HK1', true],
  // HK2: 17 tuần — KNTT Tiếng Việt 1 Tập 2 (8 chủ điểm), Toán 1 Tập 2 (Chủ đề 6–10)
  ['Tôi và các bạn', 'Chủ điểm: Tôi và các bạn (chính tả, đọc hiểu)', 'Các số đến 20 (đọc, viết, so sánh)', 'Unit 9: In the shop (O)'],
  ['Đôi bàn tay khéo', 'Chủ điểm: Mái ấm gia đình (từ ngữ)', 'Các số tròn chục & chục, đơn vị', 'Unit 9: clock, lock, mop, pot'],
  ['Mái ấm gia đình', 'Chủ điểm: Mái ấm gia đình (câu & đọc hiểu)', 'Các số đến 100 (đọc, viết)', 'Unit 10: At the zoo (M)'],
  ['Chăm ngoan học giỏi', 'Chủ điểm: Mái trường mến yêu', 'So sánh số có hai chữ số', 'Unit 10: mango, monkey, mother, mouse'],
  ['Mùa xuân tươi đẹp', 'Đọc hiểu & phân biệt ch/tr, s/x', 'Dài hơn, ngắn hơn; đo độ dài', 'Unit 11: At the bus stop (U)'],
  ['Cây bàng sân trường', 'Chủ điểm: Thiên nhiên kỳ thú', 'Đơn vị xăng-ti-mét (cm)', 'Unit 11: bus, running, sun, truck'],
  ['Con người và thiên nhiên', 'Phân biệt c/k, g/gh, ng/ngh', 'Phép cộng dạng 14 + 3', 'Unit 12: At the lake (L)'],
  ['Ước mơ của bé', 'Chủ điểm: Bài học từ cuộc sống', 'Phép cộng dạng 25 + 14', 'Unit 12: lake, leaf, lemon (Lucy)'],
  ['Ôn tập giữa kỳ 2', 'Ôn tập đọc, chính tả & nối từ HK2', 'Phép trừ dạng 17 - 3', 'Review 3: Units 9–12', true],
  ['Thế giới muôn màu', 'Chủ điểm: Thế giới trong mắt em', 'Phép trừ dạng 48 - 25', 'Unit 13: In the school canteen (N)'],
  ['Ngày cuối tuần vui', 'Kể chuyện theo tranh & đặt câu kể', 'Luyện tập cộng trừ không nhớ PV 100', 'Unit 13: banana, noodles, nuts'],
  ['An toàn giao thông', 'Chủ điểm: Bài học từ cuộc sống', 'Xem giờ đúng trên đồng hồ', 'Unit 14: In the toy shop (T)'],
  ['Bảo vệ môi trường', 'Chủ điểm: Đất nước và con người', 'Các ngày trong tuần lễ', 'Unit 14: teddy bear, tiger, top, turtle'],
  ['Đất nước tươi đẹp', 'Viết hoa tên riêng & từ ngữ quê hương', 'Thực hành xem lịch và giờ', 'Unit 15: At the football match (F)'],
  ['Biển xanh vẫy gọi', 'Ôn tập dấu câu (chấm, chấm hỏi)', 'Ôn tập số và phép tính đến 100', 'Unit 16: At home (W)'],
  ['Ôn tập cuối năm', 'Ôn tập đọc hiểu & dấu câu cuối năm', 'Ôn tập hình học, đo lường, đồng hồ', 'Review 4: Units 13–16', true],
  ['Lễ hội Mùa Gặt', 'Tổng kết Tiếng Việt lớp 1', 'Tổng kết Toán lớp 1', 'Year-end Fun English Check', true],
];

export const GRADE_1_CURRICULUM: CurriculumWeek[] = GRADE_1_WEEKS.map(
  ([title, vietnameseTopic, mathTopic, englishTopic, isReviewWeek], idx) => {
    const week = idx + 1;
    return {
      week,
      season: seasonForWeek(week),
      semester: week <= 18 ? 1 : 2,
      title,
      vietnameseTopic,
      mathTopic,
      englishTopic,
      isReviewWeek: Boolean(isReviewWeek),
    };
  }
);

export function getCurriculumForGrade(_grade: GradeLevel = 1): CurriculumWeek[] {
  return GRADE_1_CURRICULUM;
}
