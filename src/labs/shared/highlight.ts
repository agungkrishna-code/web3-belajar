import { escapeHtml } from '../../lib/dom.ts';

const tsTokens =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(0x[0-9a-fA-F]+|\d[\d_]*(?:\.\d+)?n?)\b|\b(import|from|export|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|implements|type|interface|enum|as|async|await|try|catch|finally|throw|typeof|instanceof|in|of|void|null|undefined|true|false|this|super|static|public|private|protected|readonly|declare|module|namespace|satisfies|keyof|useState|useEffect|useMemo|useCallback|useRef)\b/g;
const jsonTokens = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;

function tsClass(match: RegExpExecArray) {
  if (match[1]) return 'tok-c';
  if (match[2]) return 'tok-s';
  if (match[3]) return 'tok-n';
  return 'tok-k';
}

function jsonClass(match: RegExpExecArray) {
  if (match[1]) return match[2] ? 'tok-t' : 'tok-s';
  return match[3] ? 'tok-k' : 'tok-n';
}

const languages = {
  ts: { tokens: tsTokens, classify: tsClass },
  json: { tokens: jsonTokens, classify: jsonClass },
};

export function highlightCode(code: string, language: keyof typeof languages): string {
  const { tokens, classify } = languages[language];
  let html = '';
  let last = 0;
  for (const match of code.matchAll(tokens)) {
    html += escapeHtml(code.slice(last, match.index));
    html += `<span class="${classify(match)}">${escapeHtml(match[0])}</span>`;
    last = match.index + match[0].length;
  }
  return html + escapeHtml(code.slice(last));
}
