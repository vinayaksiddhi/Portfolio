import type { ReactNode } from 'react'

/**
 * Lightweight, zero-XSS editorial Markdown renderer using pure React elements
 * (never uses dangerouslySetInnerHTML).
 */
function safeHref(url: string): string | null {
  const trimmed = url.trim()
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:'
      ? trimmed
      : null
  } catch {
    return null
  }
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const tokenRegex =
    /(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let idx = 0

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    const k = `${keyPrefix}-${idx++}`

    if (token.startsWith('![')) {
      const m = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(token)
      const src = m ? safeHref(m[2]) : null
      if (m && src) {
        nodes.push(
          // eslint-disable-next-line @next/next/no-img-element -- Supports arbitrary Markdown article images
          <img
            key={k}
            src={src}
            alt={m[1]}
            className="w-full my-8 border border-rule-strong bg-stone"
            loading="lazy"
          />
        )
      }
    } else if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
      const href = m ? safeHref(m[2]) : null
      if (m && href) {
        const isExternal = href.startsWith('http')
        nodes.push(
          <a
            key={k}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="text-cobalt underline underline-offset-4 hover:text-vermilion transition-colors"
          >
            {m[1]}
          </a>
        )
      } else {
        nodes.push(token)
      }
    } else if (token.startsWith('**')) {
      nodes.push(
        <strong key={k} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith('*')) {
      nodes.push(
        <em key={k} className="font-serif italic text-[1.12em]">
          {token.slice(1, -1)}
        </em>
      )
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={k}
          className="font-mono text-[0.88em] bg-stone px-1.5 py-0.5 border border-rule text-ink"
        >
          {token.slice(1, -1)}
        </code>
      )
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

export default function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    if (!trimmed) {
      i++
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-7 p-5 bg-ink text-paper font-mono text-xs md:text-sm overflow-x-auto leading-relaxed border border-rule-strong"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      )
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-10 border-t border-rule-strong" />)
      i++
      continue
    }

    // Headings
    const headingMatch = /^(#{1,3})\s+(.*)$/.exec(trimmed)
    if (headingMatch) {
      const level = headingMatch[1].length
      const text = headingMatch[2]
      if (level === 1) {
        blocks.push(
          <h2
            key={`h1-${i}`}
            className="font-sans text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-ink mt-12 mb-4"
          >
            {renderInline(text, `h1-${i}`)}
          </h2>
        )
      } else if (level === 2) {
        blocks.push(
          <h3
            key={`h2-${i}`}
            className="font-sans text-2xl md:text-3xl font-medium tracking-[-0.025em] text-ink mt-10 mb-3"
          >
            {renderInline(text, `h2-${i}`)}
          </h3>
        )
      } else {
        blocks.push(
          <h4
            key={`h3-${i}`}
            className="font-mono text-xs uppercase tracking-[0.2em] text-vermilion mt-8 mb-3"
          >
            {renderInline(text, `h3-${i}`)}
          </h4>
        )
      }
      i++
      continue
    }

    // Standalone image line
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(trimmed)
    if (imgMatch) {
      const src = safeHref(imgMatch[2])
      if (src) {
        blocks.push(
          <figure key={`img-${i}`} className="my-9">
            {/* eslint-disable-next-line @next/next/no-img-element -- Supports arbitrary Markdown images */}
            <img
              src={src}
              alt={imgMatch[1]}
              className="w-full border border-rule-strong bg-stone"
              loading="lazy"
            />
            {imgMatch[1] && (
              <figcaption className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-pencil">
                {imgMatch[1]}
              </figcaption>
            )}
          </figure>
        )
      }
      i++
      continue
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="my-8 pl-6 border-l-2 border-vermilion font-serif italic text-2xl md:text-[1.75rem] leading-[1.35] text-ink/90"
        >
          {renderInline(quoteLines.join(' '), `q-${i}`)}
        </blockquote>
      )
      continue
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
        i++
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-6 space-y-2.5 pl-5 list-disc marker:text-vermilion">
          {items.map((item, idx) => (
            <li key={idx} className="font-sans text-base md:text-lg leading-[1.7] text-ink/85">
              {renderInline(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i++
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-6 space-y-2.5 pl-5 list-decimal marker:text-vermilion marker:font-mono marker:text-sm">
          {items.map((item, idx) => (
            <li key={idx} className="font-sans text-base md:text-lg leading-[1.7] text-ink/85">
              {renderInline(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      )
      continue
    }

    // Paragraph
    const paraLines: string[] = [trimmed]
    i++
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s+|>\s?|[-*]\s+|\d+\.\s+|```|---|\*\*\*|!\[)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim())
      i++
    }
    blocks.push(
      <p key={`p-${i}`} className="my-5 font-sans text-base md:text-[18px] leading-[1.78] text-ink/88">
        {renderInline(paraLines.join(' '), `p-${i}`)}
      </p>
    )
  }

  return <div className="max-w-none">{blocks}</div>
}
