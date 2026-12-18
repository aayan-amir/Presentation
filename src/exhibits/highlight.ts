// Tiny build-time highlighter: one pass, single-line tokens only, so each line can animate on its own.
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const keywords = 'const|let|var|function|return|export|default|async|await|import|from|class|new|if|for|of|in';
const token = new RegExp(`(\\/\\/[^\\n]*|<!--[^\\n]*?-->)|('(?:\\\\.|[^'\\\\\\n])*'|"(?:\\\\.|[^"\\\\\\n])*"|\`[^\`\\n]*\`)|\\b(${keywords})\\b|(\\$[a-zA-Z]+|@[A-Za-z]+)|(\\b\\d+\\b)`, 'g');
export function highlight(code: string) {
  let out = '', last = 0;
  for (const match of code.matchAll(token)) {
    out += escape(code.slice(last, match.index));
    const [text, comment, string, keyword, rune, number] = match;
    const kind = comment ? 'c' : string ? 's' : keyword ? 'k' : rune ? 'r' : number ? 'n' : '';
    out += `<span class="t-${kind}">${escape(text)}</span>`;
    last = match.index! + text.length;
  }
  return (out + escape(code.slice(last))).split('\n');
}
