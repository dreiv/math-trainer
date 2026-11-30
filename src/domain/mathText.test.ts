import { describe, expect, it } from 'vitest'
import { splitMath } from './mathText'

const words = (text: string) => ({ text, math: false })
const math = (text: string) => ({ text, math: true })

describe('splitMath', () => {
  it('sets the equation apart from the words around it', () => {
    expect(splitMath('598 is 2 below 600: 600 + 267 = 867.')).toEqual([
      words('598 is 2 below 600: '),
      math('600 + 267 = 867'),
      words('.'),
    ])
    expect(splitMath('Split 47 = 40 + 7.')).toEqual([
      words('Split '),
      math('47 = 40 + 7'),
      words('.'),
    ])
  })

  it('leaves numbers without an operator as words', () => {
    expect(splitMath('Halve 48 twice: 24; double 25 twice: 100.')).toEqual([
      words('Halve 48 twice: 24; double 25 twice: 100.'),
    ])
    expect(splitMath('83 ends in 3, so the root ends in 7.')).toHaveLength(1)
  })

  it('reads roots, powers, brackets, fractions and letters', () => {
    expect(splitMath('√36 = 6, so √72 = 6√2.')).toEqual([
      math('√36 = 6'),
      words(', so '),
      math('√72 = 6√2'),
      words('.'),
    ])
    expect(splitMath('n × (n + 1) = 6 × 7 = 42.')).toEqual([
      math('n × (n + 1) = 6 × 7 = 42'),
      words('.'),
    ])
    expect(splitMath('5 + 5/(3 × 5²) ≈ 5.07.')[0]).toEqual(math('5 + 5/(3 × 5²) ≈ 5.07'))
    expect(splitMath('35% = 10% + 5%.')[0]).toEqual(math('35% = 10% + 5%'))
  })

  it('starts an equation at a leading equals sign', () => {
    expect(splitMath('= 2496.')).toEqual([math('= 2496'), words('.')])
  })

  it('never splits a word on a single letter', () => {
    expect(splitMath('Newton: a quarter of it')).toEqual([words('Newton: a quarter of it')])
  })

  it('returns the text unchanged when joined', () => {
    const text = 'Take off one 56: 5600 − 56 = 5544, so (x + N/x) / 2 ≈ 3.073.'
    expect(
      splitMath(text)
        .map((s) => s.text)
        .join(''),
    ).toBe(text)
  })
})
