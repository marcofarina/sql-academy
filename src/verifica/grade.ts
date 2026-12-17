/**
 * Percentuale e voto indicativo in decimi per la pagina di correzione. Il
 * voto è una proposta per il docente: 0 punti valgono 2, i punti della soglia
 * valgono 6, il massimo vale 10; in mezzo la scala è lineare, arrotondata al
 * quarto di voto.
 */

/** Il voto più basso della scala. */
export const LOWEST_GRADE = 2;

/** Percentuale dei punti sul massimo, arrotondata all’intero. */
export function percentage(points: number, maximum: number): number {
  return maximum > 0 ? Math.round((points / maximum) * 100) : 0;
}

/** Voto indicativo in decimi, multiplo di 0,25, dai punti, dal massimo e dai punti del 6. */
export function suggestedGrade(points: number, maximum: number, threshold: number): number {
  const p = Math.min(Math.max(points, 0), maximum);
  let grade: number;
  if (p >= threshold) {
    grade = maximum > threshold ? 6 + (4 * (p - threshold)) / (maximum - threshold) : 10;
  } else {
    grade = LOWEST_GRADE + ((6 - LOWEST_GRADE) * p) / threshold;
  }
  return Math.round(grade * 4) / 4;
}

/** Scrive il voto come a scuola: 6, 6+, 6½, 7-. */
export function formatGrade(grade: number): string {
  const whole = Math.floor(grade);
  const quarter = Math.round((grade - whole) * 4);
  if (quarter === 1) return `${whole}+`;
  if (quarter === 2) return `${whole}½`;
  if (quarter === 3) return `${whole + 1}-`;
  return String(whole);
}
