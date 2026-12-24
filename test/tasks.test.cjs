require('reflect-metadata');
const { services } = require('./session.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');

test('normalizes ISO offsets and ranks the earlier deadline first', () => {
  const service = services().tasks;
  const early = new Date(Date.now() + 48 * 3600_000);
  const offset = new Date(early.getTime() + 7 * 3600_000).toISOString().replace('Z', '+07:00');
  const first = service.create({ title: 'Earlier', due: offset, priority: 'medium' });
  const second = service.create({ title: 'Later', due: new Date(early.getTime() + 3600_000).toISOString(), priority: 'medium' });
  assert.equal(first.due, early.toISOString());
  assert.deepEqual(service.findAll('open', undefined, true).tasks.map(t => t.id), [first.id, second.id]);
  assert.equal(service.findAll().timeSemantics, 'utc');
});

test('normalizes updates, clears hasTime with due, and excludes completed tasks', () => {
  const service = services().tasks;
  const task = service.create({ title: 'Task', due: '2026-11-10T09:00:00+07:00', hasTime: true });
  const moved = service.update(task.id, { due: '2026-11-11T10:00:00+07:00' });
  assert.equal(moved.due, '2026-11-11T03:00:00.000Z');
  const cleared = service.update(task.id, { due: null });
  assert.equal(cleared.hasTime, false);
  service.updateStatus(task.id, 'done');
  assert.equal(service.findAll('open', undefined, true).total, 0);
});

test('manual order still overrides automatic ranking', () => {
  const service = services().tasks;
  const first = service.create({ title: 'Urgent', priority: 'high' });
  const second = service.create({ title: 'Pinned', priority: 'low' });
  service.reorder({ orders: [{ id: second.id, manualOrder: 0 }] });
  assert.deepEqual(service.findAll('open', undefined, true).tasks.map(t => t.id), [second.id, first.id]);
});

test('rejects ambiguous or impossible timestamps before storing a task', () => {
  const service = services().tasks;
  for (const due of ['2026-11-10', '2026-11-10T09:00:00', '2026-11-31T09:00:00Z']) {
    assert.throws(() => service.create({ title: 'Task', due }), error => error.getStatus?.() === 400);
  }
  assert.equal(service.findAll().total, 0);
  const task = service.create({ title: 'Original title' });
  assert.throws(() => service.update(task.id, { title: 'Changed title', due: '2026-11-10T09:00:00' }), error => error.getStatus?.() === 400);
  assert.equal(task.title, 'Original title');
});

test('ranked list explains each position with a reason', () => {
  const service = services().tasks;
  const hour = 3600_000;
  const late = service.create({ title: 'Trễ', due: new Date(Date.now() - 30 * hour).toISOString(), hasTime: true, priority: 'high' });
  const soon = service.create({ title: 'Sắp', due: new Date(Date.now() + 3 * hour).toISOString(), hasTime: true, priority: 'medium' });
  const none = service.create({ title: 'Không hạn', priority: 'low' });
  const week = service.create({ title: 'Tuần', due: new Date(Date.now() + 100 * hour).toISOString(), priority: 'medium' });
  const ranked = service.findAll('open', undefined, true).tasks;
  const reason = (t) => ranked.find((r) => r.id === t.id).reason;
  assert.equal(reason(late), 'Quá hạn 1 ngày, ưu tiên cao');
  assert.equal(reason(soon), 'Hạn trong 6 giờ tới');
  assert.equal(reason(week), 'Hạn trong tuần này');
  assert.equal(reason(none), 'Chưa có hạn, ưu tiên thấp');
  // Danh sách thường không có lý do, và lý do không bị lưu vào task.
  assert.equal(service.findAll().tasks.some((t) => 'reason' in t), false);
});

test('a manual order is explained as the user\'s own choice', () => {
  const service = services().tasks;
  const a = service.create({ title: 'A' });
  service.reorder({ orders: [{ id: a.id, manualOrder: 1 }] });
  assert.equal(service.findAll('open', undefined, true).tasks[0].reason, 'Bạn đã tự sắp xếp việc này');
});
