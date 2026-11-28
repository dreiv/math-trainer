import { describe, expect, it } from 'vitest'
import { formatAnswer, formatClock, formatMs, formatNumber } from './format'
import type { Answer } from './types'

describe('formatNumber', () => {
  it('uses fixed decimals', () => {
    expect(formatNumber(2496, 0)).toBe('2496')
    expect(formatNumber(7.0711, 2)).toBe('7.07')
    expect(formatNumber(30, 1)).toBe('30.0')
  })

  it('uses a real minus sign', () => {
    expect(formatNumber(-37, 0)).toBe('\u221237')
    expect(formatNumber(-2.5, 1)).toBe('\u22122.5')
  })

  it('never shows a negative zero', () => {
    expect(formatNumber(-0.001, 2)).toBe('0.00')
    expect(formatNumber(-0, 0)).toBe('0')
  })
})

describe('formatAnswer', () => {
  it('formats exact and estimate numbers with their precision', () => {
    expect(formatAnswer({ kind: 'number', value: 2496, precision: 0, mode: 'exact' })).toBe('2496')
    expect(formatAnswer({ kind: 'number', value: 29.4, precision: 1, mode: 'exact' })).toBe('29.4')
    const root: Answer = { kind: 'number', value: 7.07, precision: 2, mode: 'estimate' }
    expect(formatAnswer(root)).toBe('7.07')
  })

  it('formats radicals', () => {
    expect(formatAnswer({ kind: 'radical', coeff: 6, radicand: 2 })).toBe('6√2')
    expect(formatAnswer({ kind: 'radical', coeff: 1, radicand: 73 })).toBe('√73')
    expect(formatAnswer({ kind: 'radical', coeff: 9, radicand: 1 })).toBe('9')
  })
})

describe('formatMs', () => {
  it('shows seconds with one decimal under a minute', () => {
    expect(formatMs(0)).toBe('0.0 s')
    expect(formatMs(12345)).toBe('12.3 s')
    expect(formatMs(59949)).toBe('59.9 s')
  })

  it('switches to m:ss at one minute', () => {
    expect(formatMs(59950)).toBe('1:00')
    expect(formatMs(65000)).toBe('1:05')
    expect(formatMs(600000)).toBe('10:00')
  })

  it('treats negative input as zero', () => {
    expect(formatMs(-5)).toBe('0.0 s')
  })
})

describe('formatClock', () => {
  it('shows minutes, seconds and tenths', () => {
    expect(formatClock(0)).toBe('00:00.0')
    expect(formatClock(7345)).toBe('00:07.3')
    expect(formatClock(65_000)).toBe('01:05.0')
    expect(formatClock(-5)).toBe('00:00.0')
  })
})
