const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { parseLocal } = require('../dist/shared/parse-local');
const reference = '2026-11-03T07:00:00.000Z';

test('Vietnamese 9am is the same UTC instant across server timezones', () => {
  const modulePath = require.resolve('../dist/shared/parse-local');
  const code = `const {parseLocal}=require(${JSON.stringify(modulePath)}); console.log(JSON.stringify(parseLocal('Mai họp nhóm lúc 9 giờ', ${JSON.stringify(reference)})));`;
  for (const TZ of ['UTC', 'Asia/Ho_Chi_Minh', 'America/New_York']) {
    const [draft] = JSON.parse(execFileSync(process.execPath, ['-e', code], { env: { ...process.env, TZ }, encoding: 'utf8' }));
    assert.equal(draft.due, '2026-11-04T02:00:00.000Z', TZ);
    assert.equal(draft.title, 'Họp nhóm');
    assert.equal(draft.hasTime, true);
  }
});

test('today and tomorrow use the Vietnamese date after local midnight', () => {
  const afterMidnight = '2026-11-03T18:30:00.000Z';
  assert.equal(parseLocal('Hôm nay họp nhóm lúc 9 giờ', afterMidnight)[0].due, '2026-11-04T02:00:00.000Z');
  assert.equal(parseLocal('Mai họp nhóm lúc 9 giờ', afterMidnight)[0].due, '2026-11-05T02:00:00.000Z');
});

test('splits README tasks with separate relative dates and times', () => {
  const drafts = parseLocal('Ngày mai 9h họp nhóm, cuối tuần nộp bài', reference);
  assert.deepEqual(drafts.map(d => d.title), ['Họp nhóm', 'Nộp bài']);
  assert.deepEqual(drafts.map(d => d.due), ['2026-11-04T02:00:00.000Z', '2026-11-08T16:59:00.000Z']);
  assert.deepEqual(drafts.map(d => d.hasTime), [true, false]);
});

test('recognizes time before verbs, conjunctions, unaccented and decomposed text', () => {
  assert.equal(parseLocal('Mua sách, mai 9h họp nhóm và cuối tuần nộp bài', reference).length, 3);
  assert.equal(parseLocal('ngay mai hop nhom luc 3 gio chieu', reference)[0].due, '2026-11-04T08:00:00.000Z');
  assert.equal(parseLocal('Mai họp nhóm lúc 9 giờ'.normalize('NFD'), reference)[0].title, 'Họp nhóm');
});

test('preserves shopping lists while splitting actual new actions', () => {
  assert.equal(parseLocal('Mua sách, bút, giấy và vở', reference).length, 1);
  assert.equal(parseLocal('Mua sách và đọc tài liệu', reference).length, 2);
});

test('keeps weekday and next-week calendar semantics', () => {
  assert.equal(parseLocal('Thứ 2 tuần sau nộp bài', reference)[0].due, '2026-11-09T16:59:00.000Z');
  assert.equal(parseLocal('Chủ nhật dọn phòng', reference)[0].due, '2026-11-08T16:59:00.000Z');
});

test('rolls missing years forward and warns instead of rolling invalid dates', () => {
  assert.equal(parseLocal('Nộp học phí 1/3', reference)[0].due, '2027-03-01T16:59:00.000Z');
  assert.equal(parseLocal('Nộp học phí 1/3/2025', reference)[0].due, '2025-03-01T16:59:00.000Z');
  const invalid = parseLocal('Nộp bài 31/11', reference)[0];
  assert.equal(invalid.due, null);
  assert.ok(invalid.warning);
});

test('does not invent dates and keeps low-priority negation', () => {
  const task = parseLocal('Đọc sách không gấp trong 30 phút', reference)[0];
  assert.equal(task.due, null);
  assert.equal(task.priority, 'low');
  assert.equal(task.minutes, 30);
  const timeOnly = parseLocal('Họp lúc 9 giờ', reference)[0];
  assert.equal(timeOnly.due, null);
  assert.ok(timeOnly.warning);
});

