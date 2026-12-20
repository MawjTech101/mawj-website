interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div
      className="prose-mawj"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
