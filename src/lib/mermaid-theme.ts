import type { MermaidConfig } from 'mermaid'

interface Palette {
  /** The page behind the diagram. Only edge labels use it, so they cut the line cleanly. */
  background: string
  text: string
  /** Edge labels. */
  muted: string
  /** Node outlines, edges and arrowheads. */
  line: string
}

// Tailwind slate shades, as in App.vue: bg-white / dark:bg-slate-950, text-slate-900 /
// dark:text-slate-100, and the muted text-slate-600 / dark:text-slate-400.
const LIGHT: Palette = { background: '#ffffff', text: '#0f172a', muted: '#475569', line: '#64748b' }
const DARK: Palette = { background: '#020617', text: '#f1f5f9', muted: '#94a3b8', line: '#94a3b8' }

/**
 * Mermaid settings for a diagram that looks like the rest of the site: plain outlines with no fill,
 * shadow or gradient. The `base` theme is the only one meant to be customised. Newer Mermaid
 * releases draw a drop shadow and a gradient border by default, so the CSS switches those off.
 */
export function diagramConfig(dark: boolean): MermaidConfig {
  const c = dark ? DARK : LIGHT
  return {
    startOnLoad: false,
    securityLevel: 'strict',
    look: 'classic',
    theme: 'base',
    themeVariables: {
      darkMode: dark,
      background: c.background,
      primaryColor: c.background,
      primaryTextColor: c.text,
      primaryBorderColor: c.line,
      textColor: c.text,
      lineColor: c.line,
      nodeBorder: c.line,
      mainBkg: c.background,
      edgeLabelBackground: c.background,
      dropShadow: 'none',
    },
    themeCSS: `
      .node rect, .node polygon, .node circle, .node ellipse, .node path {
        fill: none !important;
        stroke: ${c.line} !important;
        stroke-width: 1.5px;
        filter: none !important;
      }
      .node rect { rx: 8px; ry: 8px; }
      .flowchart-link { stroke: ${c.line} !important; filter: none !important; }
      .marker, .arrowheadPath { fill: ${c.line} !important; stroke: ${c.line} !important; }
      .edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg {
        background-color: ${c.background} !important;
        color: ${c.muted} !important;
      }
      .edgeLabel rect { fill: ${c.background} !important; opacity: 1 !important; }
    `,
  }
}
