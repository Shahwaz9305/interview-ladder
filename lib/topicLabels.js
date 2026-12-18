// One place for topic names. They come from data/topics.js, so adding a topic there updates every page.
import { topics } from '@/data/topics'

export const TOPIC_LABEL = Object.fromEntries(topics.map((t) => [t.slug, t.name]))