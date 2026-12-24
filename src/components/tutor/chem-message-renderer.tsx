"use client";

import React from "react";
import katex from "katex";

/**
 * Menormalkan makro kimia non-standar (seperti \ce{...} atau <=>) agar selalu
 * ter-render mulus pada KaTeX standar tanpa ekstensi mhchem.
 */
export function normalizeChemLatex(rawTex: string): string {
  let tex = rawTex.trim();

  // Ubah panah teks umum di dalam blok math menjadi simbol kesetimbangan KaTeX
  tex = tex.replace(/<=>/g, "\\rightleftharpoons ");
  tex = tex.replace(/<->/g, "\\rightleftharpoons ");

  // Konversi sederhana \ce{...} menjadi \mathrm{...} dengan subskrip angka otomatis
  tex = tex.replace(/\\ce\{([^{}]*)\}/g, (_match, inner: string) => {
    const converted = inner
      .replace(/<=>|<->|⇌/g, " \\rightleftharpoons ")
      .replace(/->|→/g, " \\rightarrow ")
      .replace(/([A-Za-z)\]])(\d+)/g, "$1_{$2}");
    return `\\mathrm{${converted}}`;
  });

  // Ganti karakter unicode ⇌ atau Δ bila terselip di dalam blok LaTeX
  tex = tex.replace(/⇌/g, "\\rightleftharpoons ");

  return tex;
}

function renderKatexHtml(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(normalizeChemLatex(tex), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
      maxExpand: 100,
      maxSize: 50,
      output: "html",
    });
  } catch {
    return tex;
  }
}

type InlineToken =
  | { kind: "text"; value: string }
  | { kind: "math-inline"; tex: string }
  | { kind: "bold"; value: string }
  | { kind: "italic"; value: string }
  | { kind: "code"; value: string };

/**
 * Memecah satu baris teks menjadi token inline: math ($...$ atau \(...\)),
 * code (`...`), bold (**...**), italic (*...*), dan teks biasa.
 */
