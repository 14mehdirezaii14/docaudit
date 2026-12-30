'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Braces, Check, Copy, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { copyText, downloadTextFile, slugify } from '@/lib/format'
import { buildExtractionPayload } from '@/lib/invoice-utils'
import type { Invoice } from '@/types/invoice'

const TOKEN_PATTERN =
  /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b/g

function highlightLine(line: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let cursor = 0
  let key = 0
  let match = TOKEN_PATTERN.exec(line)

  while (match !== null) {
    if (match.index > cursor) nodes.push(line.slice(cursor, match.index))

    if (match[1]) {
      if (match[2]) {
        nodes.push(
          <span key={key++} className="text-primary">
            {match[1]}
          </span>,
        )
        nodes.push(
          <span key={key++} className="text-muted-foreground">
            {match[2]}
          </span>,
        )
      } else {
        nodes.push(
          <span key={key++} className="text-chart-2">
            {match[1]}
          </span>,
        )
      }
    } else if (match[3]) {
      nodes.push(
        <span key={key++} className="text-chart-4">
          {match[3]}
        </span>,
      )
    } else {
      nodes.push(
        <span key={key++} className="text-chart-3">
          {match[0]}
        </span>,
      )
    }

    cursor = match.index + match[0].length
    match = TOKEN_PATTERN.exec(line)
  }

  if (cursor < line.length) nodes.push(line.slice(cursor))
  TOKEN_PATTERN.lastIndex = 0
  return nodes
}

export function RawJsonTab({ invoice }: { invoice: Invoice }) {
  const [copied, setCopied] = useState(false)

  const json = useMemo(
    () => JSON.stringify(buildExtractionPayload(invoice), null, 2),
    [invoice],
  )
  const highlightedLines = useMemo(() => {
    const lines = json.split('\n')
    return lines.map((line) => highlightLine(line))
  }, [json])

  const fileName = useMemo(() => {
    const base =
      slugify(invoice.merchant.value) || slugify(invoice.fileName.replace(/\.[^.]+$/, '')) || 'document'
    const reference = slugify(invoice.invoiceNumber.value) || invoice.id
    return `${base}-${reference}.json`
  }, [invoice])

  const handleCopy = async () => {
    const ok = await copyText(json)
    if (!ok) {
      toast.error('Clipboard access was blocked by the browser')
      return
    }
    setCopied(true)
    toast.success('Extraction JSON copied to clipboard')
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleDownload = () => {
    downloadTextFile(fileName, json)
    toast.success(`Downloaded ${fileName}`)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Braces className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate font-mono text-[12px] text-foreground">{fileName}</span>
          <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
            {highlightedLines.length} lines
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="xs" onClick={handleCopy} aria-live="polite">
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copied' : 'Copy JSON'}
          </Button>
          <Button variant="outline" size="xs" onClick={handleDownload}>
            <Download />
            Download
          </Button>
        </div>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-auto bg-muted/30">
        <pre
          aria-label="Extracted invoice JSON"
          tabIndex={0}
          className="min-w-max py-4 pr-6 font-mono text-[12px] leading-[1.65]"
        >
          <code>
            {highlightedLines.map((tokens, index) => (
              <div key={index} className="flex px-4">
                <span
                  aria-hidden="true"
                  className="numeric mr-4 w-6 shrink-0 text-right text-muted-foreground/45 select-none"
                >
                  {index + 1}
                </span>
                <span className="whitespace-pre">{tokens.length > 0 ? tokens : ' '}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}
