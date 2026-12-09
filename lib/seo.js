import { topics } from '@/data/topics';

export async function topicMeta(params, label) {
  const { topic } = await params;
  const info = topics.find(t => t.slug === topic);
  if (!info) return {};
  return {
    title: `${info.name} ${label}`,
    description: `${info.name} ${label} from beginner to senior level, with real-life examples.`,
  };
}