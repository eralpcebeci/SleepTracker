export function calculateSleepDuration(start: string, end: string) {
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);

  let startTotal = startHour * 60 + startMinute;
  let endTotal = endHour * 60 + endMinute;

  if (endTotal <= startTotal) {
    endTotal += 24 * 60;
  }

  return endTotal - startTotal;
}

export function calculateSleepScore(durationMinutes: number) {
  const hours = durationMinutes / 60;

  if (hours >= 8) return 95;
  if (hours >= 7) return 85;
  if (hours >= 6) return 70;
  if (hours >= 5) return 55;
  return 40;
}

export function getEnergyLevel(score: number) {
  if (score >= 85) return "Yüksek";
  if (score >= 65) return "Orta";
  return "Düşük";
}

export function formatDuration(durationMinutes: number) {
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  return `${hours}s ${minutes}dk`;
}