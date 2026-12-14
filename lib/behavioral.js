export const THEMES = [
  ['conflict', 'Conflict'],
  ['failure', 'Failure or mistake'],
  ['leadership', 'Leadership'],
  ['deadline', 'Tight deadline'],
  ['teamwork', 'Teamwork'],
  ['initiative', 'Initiative'],
  ['learning', 'Learning fast'],
  ['disagreement', 'Disagreeing with a decision'],
]
export const THEME_KEYS = THEMES.map((t) => t[0])
export const THEME_LABEL = Object.fromEntries(THEMES)

export const QUESTIONS = [
  { q: 'Tell me about a time you had a conflict with a teammate.', theme: 'conflict' },
  { q: 'Describe a time you made a mistake or shipped a bug. What did you do?', theme: 'failure' },
  { q: 'Tell me about a project that did not go as planned.', theme: 'failure' },
  { q: 'Give an example of leading or guiding others without formal authority.', theme: 'leadership' },
  { q: 'Tell me about a time you mentored someone.', theme: 'leadership' },
  { q: 'Describe a time you delivered under a very tight deadline.', theme: 'deadline' },
  { q: 'Tell me about working closely with a team to solve a hard problem.', theme: 'teamwork' },
  { q: 'Describe something you started or improved without being asked.', theme: 'initiative' },
  { q: 'What is the achievement you are most proud of, and why?', theme: 'initiative' },
  { q: 'Tell me about a time you had to learn a new technology quickly.', theme: 'learning' },
  { q: 'Tell me about a time you disagreed with a technical decision. What happened?', theme: 'disagreement' },
  { q: 'Describe a time you pushed back on a manager or client.', theme: 'disagreement' },
]