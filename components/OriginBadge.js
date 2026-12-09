const labels = {
  github: { text: 'From GitHub', style: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
  gemini: { text: 'AI generated', style: 'bg-violet-500/15 text-violet-600 dark:text-violet-400' },
  manual: { text: 'Written by me', style: 'bg-accent/15 text-accent' },
};

export default function OriginBadge({ origin }) {
  const item = labels[origin];
  if (!item) return null;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${item.style}`}>
      {item.text}
    </span>
  );
}