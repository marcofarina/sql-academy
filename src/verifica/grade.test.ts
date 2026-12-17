import { describe, expect, it } from 'vitest';
import { formatGrade, percentage, suggestedGrade } from './grade.ts';

describe('voto indicativo', () => {
  it('fissa 0 punti a 2, la soglia a 6 e il massimo a 10', () => {
    expect(suggestedGrade(0, 100, 60)).toBe(2);
    expect(suggestedGrade(60, 100, 60)).toBe(6);
    expect(suggestedGrade(100, 100, 60)).toBe(10);
  });

  it('è lineare fra i punti fissi e arrotondato al quarto', () => {
    expect(suggestedGrade(80, 100, 60)).toBe(8);
    expect(suggestedGrade(30, 100, 60)).toBe(4);
    expect(suggestedGrade(63, 100, 60)).toBe(6.25);
    expect(suggestedGrade(65, 100, 60)).toBe(6.5);
    expect(suggestedGrade(67, 100, 60)).toBe(6.75);
  });

  it('regge una soglia pari al massimo', () => {
    expect(suggestedGrade(20, 20, 20)).toBe(10);
    expect(suggestedGrade(10, 20, 20)).toBe(4);
  });

  it('scrive il voto come a scuola', () => {
    expect(formatGrade(6)).toBe('6');
    expect(formatGrade(6.25)).toBe('6+');
    expect(formatGrade(7.5)).toBe('7½');
    expect(formatGrade(6.75)).toBe('7-');
    expect(formatGrade(10)).toBe('10');
  });

  it('calcola la percentuale intera', () => {
    expect(percentage(10, 30)).toBe(33);
    expect(percentage(20, 30)).toBe(67);
    expect(percentage(0, 0)).toBe(0);
  });
});
