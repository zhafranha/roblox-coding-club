import type { Kind } from './activity'
export type GuidedConfig = Kind<'guided'>['config']

export function descriptions(c: GuidedConfig) {
  const order = c.pairs.map((p) => p.id)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const other = order[j]!
    order[j] = order[i]!
    order[i] = other
  }
  if (order.every((id, i) => id === c.pairs[i]!.id)) order.push(order.shift()!)
  return order
}

export function evaluateGuided(c: GuidedConfig, values: string[]) {
  const expected = [
    ...c.pairs.map((p) => p.id),
    ...c.questions.map((q) => String(q.correctIndex)),
    ...c.blanks.map((b) => b.answer),
  ]
  const filled = expected.filter((_, i) => values[i]?.trim()).length
  const correct = expected.map((answer, i) => values[i]?.trim() === answer)
  return { filled, correct, total: expected.length, solved: correct.every(Boolean) }
}
