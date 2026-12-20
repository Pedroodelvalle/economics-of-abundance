export function listeningEstimate(
  annualHours: number,
  quarterlyUsers: [number, number, number, number],
) {
  const meanUsers = quarterlyUsers.reduce((sum, n) => sum + n, 0) / 4;
  const monthlyHours = Number(((annualHours * 1000) / (12 * meanUsers)).toFixed(1));
  return { annualHours, quarterlyUsers, meanUsers, monthlyHours };
}

export function acquisitionShare(production: number, acquisition: number) {
  const total = production + acquisition;
  if (!Number.isFinite(total) || production < 0 || acquisition < 0 || total <= 0)
    throw new RangeError("Use nonnegative costs and a positive finite total");
  return (acquisition / total) * 100;
}
