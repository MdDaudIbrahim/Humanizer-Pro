/**
 * Word-level difference calculator for visual comparison
 */

export function computeWordDiff(oldText, newText) {
  if (!oldText || !newText) return [];

  const oldWords = oldText.trim().split(/\s+/);
  const newWords = newText.trim().split(/\s+/);

  const diffResult = [];
  let i = 0;
  let j = 0;

  while (i < oldWords.length || j < newWords.length) {
    if (i < oldWords.length && j < newWords.length && oldWords[i] === newWords[j]) {
      diffResult.push({ type: 'same', value: newWords[j] });
      i++;
      j++;
    } else if (j < newWords.length && (!oldWords[i] || !oldWords.slice(i, i + 3).includes(newWords[j]))) {
      diffResult.push({ type: 'added', value: newWords[j] });
      j++;
    } else if (i < oldWords.length) {
      diffResult.push({ type: 'removed', value: oldWords[i] });
      i++;
    } else {
      break;
    }
  }

  return diffResult;
}
