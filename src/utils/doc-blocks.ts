export interface DocBlock {
  kind: 'text' | 'heading' | 'code';
  text: string;
}

const EXAMPLE_OR_HEADING = /^(```[^\n]*\n[\s\S]*?^```|#{1,6} .*)$/m;

/**
 * Splits a doc comment into its examples, its headings and the text between them. An example is taken whole, blank
 * lines included, and is given without its fences. Text may be several paragraphs.
 */
export function docBlocks(docs: string): DocBlock[] {
  return docs
    .split(EXAMPLE_OR_HEADING)
    .map((part, i): DocBlock => {
      const text = part.trim();
      if (i % 2 === 0) return { kind: 'text', text };
      if (text.startsWith('#')) return { kind: 'heading', text: text.replace(/^#+ /, '') };
      return { kind: 'code', text: text.split('\n').slice(1, -1).join('\n') };
    })
    .filter((block) => block.text !== '');
}
