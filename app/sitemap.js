import { topics } from '@/data/topics';

const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const sections = ['theory', 'code', 'output', 'quiz', 'revise'];

export default function sitemap() {
  const pages = ['', '/path', '/design', '/search'].map(p => ({ url: `${base}${p}` }));
  const topicPages = topics.flatMap(t =>
    sections.map(s => ({ url: `${base}/${s}/${t.slug}` }))
  );
  return [...pages, ...topicPages];
}