import { levels } from '@/data/topics';
import { origins } from '@/lib/origins';

export function byLevel(list, topic, level) {
  return list.filter(
    q => q.topic === topic && (!levels.includes(level) || q.level === level)
  );
}

export function byOrigin(list, origin) {
  return origins.some(([value]) => value === origin)
    ? list.filter(q => q.origin === origin)
    : list;
}