export function tokenizeInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  // Urutan prioritas: \(...\), $...$, `...`, **...**, *...*
  const pattern =
    /\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$|`([^`\n]+?)`|\*\*([^\n]+?)\*\*|\*([^*\n]+?)\*/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: "text", value: text.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ kind: "math-inline", tex: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ kind: "math-inline", tex: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ kind: "code", value: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ kind: "bold", value: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ kind: "italic", value: match[5] });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ kind: "text", value: text.slice(lastIndex) });
  }

  return tokens;
}

function InlineRichText({ text }: { text: string }) {
  const tokens = tokenizeInline(text);

  return (
    <>
      {tokens.map((tok, idx) => {
        switch (tok.kind) {
          case "math-inline":
            return (
              <span
                key={idx}
                className="mx-0.5 inline-block align-baseline text-foreground"
                dangerouslySetInnerHTML={{
                  __html: renderKatexHtml(tok.tex, false),
                }}
              />
            );
          case "bold":
            return (
              <strong key={idx} className="font-semibold text-foreground">
                <InlineRichText text={tok.value} />
              </strong>
            );
          case "italic":
            return (
              <em key={idx} className="italic">
                <InlineRichText text={tok.value} />
              </em>
            );
          case "code":
            return (
              <code
                key={idx}
                className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12.5px] text-primary"
              >
                {tok.value}
              </code>
            );
          case "text":
          default:
            return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
        }
      })}
    </>
  );
}

type Segment =
  | { type: "math-block"; tex: string }
  | { type: "markdown"; content: string };

/**
 * Memisahkan blok rumus $$...$$ atau \[...\] dari teks markdown lainnya.
 */
export function splitBlockMathSegments(raw: string): Segment[] {
  const segments: Segment[] = [];
  const blockPattern = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockPattern.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "markdown",
        content: raw.slice(lastIndex, match.index),
      });
    }
    const tex = (match[1] ?? match[2] ?? "").trim();
    if (tex.length > 0) {
      segments.push({ type: "math-block", tex });
    }
    lastIndex = blockPattern.lastIndex;
  }

  if (lastIndex < raw.length) {
    segments.push({ type: "markdown", content: raw.slice(lastIndex) });
  }

  return segments;
}

function isTableRow(line: string): boolean {
  const t = line.trim();
  return t.startsWith("|") && t.endsWith("|") && t.split("|").length >= 3;
}

function isTableSeparator(line: string): boolean {
  return /^\|[\s\-:|]+\|$/.test(line.trim());
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function MarkdownBlocks({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Garis pemisah horizontal
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      elements.push(
        <hr key={`hr-${i}`} className="my-2.5 border-border/70" />
      );
      i += 1;
      continue;
    }

    // Heading (#, ##, ###, ####)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      elements.push(
        <h4
          key={`h-${i}`}
          className="mt-2.5 mb-1 text-sm font-bold tracking-tight text-primary"
        >
          <InlineRichText text={headingMatch[2]} />
        </h4>
      );
      i += 1;
      continue;
    }

    // Tabel Markdown (misalnya tabel M-R-S stoikiometri kesetimbangan)
    if (
      isTableRow(trimmed) &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableCells(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(parseTableCells(lines[i]));
        i += 1;
      }
      elements.push(
        <div
          key={`tbl-${i}`}
          className="my-2.5 overflow-x-auto rounded-xl border border-border bg-background/70"
        >
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-accent/50 text-xs font-bold text-primary">
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-3 py-2">
                    <InlineRichText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {r.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2">
                      <InlineRichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="my-2 rounded-r-xl border-l-3 border-primary bg-accent/45 px-3.5 py-2 text-xs leading-relaxed text-foreground/90 sm:text-sm"
        >
          <InlineRichText text={quoteLines.join(" ")} />
        </blockquote>
      );
      continue;
    }

    // Daftar berurut (1. ..., 2. ...) beserta baris lanjutan yang menjorok
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: { num: string; lines: string[] }[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        const m = /^(\d+)[.)]\s+(.+)$/.exec(lines[i].trim());
        const itemLines: string[] = m ? [m[2]] : [lines[i].trim()];
        const num = m ? m[1] : String(items.length + 1);
        i += 1;

        while (
          i < lines.length &&
          lines[i].trim() !== "" &&
          /^\s{2,}/.test(lines[i]) &&
          !/^\d+[.)]\s+/.test(lines[i].trim())
        ) {
          itemLines.push(lines[i].trim());
          i += 1;
        }

        items.push({ num, lines: itemLines });
        while (
          i < lines.length &&
          lines[i].trim() === "" &&
          i + 1 < lines.length &&
          /^\d+[.)]\s+/.test(lines[i + 1].trim())
        ) {
          i += 1;
        }
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-2 space-y-2">
          {items.map((it, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm leading-relaxed"
            >
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-accent font-mono text-[11px] font-bold text-primary">
                {it.num}
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                {it.lines.map((ln, lIdx) => (
                  <div key={lIdx}>
                    <InlineRichText text={ln} />
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Daftar butir (- ... atau * ... atau • ...)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5">
          {items.map((it, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm leading-relaxed">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
              <div className="min-w-0 flex-1">
                <InlineRichText text={it} />
              </div>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraf biasa (gabungkan baris berurutan yang bukan blok khusus)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,4}\s+|[-*•]\s+|\d+[.)]\s+|>\s?|-{3,}|\*{3,}|\|)/.test(
        lines[i].trim()
      )
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    elements.push(
      <p key={`p-${i}`} className="text-sm leading-relaxed text-foreground/95">
        <InlineRichText text={paraLines.join(" ")} />
      </p>
    );
  }

  return <>{elements}</>;
}

export function ChemMessageRenderer({ content }: { content: string }) {
  const segments = splitBlockMathSegments(content);

  return (
    <div className="space-y-2.5">
      {segments.map((seg, idx) => {
        if (seg.type === "math-block") {
          return (
            <div
              key={`math-${idx}`}
              className="my-2 overflow-x-auto rounded-xl border border-primary/20 bg-accent/40 px-4 py-3 text-center text-foreground"
              dangerouslySetInnerHTML={{
                __html: renderKatexHtml(seg.tex, true),
              }}
            />
          );
        }
        return <MarkdownBlocks key={`md-${idx}`} content={seg.content} />;
      })}
    </div>
  );
}
