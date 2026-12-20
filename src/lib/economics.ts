export function acquisitionShare(production: number, acquisition: number) {
  const total = production + acquisition;
  if (!Number.isFinite(total) || production < 0 || acquisition < 0 || total <= 0)
    throw new RangeError("Use nonnegative costs and a positive finite total");
  return (acquisition / total) * 100;
}
