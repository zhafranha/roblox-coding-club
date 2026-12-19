import { msg } from '../i18n/locale'
import { lazy, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react'
import {
  Badge,
  Button,
  Checkbox,
  IconButton,
  HintPanel,
  Notice,
  RadioGroup,
  Textarea,
} from '../design'
import type { Kind } from './activity'
import { answers, matches, move, type Question } from './rules'
const Example = lazy(() => import('./Editor').then(({ Example }) => ({ default: Example })))

export function Feedback({
  correct,
  explanation,
}: {
  correct: boolean | null
  explanation: string
}) {
  return (
    <div role="status" aria-atomic="true">
      {correct !== null && (
        <Notice
          tone={correct ? 'success' : 'warning'}
          title={correct ? msg('Correct') : msg('Try again')}
        >
          {explanation}
        </Notice>
      )}
    </div>
  )
}
function Actions({
  disabled,
  check,
  reset,
}: {
  disabled?: boolean
  check: () => void
  reset: () => void
}) {
  return (
    <div className="cluster">
      <Button disabled={disabled} onClick={check}>
        {msg('Check answer')}
      </Button>
      <Button variant="quiet" onClick={reset}>
        <RotateCcw aria-hidden />
        {msg('Reset')}
      </Button>
    </div>
  )
}
type Props<T> = { activity: T; achieve: () => void }
export function Knowledge({ activity: a, achieve }: Props<Question>) {
  const [given, set] = useState<number[]>([])
  const [result, show] = useState<boolean | null>(null)
  const choices = a.type === 'boolean' ? [msg('True'), msg('False')] : a.config.choices
  function change(indices: number[]) {
    set(indices)
    show(null)
  }
  function check() {
    const answer = answers(a, given)
    show(answer.correct)
    if (answer.complete) achieve()
  }
  return (
    <>
      {a.type === 'multiple' ? (
        <fieldset>
          <legend>{a.config.prompt}</legend>
          <p className="small muted">{msg('Select all that apply.')}</p>
          {choices.map((v, i) => (
            <Checkbox
              key={i}
              label={v}
              checked={given.includes(i)}
              onChange={(e) =>
                change(e.target.checked ? [...given, i] : given.filter((j) => j !== i))
              }
            />
          ))}
        </fieldset>
      ) : (
        <RadioGroup
          legend={a.config.prompt}
          options={choices.map((label, index) => ({ label, value: String(index) }))}
          value={String(given[0] ?? '')}
          onChange={(e) => change([Number(e.target.value)])}
        />
      )}
      {a.config.require === 'attempt' && (
        <p className="small muted">
          {msg('One attempt completes this activity. You can keep practicing.')}
        </p>
      )}
      <Actions check={check} disabled={!given.length} reset={() => change([])} />
      <Feedback
        correct={result}
        explanation={
          result
            ? (a.config.explanation ?? msg('Your answer matches the expected choice.'))
            : (a.config.incorrect ?? msg('Revisit the choices and try a different answer.'))
        }
      />
    </>
  )
}
export function Sequence({ activity: { config: c }, achieve }: Props<Kind<'sequencing'>>) {
  const original = c.steps.map((_, i) => i)
  const [order, set] = useState(original)
  const [error, mark] = useState<number | null>(null)
  const [announcement, say] = useState<{ step: number; position: number } | 'reset' | null>(null)
  const list = useRef<HTMLOListElement>(null)
  const focusIndex = useRef<number | null>(null)
  useLayoutEffect(() => {
    const index = focusIndex.current
    if (index === null) return
    focusIndex.current = null
    list.current?.children[index]
      ?.querySelector<HTMLButtonElement>('button:not(:disabled)')
      ?.focus()
  }, [order])
  function shift(at: number, d: number) {
    focusIndex.current = at + d
    const next = move(order, at, d)
    set(next)
    mark(null)
    say({ step: order[at]!, position: at + d + 1 })
  }
  function check() {
    const mismatch = order.findIndex((v, i) => c.order[i] !== v)
    mark(mismatch)
    if (mismatch < 0) achieve()
  }
  return (
    <>
      <p>{c.prompt}</p>
      <ol ref={list} className="stack">
        {order.map((id, i) => (
          <li className="step-row" key={id}>
            <Badge tone={i === error ? 'warning' : 'info'}>{i + 1}</Badge>
            <span>{c.steps[id]}</span>
            <div className="cluster">
              <IconButton
                label={msg('Move {{step}} up', { step: c.steps[id]! })}
                icon={ArrowUp}
                disabled={!i}
                onClick={() => shift(i, -1)}
              />
              <IconButton
                label={msg('Move {{step}} down', { step: c.steps[id]! })}
                icon={ArrowDown}
                disabled={i === order.length - 1}
                onClick={() => shift(i, 1)}
              />
            </div>
          </li>
        ))}
      </ol>
      <p className="sr-only" role="status">
        {announcement === 'reset'
          ? msg('Order reset')
          : announcement &&
            msg('{{step}} moved to position {{n}}', {
              step: c.steps[announcement.step]!,
              n: announcement.position,
            })}
      </p>
      <Actions
        check={check}
        reset={() => {
          set(original)
          mark(null)
          say('reset')
        }}
      />
      <Feedback
        correct={error === null ? null : error === -1}
        explanation={
          error === -1
            ? c.explanation
            : msg('Review step {{n}}.', { n: (error ?? 0) + 1 }) +
              ' ' +
              (c.hint ?? msg('Which instruction needs to happen first?'))
        }
      />
    </>
  )
}
export function Prediction({ activity: { config: c }, achieve }: Props<Kind<'prediction'>>) {
  const [value, set] = useState('')
  const [result, show] = useState<boolean | null>(null)
  return (
    <>
      <Example code={c.source} />
      {c.title && c.hint && <HintPanel title={msg('Hint')}>{c.hint}</HintPanel>}
      <Textarea
        label={msg('What will this print?')}
        placeholder={c.placeholder}
        hint={msg('Use a new line for each print call.')}
        value={value}
        maxLength={4096}
        onChange={(e) => {
          set(e.target.value)
          show(null)
        }}
      />
      <Actions
        check={() => {
          const ok = matches(value, c)
          show(ok)
          if (ok) achieve()
        }}
        reset={() => {
          show(null)
          set('')
        }}
      />
      <Feedback
        correct={result}
        explanation={
          result
            ? (c.explanation ?? msg('The output matches.'))
            : (c.hint ?? msg('Trace each variable from top to bottom.'))
        }
      />
      {result === false && c.explanation && (
        <HintPanel title={msg('Show explanation')}>{c.explanation}</HintPanel>
      )}
    </>
  )
}
