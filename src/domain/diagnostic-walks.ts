import { chain, type Walkthrough } from './flow'
import { compensateAddWalk, transferWalk } from './generators/walk-add'
import { midpointWalk, nearBaseWalk } from './generators/walk-base'
import { decimalScaleWalk, scaleRatioWalk } from './generators/walk-div'
import { nearSquareWalk, simplifyWalk } from './generators/walk-root'
import { cubeEstimateWalk } from './generators/walk-root-estimate'
import { partialProductWalk } from './generators/walk-shared'
import { compensateSubWalk } from './generators/walk-sub'
import type { TechniqueId } from './types'

/** Counted up in three jumps, as the method steps below say. */
const GAP: Walkthrough = {
  worked: ['1003 − 786', '= 14 + 200 + 3', '= 217'],
  flow: chain(['786', '+ 14', '800', '+ 200', '1000', '+ 3', '1003', 'add the jumps', '217']),
}

/** 936 is 24 below 24 × 40, so the quotient is one less than 40. */
const MISSING: Walkthrough = {
  worked: ['936 ÷ 24', '= (960 − 24) ÷ 24', '= 40 − 1', '= 39'],
  flow: chain([
    '936 ÷ 24',
    'try 24 × 40 = 960',
    '960 is 24 above 936',
    'take back one 24',
    '40 − 1 = 39',
  ]),
}

/** The worked chain and diagram of each diagnostic problem, in the numbers that problem uses. */
export const DIAGNOSTIC_WALKS: Partial<Record<TechniqueId, Walkthrough>> = {
  'add.transfer': transferWalk(48, 37, 2),
  'add.round-compensate': compensateAddWalk(598, 267, 598, 600, 2),
  'sub.gap-count': GAP,
  'sub.round-compensate': compensateSubWalk(724, 398, 2, 400),
  'mul.partial-products': partialProductWalk(47, 6),
  'mul.midpoint': midpointWalk(48, 52, 50, 2),
  'mul.near-base': nearBaseWalk([97, 94], 100, [3, 6], false),
  'div.missing-factor': MISSING,
  'div.scale-ratio': scaleRatioWalk(735, 25, 4, 2),
  'div.decimal-scale': decimalScaleWalk('7.2', '0.24', 720, 24, 2),
  'root.simplify': simplifyWalk(6, 2),
  'root.near-square': nearSquareWalk(7, 1, 1, false),
  'root.cube-estimate': cubeEstimateWalk(5, 5, 1),
}
