import { CurriculumWeek, GradeLevel, SeasonId } from '../types/game';

function seasonForWeek(week: number): SeasonId {
  if (week <= 9) return 'spring_start';
  if (week <= 18) return 'seed_grow';
  if (week <= 27) return 'bloom_high';
  return 'golden_harvest';
}

const GRADE_1_WEEKS: Array<[string, string, string, string, boolean?]> = [
  ['Chào lớp 1', 'Âm a, b, c, dấu huyền, sắc', 'Các số 0, 1, 2, 3, 4, 5', 'Unit 1: In the school playground (B)'],
  ['Đôi mắt xinh', 'Âm e, ê, o, ô, ơ, dấu hỏi, ngã, nặng', 'Các số 6, 7, 8, 9, 10', 'Unit 1: Letter B & sounds /b/'],
  ['Đi học vui', 'Âm d, đ, l, h, k, i, u, ư', 'Nhiều hơn, ít hơn, bằng nhau', 'Unit 2: In the dining room (C)'],
  ['Gia đình yêu thương', 'Âm g, gh, ng, ngh, ch, tr, kh', 'So sánh các số đến 10', 'Unit 2: Words cake, car, cup, cat'],
  ['Nhà của bé', 'Âm m, n, nh, ph, qu, r, s, x', 'Mấy và mấy (tách - gộp số)', 'Unit 3: At the street market (A)'],
  ['Thiên nhiên quanh ta', 'Âm v, y, gi, th, t, p', 'Hình vuông, tròn, tam giác, chữ nhật', 'Unit 3: Words apple, bag, can, hat'],
  ['Cây xanh và nắng', 'Vần ai, ay, ây, oi, ôi, ơi', 'Thực hành lắp ghép xếp hình', 'Unit 4: In the bedroom (D)'],
  ['Ôn tập âm vần', 'Ôn tập & kể chuyện Bác gấu đen', 'Phép cộng trong phạm vi 10 (bài 1)', 'Unit 4: Review Units 1–4', true],
  ['Giữa học kỳ 1', 'Vần ao, eo, au, âu, iu, ưu', 'Phép cộng trong phạm vi 10 (bài 2)', 'Unit 5: At the fish and chip shop (I)'],
  ['Bạn tốt của em', 'Vần an, ăn, ân, on, ôn, ơn', 'Phép trừ trong phạm vi 10 (bài 1)', 'Unit 5: Words chicken, chips, milk'],
  ['Vườn rau của bà', 'Vần en, ên, in, un, am, ăm, âm', 'Phép trừ trong phạm vi 10 (bài 2)', 'Unit 6: In the classroom (E)'],
  ['Buổi sáng trong lành', 'Vần om, ôm, ơm, em, êm, im, um', 'Bảng cộng, bảng trừ phạm vi 10', 'Unit 6: Words bell, pen, pencil, red'],
  ['Động vật đáng yêu', 'Vần ac, ăc, âc, oc, ôc, uc, ưc', 'Khối lập phương, khối hộp chữ nhật', 'Unit 7: In the garden (G)'],
  ['Tiếng hát trên đồi', 'Vần at, ăt, ât, ot, ôt, ơt, et, êt, it, ut, ưt', 'Vị trí, định hướng trong không gian', 'Unit 7: Words garden, girl, goat, gate'],
  ['Bầu trời xanh', 'Vần ap, ăp, âp, op, ôp, ơp, ep, êp, ip, up', 'Luyện tập cộng trừ phạm vi 10', 'Unit 8: In the park (H)'],
  ['Mùa đông ấm áp', 'Vần ang, ăng, âng, ong, ông, ung, ưng', 'Ôn tập các số đến 10', 'Unit 8: Words hair, hand, head, horse'],
  ['Ôn tập cuối kỳ 1', 'Vần anh, ênh, inh, ach, êch, ich', 'Ôn tập hình học & cộng trừ HK1', 'Review 2: Units 5–8', true],
  ['Tổng kết học kỳ 1', 'Đọc hiểu đoạn ngắn & chính tả HK1', 'Đánh giá cuối học kỳ 1', 'Fun time 2: Speaking review', true],
  ['Tôi và các bạn', 'Chủ điểm: Tôi và các bạn (đọc hiểu)', 'Các số đến 20 (đọc, viết, so sánh)', 'Unit 9: In the shop (O)'],
  ['Đôi bàn tay khéo', 'Chủ điểm: Mái ấm gia đình', 'Các số tròn chục & chục, đơn vị', 'Unit 9: Words locks, clocks, pots, mops'],
  ['Mái ấm gia đình', 'Đọc bài: Nụ hôn trên bàn tay', 'Các số đến 100 (đọc, viết)', 'Unit 10: At the zoo (M)'],
  ['Chăm ngoan học giỏi', 'Chủ điểm: Mái trường mến yêu', 'So sánh số có hai chữ số', 'Unit 10: Words monkey, mouse, mango'],
  ['Mùa xuân tươi đẹp', 'Đọc hiểu & phân biệt s/x, ch/tr', 'Dài hơn, ngắn hơn; đo độ dài', 'Unit 11: At the bus stop (U)'],
  ['Cây bàng sân trường', 'Chủ điểm: Thiên nhiên kỳ thú', 'Xăng-ti-mét (cm)', 'Unit 11: Words bus, sun, truck, running'],
  ['Con người và thiên nhiên', 'Phân biệt c/k, g/gh, ng/ngh', 'Phép cộng dạng 14 + 3, 25 + 14', 'Unit 12: At the lake (L)'],
  ['Ước mơ của bé', 'Đọc hiểu: Chú bé chăn cừu', 'Phép trừ dạng 17 - 3, 48 - 25', 'Unit 12: Words lake, leaf, lemons, Lucy'],
  ['Ôn tập giữa kỳ 2', 'Ôn tập đọc, chính tả & mở rộng từ', 'Cộng trừ không nhớ phạm vi 100', 'Review 3: Units 9–12', true],
  ['Thế giới muôn màu', 'Chủ điểm: Thế giới trong mắt em', 'Xem giờ đúng trên đồng hồ', 'Unit 13: In the school canteen (N)'],
  ['Ngày cuối tuần vui', 'Kể chuyện theo tranh & đặt câu', 'Các ngày trong tuần lễ', 'Unit 13: Words bananas, noodles, nuts'],
  ['An toàn giao thông', 'Chủ điểm: Bài học từ cuộc sống', 'Luyện tập xem giờ & lịch tuần', 'Unit 14: In the toy shop (T)'],
  ['Bảo vệ môi trường', 'Đọc hiểu: Chú đất nung', 'Giải toán có lời văn (bước đơn)', 'Unit 14: Words teddy bear, tiger, top, turtle'],
  ['Đất nước tươi đẹp', 'Chủ điểm: Đất nước và con người', 'Ôn tập số và so sánh đến 100', 'Unit 15: At the football match (F)'],
  ['Biển xanh vẫy gọi', 'Ôn tập dấu câu (dấu chấm, chấm hỏi)', 'Ôn tập phép cộng trừ đến 100', 'Unit 16: At home (W)'],
  ['Ôn tập cuối năm', 'Ôn tập đọc thành tiếng & hiểu nghĩa', 'Ôn tập đo lường, hình học, đồng hồ', 'Review 4: Units 13–16', true],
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
