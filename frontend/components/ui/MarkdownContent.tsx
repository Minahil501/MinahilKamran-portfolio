import ReactMarkdown from "react-markdown";

export function MarkdownContent({ content, className }: { content: string; className?: string }) {
  return (
    <div className={className}>
      <ReactMarkdown
        components={{
          a: (props) => <a {...props} target="_blank" rel="noreferrer noopener" className="text-accent hover:text-accent-hover" />,
          h1: (props) => <h2 {...props} className="mt-6 font-display text-2xl font-semibold text-text-primary" />,
          h2: (props) => <h3 {...props} className="mt-5 font-display text-xl font-semibold text-text-primary" />,
          h3: (props) => <h4 {...props} className="mt-4 font-display text-lg font-semibold text-text-primary" />,
          ul: (props) => <ul {...props} className="list-inside list-disc space-y-1.5" />,
          ol: (props) => <ol {...props} className="list-inside list-decimal space-y-1.5" />,
          p: (props) => <p {...props} className="leading-relaxed" />,
          code: (props) => <code {...props} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
