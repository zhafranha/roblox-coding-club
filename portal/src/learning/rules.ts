import type { Kind } from './activity'
import type { ExecutionResult } from './runtime'
export type Question = Kind<'quiz' | 'boolean' | 'multiple'>
export type Program = Kind<'challenge' | 'debugging'>
export function answers(q: Question, given: number[]) {
  const expected =
    q.type === 'quiz'
      ? [q.config.correctIndex]
      : q.type === 'boolean'
        ? [q.config.answer ? 0 : 1]
        : q.config.correctIndices
  const correct = given.length === expected.length && expected.every((i) => given.includes(i))
  return { correct, complete: correct || (q.config.require === 'attempt' && given.length > 0) }
}
export function normalize(text: string, mode: 'exact' | 'tokens' | 'lines' = 'lines') {
  const value = text.replace(/\r\n?/g, '\n')
  if (mode === 'exact') return value
  if (mode === 'tokens') return value.trim().replace(/\s+/g, ' ')
  return value
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trimEnd()
}
export function matches(text: string, c: Pick<Program['config'], 'expected' | 'whitespace'>) {
  return normalize(text, c.whitespace) === normalize(c.expected, c.whitespace)
}
export function passed(a: Program, result: ExecutionResult, source: string, reason: string) {
  const c = a.config
  return (
    result.status === 'completed' &&
    matches(result.output, c) &&
    (!(a.type === 'debugging' || c.requireChange) || source.trim() !== c.starter.trim()) &&
    (!c.reasoning || !!reason.trim())
  )
}
export function move(order: number[], at: number, by: number) {
  const next = order.slice(),
    to = at + by
  if (at < 0 || at >= next.length || to < 0 || to >= next.length) return next
  next.splice(to, 0, next.splice(at, 1)[0]!)
  return next
}
export function evaluate(c: Kind<'simulation'>['config'], step: number, flag: boolean) {
  const tick = Math.min(Math.max(step, 0), c.iterations)
  const value = c.start + c.delta * tick
  const unlocked = flag && value >= c.threshold
  const finished = tick === c.iterations
  return { value, unlocked, finished, met: c.goal === 'unlock' ? unlocked : finished }
}
