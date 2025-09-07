export const calculateStreak = (completions) => {
  if (!completions || completions.length === 0) return 0;

  const sorted = completions
    .map(c => new Date(c.date))
    .sort((a, b) => b - a);

  let streak = 1;

  for (let i = 1; i < sorted.length; i++) {
    const diffDays = Math.floor(
      (sorted[i - 1] - sorted[i]) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) streak++;
    else break;
  }

  return streak;
};
