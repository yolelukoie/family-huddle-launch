import { Fragment, type ReactNode } from "react";
import { plainText, type Block, type Inline } from "@/lib/yourlangcoach/articles/markdown";

const inline = (nodes: Inline[]): ReactNode =>
  nodes.map((node, i) => {
    if (node.type === "text") return <Fragment key={i}>{node.text}</Fragment>;
    if (node.type === "link") {
      return (
        <a key={i} href={node.href}>
          {inline(node.children)}
        </a>
      );
    }
    const Tag = node.type;
    return <Tag key={i}>{inline(node.children)}</Tag>;
  });

const ArticleBody = ({ blocks }: { blocks: Block[] }) => (
  <>
    {blocks.map((block, i) => {
      if (block.type === "heading") {
        const Heading = `h${block.level}` as const;
        return <Heading key={i}>{inline(block.content)}</Heading>;
      }
      if (block.type === "paragraph") {
        return (
          <p key={i}>
            {block.lines.map((line, n) => (
              <Fragment key={n}>
                {n > 0 && (
                  <>
                    <br />
                    {"\n"}
                  </>
                )}
                {inline(line)}
              </Fragment>
            ))}
          </p>
        );
      }
      // On a narrow phone each row becomes a card and data-label names its cells (index.css)
      return (
        <table key={i}>
          <thead>
            <tr>
              {block.head.map((cell, n) => (
                <th key={n} scope="col">
                  {inline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map(([name, ...rest], r) => (
              <tr key={r}>
                <th scope="row">{inline(name)}</th>
                {rest.map((cell, n) => (
                  <td key={n} data-label={plainText(block.head[n + 1] ?? [])}>
                    {inline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    })}
  </>
);

export default ArticleBody;
