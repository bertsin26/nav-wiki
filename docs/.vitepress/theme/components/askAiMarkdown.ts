const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (char) => ESCAPES[char])
}

/** Applied to already-escaped text, so only our own tags are injected. */
function inline(escaped: string): string {
  return escaped
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    )
    .replace(
      /(?<![("'>\w])(https?:\/\/[^\s<)"']+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    )
}

const HEADING = /^#{1,6}\s+/
const BULLET = /^\s*[-*]\s+/
const FENCE = /^\s*```/
const TABLE_ROW = /^\s*\|/
const SEPARATOR_CELL = /^:?-{2,}:?$/

/**
 * Minimal markdown to HTML for answers coming from the DeepWiki MCP.
 * Everything is escaped first, so untrusted content cannot inject markup.
 */
export function renderAnswer(markdown: string): string {
  const lines = escapeHtml(markdown).split('\n')
  const out: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    if (FENCE.test(line)) {
      const code: string[] = []
      i++
      while (i < lines.length && !FENCE.test(lines[i])) {
        code.push(lines[i])
        i++
      }
      i++
      out.push(`<pre><code>${code.join('\n')}</code></pre>`)
      continue
    }

    if (TABLE_ROW.test(line)) {
      const rows: string[][] = []
      while (i < lines.length && TABLE_ROW.test(lines[i])) {
        rows.push(
          lines[i]
            .trim()
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((cell) => cell.trim())
        )
        i++
      }
      const body = rows.filter((row) => !row.every((cell) => SEPARATOR_CELL.test(cell)))
      const [head, ...rest] = body
      if (head) {
        out.push(
          '<table><thead><tr>' +
            head.map((cell) => `<th>${inline(cell)}</th>`).join('') +
            '</tr></thead><tbody>' +
            rest
              .map((row) => '<tr>' + row.map((cell) => `<td>${inline(cell)}</td>`).join('') + '</tr>')
              .join('') +
            '</tbody></table>'
        )
      }
      continue
    }

    const heading = line.match(HEADING)
    if (heading) {
      out.push(`<p class="ask-ai__h">${inline(line.replace(HEADING, ''))}</p>`)
      i++
      continue
    }

    if (BULLET.test(line)) {
      const items: string[] = []
      while (i < lines.length && BULLET.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(BULLET, ''))}</li>`)
        i++
      }
      out.push(`<ul>${items.join('')}</ul>`)
      continue
    }

    const paragraph: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !FENCE.test(lines[i]) &&
      !TABLE_ROW.test(lines[i]) &&
      !HEADING.test(lines[i]) &&
      !BULLET.test(lines[i])
    ) {
      paragraph.push(inline(lines[i]))
      i++
    }
    out.push(`<p>${paragraph.join('<br>')}</p>`)
  }

  return out.join('')
}
