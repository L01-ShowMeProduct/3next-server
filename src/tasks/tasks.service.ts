import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Task, Priority } from '../shared/types';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ReorderTasksDto } from './dto/reorder-tasks.dto';
import { normalizeDue } from '../shared/deadline';
import { JsonFileStore } from '../shared/json-store';

@Injectable()
export class TasksService {
  /** Lưu ra file khi có DATA_DIR, nếu không thì chỉ giữ trong bộ nhớ */
  private readonly store = JsonFileStore.fromEnv<Task>('tasks.json');
  private tasks: Task[] = this.store.load();

  private persist(): void {
    this.store.save(this.tasks);
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  private find(id: string): Task {
    const t = this.tasks.find((t) => t.id === id);
    if (!t) throw new NotFoundException(`Task "${id}" không tồn tại.`);
    return t;
  }

  private cleanTitle(title: string): string {
    if (typeof title !== 'string' || !title.trim())
      throw new BadRequestException('Tên công việc không được để trống.');
    return title.trim();
  }

  private rankValue(t: Task, now: Date): number {
    const hours = t.due
      ? (new Date(t.due).getTime() - now.getTime()) / 3_600_000
      : Infinity;
    return (
      (t.priority === 'high' ? 50 : t.priority === 'medium' ? 20 : 0) +
      (hours < 0 ? 120 : hours <= 6 ? 90 : hours <= 24 ? 60 : hours <= 72 ? 35 : hours <= 168 ? 15 : 0)
    );
  }

  /** Lý do ngắn gọn cho vị trí của việc trong danh sách xếp hạng, dùng đúng các tín hiệu của rankValue. */
  private rankReason(t: Task, now: Date): string {
    if (t.manualOrder !== null) return 'Bạn đã tự sắp xếp việc này';
    const parts: string[] = [];
    if (t.due) {
      const hours = (new Date(t.due).getTime() - now.getTime()) / 3_600_000;
      if (hours < 0) {
        const late = -hours;
        parts.push(
          late < 1 ? 'Vừa quá hạn' : late < 24 ? `Quá hạn ${Math.floor(late)} giờ` : `Quá hạn ${Math.floor(late / 24)} ngày`,
        );
      } else if (hours <= 6) parts.push('Hạn trong 6 giờ tới');
      else if (hours <= 24) parts.push('Hạn trong 24 giờ tới');
      else if (hours <= 72) parts.push('Hạn trong 3 ngày tới');
      else if (hours <= 168) parts.push('Hạn trong tuần này');
      else parts.push('Hạn còn xa');
    } else {
      parts.push('Chưa có hạn');
    }
    if (t.priority === 'high') parts.push('ưu tiên cao');
    else if (t.priority === 'low') parts.push('ưu tiên thấp');
    return parts.join(', ');
  }

  // ── Public methods ─────────────────────────────────────────────────────────

  findAll(
    status?: string,
    priority?: string,
    ranked?: boolean,
  ): { tasks: (Task & { reason?: string })[]; total: number; timeSemantics: 'utc' } {
    let list = [...this.tasks];

    if (status === 'open' || status === 'done')
      list = list.filter((t) => t.status === status);
    if (priority === 'high' || priority === 'medium' || priority === 'low')
      list = list.filter((t) => t.priority === priority);

    if (ranked) {
      const now = new Date();
      const sorted = list
        .filter((t) => t.status === 'open')
        .sort((a, b) => {
          if (a.manualOrder !== null || b.manualOrder !== null)
            return (a.manualOrder ?? 1e9) - (b.manualOrder ?? 1e9) || a.createdAt.localeCompare(b.createdAt);
          return (
            this.rankValue(b, now) - this.rankValue(a, now) ||
            (a.due ? Date.parse(a.due) : Infinity) - (b.due ? Date.parse(b.due) : Infinity) ||
            a.createdAt.localeCompare(b.createdAt)
          );
        });
      const withReason = sorted.map((t) => ({ ...t, reason: this.rankReason(t, now) }));
      return { tasks: withReason, total: withReason.length, timeSemantics: 'utc' };
    }

    return { tasks: list, total: list.length, timeSemantics: 'utc' };
  }

  findOne(id: string): Task {
    return this.find(id);
  }

  create(dto: CreateTaskDto): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: uuidv4(),
      title: this.cleanTitle(dto.title),
      due: normalizeDue(dto.due),
      hasTime: dto.due ? dto.hasTime ?? false : false,
      priority: (dto.priority ?? 'medium') as Priority,
      minutes: dto.minutes ?? null,
      status: 'open',
      createdAt: now,
      completedAt: null,
      sourceId: uuidv4(),
      manualOrder: null,
    };
    this.tasks.push(task);
    this.persist();
    return task;
  }

  update(id: string, dto: UpdateTaskDto): Task {
    const task = this.find(id);
    const title = dto.title !== undefined ? this.cleanTitle(dto.title) : undefined;
    const due = dto.due !== undefined ? normalizeDue(dto.due) : undefined;
    if (title !== undefined) task.title = title;
    if (due !== undefined) task.due = due;
    if (dto.hasTime != null) task.hasTime = dto.hasTime;
    if (!task.due) task.hasTime = false;
    if (dto.priority != null) task.priority = dto.priority;
    if (dto.minutes !== undefined) task.minutes = dto.minutes ?? null;
    this.persist();
    return task;
  }

  updateStatus(id: string, status: 'open' | 'done'): Task {
    const task = this.find(id);
    task.status = status;
    task.completedAt = status === 'done' ? new Date().toISOString() : null;
    this.persist();
    return task;
  }

  remove(id: string): { message: string } {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new NotFoundException(`Task "${id}" không tồn tại.`);
    this.tasks.splice(idx, 1);
    this.persist();
    return { message: `Task "${id}" đã được xoá.` };
  }

  reorder(dto: ReorderTasksDto): { updated: number } {
    let updated = 0;
    for (const item of dto.orders) {
      const task = this.tasks.find((t) => t.id === item.id);
      if (task) {
        task.manualOrder = item.manualOrder;
        updated++;
      }
    }
    if (updated > 0) this.persist();
    return { updated };
  }

  /** Called by CapturesService when user confirms drafts */
  bulkCreate(items: Omit<Task, 'id' | 'createdAt'>[]): Task[] {
    const now = new Date().toISOString();
    const created: Task[] = items.map((item) => ({
      ...item,
      id: uuidv4(),
      createdAt: now,
    }));
    this.tasks.push(...created);
    this.persist();
    return created;
  }
}

