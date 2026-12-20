export function acquisitionShare(production: number, acquisition: number) {
  const total = production + acquisition;
  if (!Number.isFinite(total) || production < 0 || acquisition < 0 || total <= 0)
    throw new RangeError("Use nonnegative costs and a positive finite total");
  return (acquisition / total) * 100;
}

// A simple one-period comparison. Hold the audience, costs and time window fixed.
export function channelValue(
  withChannel: number,
  alone: number,
  alternative: number,
  margin: number,
) {
  if (
    ![withChannel, alone, alternative, margin].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    )
  )
    throw new RangeError("Use whole orders and nonnegative contribution in dollars");
  const extra = (withChannel - alone) * margin;
  const advantage = (withChannel - Math.max(alone, alternative)) * margin;
  if (![extra, advantage].every(Number.isSafeInteger)) throw new RangeError("Unsafe total");
  return { extra, advantage, ceiling: Math.max(0, advantage) };
}
