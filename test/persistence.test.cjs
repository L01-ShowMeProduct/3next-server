require('reflect-metadata');
const { services } = require('./session.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

function withDataDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '3next-'));
  const before = process.env.DATA_DIR;
  process.env.DATA_DIR = dir;
  try {
    return fn(dir);
  } finally {
    if (before === undefined) delete process.env.DATA_DIR;
    else process.env.DATA_DIR = before;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('tasks survive a server restart when DATA_DIR is set', () => {
  withDataDir(() => {
    const first = services().tasks;
    const keep = first.create({ title: 'Giữ lại', due: '2026-12-20T09:00:00+07:00', hasTime: true });
    const done = first.create({ title: 'Đã xong' });
    first.updateStatus(done.id, 'done');
    const gone = first.create({ title: 'Xóa' });
    first.remove(gone.id);

    const second = services().tasks; // giả lập khởi động lại
    const all = second.findAll().tasks;
    assert.deepEqual(all.map((t) => t.title).sort(), ['Giữ lại', 'Đã xong'].sort());
    assert.equal(all.find((t) => t.id === keep.id).hasTime, true);
    assert.equal(all.find((t) => t.id === done.id).status, 'done');
  });
});

test('bulkCreate and reorder are persisted', () => {
  withDataDir(() => {
    const first = services().tasks;
    const [a] = first.bulkCreate([
      { title: 'A', due: null, hasTime: false, priority: 'medium', minutes: null, status: 'open', completedAt: null, sourceId: 's', manualOrder: null },
    ]);
    first.reorder({ orders: [{ id: a.id, manualOrder: 3 }] });
    const second = services().tasks;
    assert.equal(second.findAll().tasks[0].manualOrder, 3);
  });
});

test('a corrupt data file does not stop the server from starting', () => {
  withDataDir((dir) => {
    fs.writeFileSync(path.join(dir, 'tasks-v2.json'), '{khong phai json');
    const service = services().tasks;
    assert.equal(service.findAll().total, 0);
    const backup = fs.readdirSync(dir).find((name) => name.startsWith('tasks-v2.json.corrupt-'));
    assert.equal(fs.readFileSync(path.join(dir, backup), 'utf8'), '{khong phai json');
    service.create({ title: 'Vẫn tạo được' });
    assert.equal(services().tasks.findAll().total, 1);
  });
});

test('without DATA_DIR nothing is written and memory is used', () => {
  const before = process.env.DATA_DIR;
  delete process.env.DATA_DIR;
  const first = services().tasks;
  first.create({ title: 'Chỉ trong RAM' });
  assert.equal(services().tasks.findAll().total, 0);
  if (before !== undefined) process.env.DATA_DIR = before;
});

test('private partitions survive restart without importing legacy tasks or storing bearer secrets', () => {
  withDataDir(dir => {
    const legacy = path.join(dir, 'tasks.json');
    fs.writeFileSync(legacy, '[{"title":"legacy"}]');
    const a = 'c'.repeat(64), b = 'd'.repeat(64);
    assert.equal(services(a).tasks.findAll().total, 0);
    services(a).tasks.create({title:'Only A'});
    services(b).tasks.create({title:'Only B'});
    assert.deepEqual(services(a).tasks.findAll().tasks.map(t => t.title), ['Only A']);
    assert.deepEqual(services(b).tasks.findAll().tasks.map(t => t.title), ['Only B']);
    assert.equal(fs.readFileSync(legacy,'utf8'), '[{"title":"legacy"}]');
    const saved = fs.readFileSync(path.join(dir, 'tasks-v2.json'),'utf8');
    assert.ok(!saved.includes(a) && !saved.includes(b));
  });
});

test('a failed write is reported and leaves the previous data unchanged', () => {
  withDataDir((dir) => {
    const service = services().tasks;
    const kept = service.create({ title: 'Đã lưu' });
    // Một thư mục nằm đúng chỗ file tạm làm mọi lần ghi sau đó thất bại.
    fs.mkdirSync(path.join(dir, 'tasks-v2.json.tmp'));
    const failed = (error) => error.getStatus() === 503;
    assert.throws(() => service.create({ title: 'Không lưu được' }), failed);
    assert.throws(() => service.updateStatus(kept.id, 'done'), failed);
    assert.throws(() => service.remove(kept.id), failed);
    assert.deepEqual(service.findAll().tasks.map((t) => [t.title, t.status]), [['Đã lưu', 'open']]);
  });
});
