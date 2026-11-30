import type { MermaidConfig } from 'mermaid'

interface Palette {
  /** The page behind the diagram. Only edge labels use it, so they cut the line cleanly. */
  background: string
  text: string
  /** Edge labels. */
  muted: string
  /** Node outlines, edges and arrowheads. */
  line: string
  /** The answer node. */
  accent: string
  /** A shortcut that does not fit. */
  warn: string
}

// Tailwind slate shades, as in App.vue: bg-white / dark:bg-slate-950, text-slate-900 /
// dark:text-slate-100, and the muted text-slate-600 / dark:text-slate-400.
// The accent is indigo-600 / indigo-400 and the warning amber-700 / amber-400, as in the panels.
const LIGHT: Palette = {
  background: '#ffffff',
  text: '#0f172a',
  muted: '#475569',
  line: '#64748b',
  accent: '#4f46e5',
  warn: '#b45309',
}
const DARK: Palette = {
  background: '#020617',
  text: '#f1f5f9',
  muted: '#94a3b8',
  line: '#94a3b8',
  accent: '#818cf8',
  warn: '#fbbf24',
}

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
      .node.start rect { stroke-width: 2px !important; }
      .node.answer rect { stroke: ${c.accent} !important; stroke-width: 2.5px !important; }
      .node.answer .nodeLabel, .node.answer .nodeLabel p { font-weight: 600; }
      .node.skip rect { stroke: ${c.warn} !important; stroke-dasharray: 5 4; }
      .node.skip .nodeLabel, .node.skip .nodeLabel p { color: ${c.muted} !important; }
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
