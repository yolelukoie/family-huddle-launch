// The little Markdown the articles use: #, ## and ### headings, paragraphs, tables, links, bold and
// italic. A line break inside a paragraph stays a line break. Lists, quotes and code are not supported.

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong" | "em"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type Block =
  | { type: "heading"; level: 1 | 2 | 3; content: Inline[] }
  | { type: "paragraph"; lines: Inline[][] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] };

const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|\*([^*]+)\*/g;

const parseInline = (source: string): Inline[] => {
  const nodes: Inline[] = [];
  let end = 0;
  for (const match of source.matchAll(INLINE)) {
    const [whole, label, href, strong, em] = match;
    if (match.index > end) nodes.push({ type: "text", text: source.slice(end, match.index) });
    if (href) nodes.push({ type: "link", href, children: parseInline(label) });
    else nodes.push({ type: strong ? "strong" : "em", children: parseInline(strong ?? em) });
    end = match.index + whole.length;
  }
  if (end < source.length) nodes.push({ type: "text", text: source.slice(end) });
  return nodes;
};

const cells = (row: string) => row.replace(/^\||\|$/g, "").split("|").map((cell) => parseInline(cell.trim()));

export const parseMarkdown = (markdown: string): Block[] =>
  markdown
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n\s*\n/)
    .map((chunk): Block => {
      const lines = chunk.split("\n").map((line) => line.trim());
      const heading = /^(#{1,3}) (.+)$/.exec(lines[0]);
      if (heading) return { type: "heading", level: heading[1].length as 1 | 2 | 3, content: parseInline(heading[2]) };
      // The second table line is the |---|---| separator
      if (lines[0].startsWith("|")) return { type: "table", head: cells(lines[0]), rows: lines.slice(2).map(cells) };
      return { type: "paragraph", lines: lines.map(parseInline) };
    });

export const plainText = (nodes: Inline[]): string =>
  nodes.map((node) => (node.type === "text" ? node.text : plainText(node.children))).join("");

/** Questions and answers: every paragraph that opens with a bold line ending in "?". */
export const faqFrom = (blocks: Block[]) =>
  blocks.flatMap((block) => {
    if (block.type !== "paragraph" || block.lines.length < 2) return [];
    const [first, ...rest] = block.lines;
    const question = plainText(first);
    if (first.length !== 1 || first[0].type !== "strong" || !question.endsWith("?")) return [];
    return [{ question, answer: rest.map(plainText).join(" ") }];
  });
