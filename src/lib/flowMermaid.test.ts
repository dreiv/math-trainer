import { describe, expect, it } from 'vitest'
import { chain, graph, withSkip } from '@/domain/flow'
import { flowToMermaid as toMermaid } from './flowMermaid'

/** The flowchart itself, without the layout settings in front of it. */
function flowToMermaid(flow: Parameters<typeof toMermaid>[0]): string {
  const source = toMermaid(flow)
  return source.slice(source.indexOf('flowchart TD'))
}

describe('flowToMermaid', () => {
  it('starts with compact layout settings for this diagram alone', () => {
    const source = toMermaid(chain(['1', 'x', '2']))
    expect(source.startsWith('---\nconfig:\n  flowchart:\n')).toBe(true)
    expect(source).toContain('\n---\nflowchart TD\n')
  })

  it('draws a chain top to bottom, with each operation written into the box it leads to', () => {
    const source = flowToMermaid(chain(['598 + 267', 'round up', '867', 'give 2 back', '865']))
    expect(source).toBe(
      [
        'flowchart TD',
        '  n0["598 + 267"]:::start',
        '  n1["round up → 867"]:::step',
        '  n2["give 2 back → 865"]:::answer',
        '  n0 --> n1',
        '  n1 --> n2',
      ].join('\n'),
    )
  })

  it('draws an unlabeled edge as a plain arrow and a skipped path as dashed, labelled on the arrow', () => {
    const flow = withSkip(
      graph(
        [
          ['a', 'x', 'start'],
          ['b', 'y', 'answer'],
        ],
        [['a', 'b']],
      ),
      'why',
    )
    const source = flowToMermaid(flow)
    expect(source).toContain('  a --> b')
    expect(source).toContain('  skip["why"]:::skip')
    expect(source).toContain('  a -.->|"tempting shortcut"| skip')
  })

  it('leaves a label on its arrow where several arrows meet in one box', () => {
    const source = flowToMermaid(
      graph(
        [
          ['s', 'start', 'start'],
          ['a', 'left'],
          ['b', 'right'],
          ['t', 'total', 'answer'],
        ],
        [
          ['s', 'a', 'half'],
          ['s', 'b'],
          ['a', 't', '+'],
          ['b', 't', '−'],
        ],
      ),
    )
    expect(source).toContain('  a["half → left"]:::step')
    expect(source).toContain('  t["total"]:::answer')
    expect(source).toContain('  a -->|"+"| t')
    expect(source).toContain('  b -->|"−"| t')
    expect(source).not.toContain('s -->|')
  })

  it('escapes quotes and angle brackets and turns line breaks into <br/>', () => {
    const source = flowToMermaid(graph([['a', 'say "hi" <b>\nnext', 'start']], []))
    expect(source).toContain('a["say #quot;hi#quot; #lt;b#gt;<br/>next"]:::start')
  })

  it('puts a long operation on a line of its own, above the result', () => {
    const source = flowToMermaid(
      chain(['598 + 267', 'round 598 up to 600 (+2)', '267 + 600', 'add', '867']),
    )
    expect(source).toContain('n1["round 598 up to 600 (+2)<br/>→ 267 + 600"]:::step')
    expect(source).toContain('n2["add → 867"]:::answer')
  })

  it('escapes an operation too', () => {
    const source = flowToMermaid(chain(['a', 'x > "y"', 'b']))
    expect(source).toContain('n1["x #gt; #quot;y#quot; → b"]:::answer')
  })
})
