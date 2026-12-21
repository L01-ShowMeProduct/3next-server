const { PrivateStore, Installation } = require('../dist/shared/installation');
const { TasksService } = require('../dist/tasks/tasks.service');
const { CapturesService } = require('../dist/captures/captures.service');

function services(token = 'a'.repeat(64), db = new PrivateStore()) {
  const session = new Installation({ headers: { authorization: 'Bearer ' + token } }, db);
  const tasks = new TasksService(session);
  return { tasks, captures: new CapturesService(tasks, session) };
}

module.exports = { services };
