export function splitHighlightTitle(rawTitle) {
  const text = String(rawTitle || '').trim();
  if (!text) return null;

  const marketerMatch = text.match(/^(.*?)(\bmarketer\b[,.:!?]*)(.*)$/i);
  if (marketerMatch) {
    return {
      before: marketerMatch[1],
      highlight: marketerMatch[2],
      after: marketerMatch[3],
    };
  }

  const lastWordMatch = text.match(/^(.*\s)(\S+)$/);
  if (lastWordMatch) {
    return {
      before: lastWordMatch[1],
      highlight: lastWordMatch[2],
      after: '',
    };
  }

  return { before: '', highlight: text, after: '' };
}
