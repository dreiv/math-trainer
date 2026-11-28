import { marked } from 'marked'

/**
 * Markdown to an HTML string. It does not sanitize: only pass text that ships with the app, such as
 * the guide, never text a person typed or imported.
 */
export function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { async: false })
}
