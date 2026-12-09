const colors = {
  Beginner: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  Mid: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  Senior: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
};

export default function LevelBadge({ level }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${colors[level] || ''}`}>
      {level}
    </span>
  );
}