test('RC3: three separate actions, short weekday and before next week (Vietnam)', () => {
  const at = '2026-12-21T18:33:00+07:00';
  const text = 'làm bt giải tích 1 trước t7, hoàn thành công việc web dev trước tuần sau, săn sale sách cuối năm';
  const expected = [
    ['Làm bt giải tích 1','2026-12-25T16:59:00.000Z'],
    ['Hoàn thành công việc web dev','2026-12-27T16:59:00.000Z'],
    ['Săn sale sách cuối năm',null],
  ];
  assert.deepEqual(parseLocal(text, at).map(t => [t.title,t.due]),expected);
  assert.equal(parseLocal('Mua bút, vở và giấy',at).length,1);
  assert.equal(parseLocal('Nộp trước 9h T7',at)[0].due,'2026-12-26T02:00:00.000Z');
  assert.equal(parseLocal('Thi trước thứ hai tuần sau',at)[0].due,'2026-12-27T16:59:00.000Z');
  assert.equal(parseLocal('Chạy bộ trước tuần sau','2026-12-27T10:30:00+07:00')[0].due,'2026-12-27T16:59:00.000Z');
});

test('explicit priority labels and trailing duration qualifiers', () => {
  const drafts = parseLocal('Đọc sách, LOW; Nộp bài, high, hạn 22/11; Họp nhóm trong khoảng 1 tiếng',reference);
  assert.equal(drafts[0].priority,'low');
  assert.equal(drafts[0].title,'Đọc sách');
  assert.equal(drafts[1].priority,'high');
  assert.equal(drafts[1].title,'Nộp bài');
  assert.equal(drafts[2].title,'Họp nhóm');
  assert.equal(drafts[2].minutes,60);
});

test('pronouns and verbs that only look like a time of day do not move the hour', () => {
  const vietnam = text => {
    const [draft] = parseLocal(text, reference);
    return [draft.title, new Date(Date.parse(draft.due) + 7 * 3600000).toISOString().slice(11, 16)];
  };
  assert.deepEqual(vietnam('Mai 9h tôi họp nhóm'), ['Tôi họp nhóm', '09:00']);
  assert.deepEqual(vietnam('Mai 9h đem laptop đi sửa'), ['Đem laptop đi sửa', '09:00']);
  assert.deepEqual(vietnam('Mai 9h sang nhà Nam'), ['Sang nhà Nam', '09:00']);
  assert.deepEqual(vietnam('Mai 9h xem demo'), ['Xem demo', '09:00']);
  assert.deepEqual(vietnam('Tôi mai đi học'), ['Tôi đi học', '23:59']);
  assert.deepEqual(vietnam('Mai 9h sáng họp'), ['Họp', '09:00']);
  assert.deepEqual(vietnam('9h sáng mai họp'), ['Họp', '09:00']);
  assert.deepEqual(vietnam('Mai 11h trưa họp'), ['Họp', '11:00']);
  assert.deepEqual(vietnam('Mai 1h trưa họp'), ['Họp', '13:00']);
  assert.deepEqual(vietnam('Mai 9h tối họp'), ['Họp', '21:00']);
  assert.deepEqual(vietnam('Tối mai 8h họp'), ['Họp', '20:00']);
  assert.deepEqual(vietnam('mai 9h toi hop'), ['Hop', '21:00']);
});

test('compound words and midnight hours are read correctly', () => {
  const vietnam = text => new Date(Date.parse(parseLocal(text, reference)[0].due) + 7 * 3600000).toISOString().slice(0, 16);
  assert.equal(vietnam('Mai 9h học tối ưu'), '2026-11-04T09:00');
  assert.equal(vietnam('Mai 9h đo chiều dài phòng'), '2026-11-04T09:00');
  assert.equal(vietnam('Mai 12h đêm nộp bài'), '2026-11-04T23:59');
  assert.equal(vietnam('Mai 12h30 đêm nộp bài'), '2026-11-05T00:30');
  assert.equal(vietnam('Mai 1h đêm trực'), '2026-11-04T01:00');
  assert.equal(vietnam('Mai 10h đêm trực'), '2026-11-04T22:00');
  assert.equal(vietnam('Mai 12h trưa họp'), '2026-11-04T12:00');
});
