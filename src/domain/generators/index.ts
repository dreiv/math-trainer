import { chance, type Rng } from '../rng'
import { TECHNIQUES, type Level, type TechniqueId } from '../techniques'
import type { Problem } from '../types'
import { addDecimals, addPlaceValue, addRoundCompensate, addTransfer } from './add'
import { addComplementsList } from './add-list'
import { subEqualAdjust, subGapCount, subNegative, subRoundCompensate, subSequential } from './sub'
import { divFactorDivisor, divMissingFactor, divRemainder } from './div'
import { divApprox, divDecimalScale, divScaleRatio } from './div-scale'
import { mulMidpoint, mulNearBase, mulSquareNearBase } from './mul-base'
import { mulConvenient, mulDoubleHalve, mulEndsIn5, mulNearRound, mulPartialProducts } from './mul'
import { pctChange, pctOf } from './pct'
import { rootNearSquare, rootPerfect, rootSimplify } from './root'
import { rootCubePerfect } from './root-cube'
import { rootCubeEstimate, rootNewton, rootScaled } from './root-estimate'
import type { Generator } from './types'

/** Probability that a problem is a decoy (level 2 and up). */
export const DECOY_CHANCE = 0.2

export const GENERATORS: Record<TechniqueId, Generator> = {
  'add.place-value': addPlaceValue,
  'add.round-compensate': addRoundCompensate,
  'add.transfer': addTransfer,
  'add.complements-list': addComplementsList,
  'add.decimals': addDecimals,
  'sub.gap-count': subGapCount,
  'sub.round-compensate': subRoundCompensate,
  'sub.equal-adjust': subEqualAdjust,
  'sub.sequential': subSequential,
  'sub.negative': subNegative,
  'mul.convenient': mulConvenient,
  'mul.partial-products': mulPartialProducts,
  'mul.near-round': mulNearRound,
  'mul.double-halve': mulDoubleHalve,
  'mul.ends-in-5': mulEndsIn5,
  'mul.midpoint': mulMidpoint,
  'mul.square-near-base': mulSquareNearBase,
  'mul.near-base': mulNearBase,
  'div.missing-factor': divMissingFactor,
  'div.remainder': divRemainder,
  'div.factor-divisor': divFactorDivisor,
  'div.scale-ratio': divScaleRatio,
  'div.decimal-scale': divDecimalScale,
  'div.approx': divApprox,
  'pct.of': pctOf,
  'pct.change': pctChange,
  'root.perfect': rootPerfect,
  'root.simplify': rootSimplify,
  'root.cube-perfect': rootCubePerfect,
  'root.near-square': rootNearSquare,
  'root.scaled': rootScaled,
  'root.newton': rootNewton,
  'root.cube-estimate': rootCubeEstimate,
}

/** Build a full problem. Draws the decoy flag first (level 2+), then hands the rng to the generator. */
export function generate(techniqueId: TechniqueId, level: Level, rng: Rng, id: string): Problem {
  const decoy = level >= 2 && chance(rng, DECOY_CHANCE)
  const body = GENERATORS[techniqueId]({ rng, level, decoy })
  const technique = TECHNIQUES.find((t) => t.id === techniqueId)
  if (!technique) throw new Error(`unknown technique: ${techniqueId}`)
  return { id, techniqueId, family: technique.family, level, ...body }
}
