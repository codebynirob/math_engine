export const XP_PER_STEP = 10;

export function calculateTotalXp(solvedStepsCount: number): number {
  return Math.max(0, solvedStepsCount) * XP_PER_STEP;
}

export function calculateAccuracyPercentage(
  correctChecks: number,
  totalChecks: number,
): number {
  if (totalChecks <= 0) {
    return 100;
  }
  const ratio = Math.min(1, Math.max(0, correctChecks / totalChecks));
  return Math.round(ratio * 100);
}

/**
 * Inserts a math quick-insert token at the cursor selection and returns the
 * updated string and ideal next caret position (e.g. inside `\sqrt{}`).
 */
export function insertMathToken(
  currentValue: string,
  selectionStart: number,
  selectionEnd: number,
  token: string,
): { value: string; cursorPos: number } {
  const safeStart = Math.max(0, Math.min(selectionStart, currentValue.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, currentValue.length));
  const before = currentValue.slice(0, safeStart);
  const selected = currentValue.slice(safeStart, safeEnd);
  const after = currentValue.slice(safeEnd);

  if (token === '\\sqrt{}') {
    const inserted = `\\sqrt{${selected}}`;
    return {
      value: before + inserted + after,
      cursorPos: before.length + 6 + selected.length,
    };
  }

  const inserted = token;
  return {
    value: before + inserted + after,
    cursorPos: before.length + inserted.length,
  };
}
