import type { ReactNode } from 'react'

/**
 * Tarif notları için küçük ve güvenli markdown: başlık (#), madde (- / *), numaralı liste (1.),
 * **kalın**, *italik* ve bağlantılar. HTML üretmez, React öğeleri döndürür (XSS riski yok).
 */
export function Markdown({ text }: { text: string }) {
  return <div className="space-y-3 leading-relaxed">{renderBlocks(text)}</div>
}

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'p'; lines: string[] }

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []

  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd()
    const last = blocks.at(-1)
    const heading = /^(#{1,3})\s+(.*)$/.exec(line)
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line)
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line)

    if (!line.trim()) {
      // Boş satır paragrafı ya da listeyi bitirir.
      if (last && last.type !== 'heading') blocks.push({ type: 'p', lines: [] })
    } else if (heading) {
      blocks.push({ type: 'heading', level: heading[1]!.length, text: heading[2]! })
    } else if (bullet || numbered) {
      const type = bullet ? 'ul' : 'ol'
      const item = (bullet ?? numbered)![1]!
      if (last?.type === type) last.items.push(item)
      else blocks.push({ type, items: [item] })
    } else if (last?.type === 'p') {
      last.lines.push(line)
    } else {
      blocks.push({ type: 'p', lines: [line] })
    }
  }
  return blocks.filter((b) => b.type !== 'p' || b.lines.length > 0)
}

function renderBlocks(text: string): ReactNode[] {
  return parseBlocks(text).map((block, i) => {
    switch (block.type) {
      case 'heading':
        return (
          <p key={i} className={block.level === 1 ? 'text-lg font-semibold' : 'font-semibold'}>
            {renderInline(block.text)}
          </p>
        )
      case 'ul':
        return (
          <ul key={i} className="list-disc space-y-1 pl-5">
            {block.items.map((item, j) => (
              <li key={j}>{renderInline(item)}</li>
            ))}
          </ul>
        )
      case 'ol':
        return (
          <ol key={i} className="list-decimal space-y-1 pl-5">
            {block.items.map((item, j) => (
              <li key={j}>{renderInline(item)}</li>
            ))}
          </ol>
        )
      case 'p':
        return (
          <p key={i}>
            {block.lines.map((line, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {renderInline(line)}
              </span>
            ))}
          </p>
        )
    }
  })
}

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|_[^_\s][^_]*_|https?:\/\/[^\s)]+)/g

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-accent underline">
          {part}
        </a>
      )
    }
    return part
  })
}
