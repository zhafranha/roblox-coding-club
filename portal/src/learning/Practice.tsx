import { ShortAnswers } from '../learning/ShortAnswers'
import { msg } from '../i18n/locale'
import { lazy, useState } from 'react'
import { LockKeyhole, LockKeyholeOpen, Plus, RotateCcw } from 'lucide-react'
import { Button, Checkbox, Notice, HintPanel, CodeBlock } from '../design'
import { useProgress } from '../progress/context'
import type { Kind } from './activity'
import { evaluate } from './rules'

const Example = lazy(() => import('./Editor').then(({ Example }) => ({ default: Example })))
export function Simulation({
  config: c,
  achieve,
}: {
  config: Kind<'simulation'>['config']
  achieve: () => void
}) {
  const [tick, setTick] = useState(0),
    [flag, setFlag] = useState(false)
  const state = evaluate(c, tick, flag)
  function change(i: number, on: boolean) {
    setTick(i)
    setFlag(on)
    if (evaluate(c, i, on).met) achieve()
  }
  const Lock = state.unlocked ? LockKeyholeOpen : LockKeyhole
  return (
    <>
      <p className="small muted">{msg('Educational model · No Roblox Studio execution')}</p>
      <p>{c.instructions}</p>
      <div className="sim-state stack">
        <div className="split">
          <div>
            <p className="eyebrow">{c.variable}</p>
            <strong className="sim-value">{state.value}</strong>
          </div>
          <span className="cluster">
            <Lock aria-hidden />
            {state.unlocked ? msg('Unlocked') : msg('Locked')}
          </span>
        </div>
        <div className="sim-track" aria-hidden>
          {Array.from({ length: c.iterations }, (_, i) => (
            <span key={i} data-on={i < tick} />
          ))}
        </div>
        <div role="status">
          {msg('Iteration {{a}} of {{b}}', { a: tick, b: c.iterations })} · {c.variable} ={' '}
          {state.value} · {state.unlocked ? msg('Unlocked') : msg('Locked')}
        </div>
        <code>
          {state.value} &gt;= {c.threshold} and {String(flag)} → {String(state.unlocked)}
        </code>
      </div>
      <Checkbox label={c.flag} checked={flag} onChange={(e) => change(tick, e.target.checked)} />
      <div className="cluster">
        <Button disabled={state.finished} onClick={() => change(tick + 1, flag)}>
          <Plus aria-hidden />
          {msg('Step')} ({c.delta > 0 ? '+' : ''}
          {c.delta})
        </Button>
        <Button
          variant="secondary"
          disabled={state.finished}
          onClick={() => change(c.iterations, flag)}
        >
          {msg('Run remaining steps')}
        </Button>
        <Button variant="quiet" onClick={() => change(0, false)}>
          <RotateCcw aria-hidden />
          {msg('Reset')}
        </Button>
      </div>
      {state.met ? (
        <Notice tone="success" title={msg('Goal reached')}>
          {c.explanation}
        </Notice>
      ) : (
        <Notice title={msg('Check the condition')}>
          {c.hint ?? msg('What must be true for the gate to open?')}
        </Notice>
      )}
    </>
  )
}
type Manual = { done: boolean; mark: (v: boolean) => void }
export function Worksheet({
  config: c,
  done,
  mark,
}: { config: Kind<'worksheet'>['config'] } & Manual) {
  const { data } = useProgress()
  const ready = !c.requireAll || c.fields.every((f) => data.reflections[f.id]?.trim())
  return (
    <>
      <p className="small muted">
        {msg('Drafts stay in this browser and are included in backups. Avoid personal details.')}
      </p>
      <ShortAnswers
        fields={c.fields}
        onClear={() => {
          if (c.requireAll && done) mark(false)
        }}
      />
      {!ready && <p className="muted small">{msg('Fill every field to confirm completion.')}</p>}
      <Checkbox
        label={c.label ?? msg('I reviewed my design')}
        disabled={!ready && !done}
        checked={done}
        onChange={(e) => mark(e.target.checked)}
      />
    </>
  )
}
export function Studio({
  guide: g,
  done,
  mark,
}: { guide: NonNullable<Kind<'studio'>['config']['guide']> } & Manual) {
  const { data, update } = useProgress()
  const ready = g.checklist.every((f) => data.checklist[f.id])
  return (
    <>
      <Notice title={msg('In Roblox Studio')}>{g.objective}</Notice>
      <h3>{msg('Required objects')}</h3>
      <ul className="bullets">
        {g.objects.map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ul>
      <CodeBlock label={msg('Explorer hierarchy')} language="text" code={g.hierarchy} />
      <h3>{msg('Steps')}</h3>
      <ol className="list-decimal pl-5">
        {g.steps.map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ol>
      {!g.codeFrom && <Example code={g.code} label={msg('Studio example')} />}
      <h3>{msg('Expected result')}</h3>
      <p>{g.expected}</p>
      <h3>{msg('Test in Studio')}</h3>
      <ul className="bullets">
        {g.testing.map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ul>
      <HintPanel title={msg('Common mistakes')}>
        <ul className="bullets">
          {g.mistakes.map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ul>
      </HintPanel>
      <h3>{msg('Completion checklist')}</h3>
      {g.checklist.map((f) => (
        <Checkbox
          key={f.id}
          label={f.label}
          checked={data.checklist[f.id] ?? false}
          onChange={(e) => {
            const checked = e.target.checked
            update((p) => ({ ...p, checklist: { ...p.checklist, [f.id]: checked } }))
            if (!checked && done) mark(false)
          }}
        />
      ))}
      <Checkbox
        label={msg('I tested this in Studio')}
        checked={done}
        disabled={!ready && !done}
        onChange={(e) => mark(e.target.checked)}
      />
    </>
  )
}
