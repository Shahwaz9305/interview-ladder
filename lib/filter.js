import { levels } from '@/data/topics';

export function byLevel(list, topic, level) {
  return list.filter(
    q => q.topic === topic && (!levels.includes(level) || q.level === level)
  );
}