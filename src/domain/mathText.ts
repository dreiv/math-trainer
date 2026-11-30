/** A stretch of a sentence: ordinary words, or an equation to set in a number font. */
export interface Segment {
  text: string
  math: boolean
}

const NUM = String.raw`\d+(?:\.\d+)?%?`
const VAR = String.raw`\b[A-Za-z]\b`
// `6√2`, `√(36`, `5²)`: an optional coefficient, a root sign, or a number or letter in brackets.
const ATOM = String.raw`(?:(?:${NUM})?[√∛]\(?${NUM}|\(?(?:${NUM}|${VAR}))[²³]?\)?`
const OP = String.raw`[+−×÷=≈/^]`
const RUN = new RegExp(String.raw`(?:[=≈]\s*)?${ATOM}(?:\s*${OP}\s*${ATOM})*`, 'g')

/**
 * Splits a sentence into words and equations, so the numbers can be drawn in a tabular font. A
 * stretch only counts as an equation if it contains an operator: "ends in 5" stays as words.
 */
export function splitMath(text: string): Segment[] {
  const out: Segment[] = []
  const push = (piece: string, math: boolean) => {
    if (piece === '') return
    const last = out.at(-1)
    if (last && last.math === math) last.text += piece
    else out.push({ text: piece, math })
  }
  let at = 0
  for (const match of text.matchAll(RUN)) {
    const found = match[0]
    push(text.slice(at, match.index), false)
    push(found, new RegExp(OP).test(found))
    at = match.index + found.length
  }
  push(text.slice(at), false)
  return out
}
