import { TaskDraft, Priority } from './types';
import { v4 as uuidv4 } from 'uuid';

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

const days: Record<string, number> = {
  hai: 1, ba: 2, tu: 3, nam: 4, sau: 5, bay: 6,
  '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6,
};

// Work with Vietnamese calendar fields represented in UTC, then convert once to an instant.
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const localDay = (date: Date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

/**
 * Deterministic offline extraction – ported from mobile/src/domain.ts
 * Dates are resolved relative to capturedAt, NOT the current server time.
 */
export function parseLocal(raw: string, capturedAt: string): TaskDraft[] {
  const reference = new Date(capturedAt);
  if (Number.isNaN(reference.getTime()))
    throw new Error('Thời điểm ghi không hợp lệ.');

  const vietnamReference = new Date(reference.getTime() + VN_OFFSET_MS);
  const text = raw
    .normalize('NFC')
    .trim()
    // "mốt" (có dấu) là ngày kia; "một" là số 1 nên chỉ nhận "mốt" đứng riêng.
    .replace(/(^|[\s,;])mốt(?=[\s,;.!?]|$)/giu, '$1ngày mốt');
  if (!text || text.length > 12000)
    throw new Error('Nhập từ 1 đến 12.000 ký tự để tách việc.');

  const verbs =
    '(?:nop|gui|hop|mua|san(?= sale\\b)|doc|lam|on|tra|in|sua|viet|goi|dang ky|hoan thanh|chuan bi|bo sung|thanh toan|dong tien|dat ve|an|don|tap|di|lay|kiem tra|tra loi|xem|bao cao|coi lai|khong can|khong phai)';
  const schedule =
    '(?:khi ranh|luc ranh|ngay kia|ngay mot|hom nay|toi nay|sang nay|chieu nay|trua nay|dem nay|' +
    't[2-7]|truoc tuan sau|ngay mai|sang mai|chieu mai|toi mai|trua mai|mai|cuoi tuan|dau tuan sau|' +
    '(?:(?:sang|trua|chieu|toi|dem)\\s+)?(?:thu (?:hai|ba|tu|nam|sau|bay|[2-7])|chu nhat)(?: tuan (?:sau|nay))?|' +
    '(?:truoc\\s+)?(?:ngay\\s+)?\\d{1,2}[/.\\-]\\d{1,2}(?:[/.\\-]\\d{4})?|' +
    '(?:luc\\s+)?\\d{1,2}\\s*(?:h|gio|:)\\s*\\d{0,2}(?:\\s*(?:sang|chieu|toi|dem|trua))?)(?=\\s|$)';

  const chunks = text
    .replace(/\.\s*(?=deadline\s+\d)/giu, ', ')
    .split(/[;\n]+|[.!?](?=\s|$)/)
    .flatMap((p) => {
      const n = fold(p);
      if (/^\s*[-•]\s+/.test(p)) return [p];
      const cuts = [
        ...n.matchAll(
          new RegExp(
            '(?:,\\s*|\\s+(?:va|roi|sau do)\\s+)(?=(?:' + schedule + '\\s*){0,3}(?:nho\\s+)?' +
              verbs +
              '\\b)',
            'g',
          ),
        ),
      ];
      let last = 0;
      const out: string[] = [];
      for (const cut of cuts) {
        if (/\bmua\s/.test(n.slice(last, cut.index)) && /^sữa\b/iu.test(p.slice(cut.index! + cut[0].length))) continue;
        if (/\blam xong\s+.+$/.test(n.slice(last, cut.index)) && /^gui\b/.test(n.slice(cut.index! + cut[0].length))) continue;
        if (/\bhoan thanh$/.test(n.slice(last, cut.index)) && /^nop\b/.test(n.slice(cut.index! + cut[0].length))) continue;
        out.push(p.slice(last, cut.index));
        last = cut.index! + cut[0].length;
      }
      out.push(p.slice(last));
      return out;
    })
    .map((p) => p.trim().replace(/^[,\s]+|[,\s]+$/g, ''))
    .flatMap((p) => {
      const list = p.match(/^(.+?),\s*deadline lần lượt là\s+((?:\d{1,2},\s*)+\d{1,2})\/(\d{1,2})$/iu);
      if (!list) return [p];
      const dates = list[2].split(',');
      const count = list[1].match(/\b(\d+)\s+môn\b/iu);
      if (!count || Number(count[1]) !== dates.length) return [p];
      return dates.map((date, index) => list[1].replace(count[0], 'môn') + ' (' + (index + 1) + ') ' + date.trim() + '/' + list[3]);
    })
    .filter((p) => /[\p{L}\p{N}]/u.test(p) && !/^(?:(?:hom nay|mai|ngay mai)\s+)?khong (?:can|phai)\b/.test(fold(p)));

  if (!chunks.length)
    throw new Error('Chưa tìm thấy công việc. Bạn thử viết rõ việc cần làm nhé.');
  if (chunks.length > 60)
    throw new Error('Mỗi lần hãy ghi tối đa 60 công việc.');

  let previousDay: Date | null = null;
  let previousEvening = false;
  return chunks.map((chunk) => {
    const normalized = fold(chunk);
    let day: Date | null = null;
    let hasTime = false;
    let hour = 23, minute = 59;
    let warning: string | undefined;
    const spans: { start: number; end: number }[] = [];
    const take = (m: RegExpMatchArray | null) => {
      if (m && m.index !== undefined)
        spans.push({ start: m.index, end: m.index + m[0].length });
    };

    const absolute = normalized.match(
      /\b(?:truoc\s+)?(?:ngay\s+)?(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{4}))?\b/,
    );
    const relative = [
      ...normalized.matchAll(
        /\b(?:ngay kia|ngay mot|hom nay|toi nay|sang nay|chieu nay|trua nay|dem nay|ngay mai|sang mai|chieu mai|toi mai|trua mai|mai)\b/g,
      ),
    ].find(
      (m) =>
        m[0] !== 'mai' ||
        !/(?:cho|ban|chi|anh)\s+$/.test(normalized.slice(0, m.index)),
    ) ?? null;
    const distance = normalized.match(
      /\b(?:sau|trong)\s+(\d{1,3})\s+ngay(?:\s+nua)?\b/,
    );
    const weekday = normalized.match(
      /\b(truoc\s+)?(?:thu\s+(hai|ba|tu|nam|sau|bay|[2-7])|t([2-7])|chu nhat|cn)(?:\s+(tuan sau|tuan nay))?\b/,
    );
    const week = normalized.match(/\b(?:cuoi tuan|dau tuan sau|truoc tuan sau)\b/);

    const hasSecondDeadline = absolute && relative && /deadline\s+\d/.test(normalized);
    if (hasSecondDeadline) {
      take(absolute);
      warning = 'Có hai mốc thời gian. Hãy kiểm tra lại hạn.';
    }
    if (absolute && !hasSecondDeadline) {
      const dd = Number(absolute[1]),
        mm = Number(absolute[2]) - 1,
        yy = Number(absolute[3] || vietnamReference.getUTCFullYear());
      let candidate = new Date(Date.UTC(yy, mm, dd));
      if (!absolute[3] && candidate.getTime() < localDay(vietnamReference).getTime())
        candidate = new Date(Date.UTC(yy + 1, mm, dd));
      if (candidate.getUTCDate() === dd && candidate.getUTCMonth() === mm) {
        day = candidate;
        if (absolute[0].startsWith('truoc ')) day.setUTCDate(day.getUTCDate() - 1);
        take(absolute);
      } else warning = 'Ngày trong câu chưa hợp lệ; bạn hãy chọn lại.';
    } else if (distance) {
      day = localDay(vietnamReference);
      day.setUTCDate(day.getUTCDate() + Number(distance[1]));
      take(distance);
    } else if (relative) {
      day = localDay(vietnamReference);
      const delta = /kia|mot/.test(relative[0]) ? 2 : /mai/.test(relative[0]) ? 1 : 0;
      day.setUTCDate(day.getUTCDate() + delta);
      take(relative);
    } else if (weekday) {
      day = localDay(vietnamReference);
      const target = days[weekday[2] ?? weekday[3]] ?? 0;
      let delta = (target - day.getUTCDay() + 7) % 7;
      if (weekday[4] === 'tuan sau') {
        const monday = (day.getUTCDay() + 6) % 7;
        delta = 7 - monday + (target === 0 ? 6 : target - 1);
      }
      // "Trước T7" is end of Friday. "Trước 9h T7" still means Saturday at 09:00.
      if (weekday[1]) {
        if (!delta && !weekday[4]) delta = 7;
        delta--;
      }
      day.setUTCDate(day.getUTCDate() + delta);
      take(weekday);
    } else if (week) {
      day = localDay(vietnamReference);
      const monday = (day.getUTCDay() + 6) % 7;
      day.setUTCDate(
        day.getUTCDate() + (week[0] === 'dau tuan sau' ? 7 - monday : 6 - monday),
      );
      take(week);
    }

    const recurring = /\b(?:hang ngay|moi ngay)\b/.test(normalized);
    const time = recurring ? null : normalized.match(
      /\b(?:(?:luc|truoc|vao)\s+)?(\d{1,2})\s*(?:h|gio|:)(?:\s*(\d{1,2}))?(?:\s*(?:phut))?(?:\s*(sang|chieu|toi|dem|trua))?\b/,
    );
    if (time) {
      const inherited = !day && !warning && previousDay !== null;
      if (inherited) day = new Date(previousDay!.getTime());
      hour = Number(time[1]);
      minute = Number(time[2] || 0);
      const period =
        time[3] || (/(?:chieu|toi|dem) (?:nay|mai)\b/.test(normalized) || (inherited && previousEvening) ? 'chieu' : '');
      if (/^(?:chieu|toi|dem)$/.test(period) && hour < 12) hour += 12;
      if (hour > 23 || minute > 59) {
        warning = 'Giờ trong câu chưa hợp lệ; bạn hãy chọn lại.';
        hour = 23;
        minute = 59;
      } else if (day) {
        hasTime = true;
        take(time);
      } else warning = 'Có giờ nhưng chưa rõ ngày. Bạn hãy bổ sung thời hạn.';
    }

    if (recurring) warning = 'Lịch lặp cần được thiết lập riêng.';
    previousDay = day;
    previousEvening = hasTime && hour >= 18 && /\b(?:toi|dem)\b/.test(normalized);
    if (day) day.setUTCHours(hour, minute, 0, 0);
    const due = day ? new Date(day.getTime() - VN_OFFSET_MS) : null;

    const duration = normalized.match(
      /\b(?:(?:khoang|mat|danh|trong)\s+(\d{1,3})\s*(phut|tieng)|(\d{1,2})\s*(tieng))\b/,
    );
    const minutes =
      duration
        ? Number(duration[1] ?? duration[3]) *
          ((duration[2] ?? duration[4]) === 'tieng' ? 60 : 1)
        : null;
    if (duration) {
      take(duration);
      const prefix = normalized.slice(0, duration.index);
      const glue = prefix.match(/\s+(?:va can|trong)\s*$/);
      if (glue) take(glue);
    }
    const label = normalized.match(/(?:^|,)\s*(high|medium|low)\s*(?=,|$)/);
    if (label) take(label);
    take(normalized.match(/^uu tien (?:cao|thap)\s*:\s*/));
    take(normalized.match(/\b(?:dung quen|nho|ranh thi|khi ranh|minh phai)\s+/));
    take(normalized.match(/,\s*khong gap$/));
    take(normalized.match(/,\s*viec nay quan trong$/));

    let title = '';
    let cursor = 0;
    for (const span of spans.sort((a, b) => a.start - b.start)) {
      if (span.start > cursor) title += chunk.slice(cursor, span.start);
      cursor = Math.max(cursor, span.end);
    }
    title += chunk.slice(cursor);
    title = title
      .replace(/\s+/g, ' ')
      .replace(/\s*(?:trước|lúc|vào|hạn|deadline|đến hạn)\s*$/iu, '')
      .replace(/,\s*,/g, ',')
      .replace(/^(?:mình phải|nhớ)\s+/iu, '')
      .replace(/^[\s,:\-]+|[\s,:\-]+$/g, '')
      .trim();
    if (!title) title = chunk;
    title = title.charAt(0).toLocaleUpperCase('vi-VN') + title.slice(1);

    const urgent = /\b(gap|khan cap|quan trong|uu tien cao)\b/.test(normalized);
    const low = /\b(khong gap|uu tien thap|luc ranh|khi ranh|ranh thi)\b/.test(normalized);
    const priority: Priority = label
      ? label[1] as Priority
      : low
      ? 'low'
      : urgent
      ? 'high'
      : due && due.getTime() - reference.getTime() < 86400000
      ? 'high'
      : 'medium';

    return {
      id: uuidv4(),
      title,
      due: due?.toISOString() ?? null,
      hasTime,
      priority,
      minutes: minutes && minutes <= 1440 ? minutes : null,
      selected: true,
      warning,
    };
  });
}

