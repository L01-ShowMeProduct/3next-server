import { Inject, Injectable, Scope, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { createHash } from 'node:crypto';
import type { Request } from 'express';
import { JsonFileStore } from './json-store';
import { Capture, Task } from './types';

interface Partition {
  owner: string;
  tasks: Task[];
}

// One process, shared only inside this module. Never import the ownerless RC2 file.
@Injectable()
export class PrivateStore {
  private readonly file = JsonFileStore.fromEnv<Partition>('tasks-v2.json');
  readonly tasks = new Map(this.file.load().map(row => [row.owner, row.tasks]));
  readonly drafts = new Map<string, Capture[]>();

  persist() {
    this.file.save(Array.from(this.tasks, ([owner, tasks]) => ({ owner, tasks })));
  }
}

// A random 256-bit bearer capability selects exactly one installation.
// Never trust a client-supplied owner ID, expose a token hash, or fall back to shared data.
@Injectable({ scope: Scope.REQUEST })
export class Installation {
  private readonly owner: string;
  constructor(@Inject(REQUEST) request: Request, private readonly db: PrivateStore) {
    const match = /^Bearer ([a-f0-9]{64})$/i.exec(request.headers.authorization ?? '');
    if (!match) throw new UnauthorizedException('Cần phiên 3Next hợp lệ.');
    this.owner = createHash('sha256').update(match[1]).digest('hex');
  }

  /** Trả bản sao, để sửa đổi chưa lưu được không lọt vào dữ liệu đang giữ. */
  load(): Task[] {
    return (this.db.tasks.get(this.owner) ?? []).map(task => ({ ...task }));
  }

  save(tasks: Task[]) {
    const previous = this.db.tasks.get(this.owner);
    this.put(tasks);
    try {
      this.db.persist();
    } catch (error) {
      this.put(previous ?? []);
      console.error('Không lưu được dữ liệu:', error);
      throw new ServiceUnavailableException('Máy chủ chưa lưu được dữ liệu. Hãy thử lại.');
    }
  }

  private put(tasks: Task[]) {
    if (tasks.length) this.db.tasks.set(this.owner, tasks);
    else this.db.tasks.delete(this.owner);
  }

  get drafts(): Capture[] {
    return this.db.drafts.get(this.owner) ?? [];
  }

  set drafts(value: Capture[]) {
    if (value.length) this.db.drafts.set(this.owner, value);
    else this.db.drafts.delete(this.owner);
  }
}
