require('reflect-metadata');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { TasksService } = require('../dist/tasks/tasks.service');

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
    const first = new TasksService();
    const keep = first.create({ title: 'Giữ lại', due: '2026-12-20T09:00:00+07:00', hasTime: true });
    const done = first.create({ title: 'Đã xong' });
    first.updateStatus(done.id, 'done');
    const gone = first.create({ title: 'Xóa' });
    first.remove(gone.id);

    const second = new TasksService(); // giả lập khởi động lại
    const all = second.findAll().tasks;
    assert.deepEqual(all.map((t) => t.title).sort(), ['Giữ lại', 'Đã xong'].sort());
    assert.equal(all.find((t) => t.id === keep.id).hasTime, true);
    assert.equal(all.find((t) => t.id === done.id).status, 'done');
  });
});

test('bulkCreate and reorder are persisted', () => {
  withDataDir(() => {
    const first = new TasksService();
    const [a] = first.bulkCreate([
      { title: 'A', due: null, hasTime: false, priority: 'medium', minutes: null, status: 'open', completedAt: null, sourceId: 's', manualOrder: null },
    ]);
    first.reorder({ orders: [{ id: a.id, manualOrder: 3 }] });
    const second = new TasksService();
    assert.equal(second.findAll().tasks[0].manualOrder, 3);
  });
});

test('a corrupt data file does not stop the server from starting', () => {
  withDataDir((dir) => {
    fs.writeFileSync(path.join(dir, 'tasks.json'), '{khong phai json');
    const service = new TasksService();
    assert.equal(service.findAll().total, 0);
    service.create({ title: 'Vẫn tạo được' });
    assert.equal(new TasksService().findAll().total, 1);
  });
});

test('without DATA_DIR nothing is written and memory is used', () => {
  const before = process.env.DATA_DIR;
  delete process.env.DATA_DIR;
  const first = new TasksService();
  first.create({ title: 'Chỉ trong RAM' });
  assert.equal(new TasksService().findAll().total, 0);
  if (before !== undefined) process.env.DATA_DIR = before;
});
