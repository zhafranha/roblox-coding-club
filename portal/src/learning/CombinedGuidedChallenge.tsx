import { useId, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button, ProgressBar, HintPanel } from '../design'
import { msg } from '../i18n/locale'
import { Example, Highlighted } from './Editor'
import { descriptions, evaluateGuided, type GuidedConfig } from './guided'
import './guided.css'

export default function CombinedGuidedChallenge({
  config: c,
  done,
  achieve,
}: {
  config: GuidedConfig
  done: boolean
  achieve: () => void
}) {
  const uid = useId()
  const [order] = useState(() => descriptions(c))
  const [answers, set] = useState<string[]>([])
  const [checked, review] = useState<boolean[]>([])
  const [returning, resume] = useState(done)
  const { filled, correct, total, solved } = evaluateGuided(c, answers)
  const submitted = checked.length === total && checked.every(Boolean)
  const reveal = returning || (submitted && solved)
  const start = c.pairs.length + c.questions.length
  const blank = (n: number) => msg('Blank {{n}}', { n: n + 1 })
  function control(i: number) {
    return {
      value: answers[i] ?? '',
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const next = answers.slice()
        next[i] = event.target.value
        set(next)
        resume(false)
        review(checked.map((v, j) => (j === i ? false : v)))
      },
      'aria-describedby': uid + '-note-' + i,
      'aria-invalid': checked[i] && !correct[i] ? true : undefined,
    }
  }
  function feedback(i: number, clue: string) {
    return (
      <span
        id={uid + '-note-' + i}
        className="small"
        data-result={checked[i] ? String(correct[i]) : undefined}
      >
        {checked[i] && (correct[i] ? msg('Correct') : msg('Try again') + ' · ' + clue)}
      </span>
    )
  }
  function check() {
    if (filled !== total) return
    review(correct.map(() => true))
    if (solved && !done) achieve()
  }
  return (
    <div className="guided stack">
      <p>{c.instructions}</p>
      <ProgressBar
        label={msg('{{a}} of {{b}} answers filled', { a: filled, b: total })}
        value={Math.round((100 * filled) / total)}
      />
      <div className="stack">
        <h3>1. {msg('Match code to its purpose')}</h3>
        {c.pairs.map((pair, i) => (
          <div className="field" key={pair.id}>
            <label htmlFor={uid + '-pair-' + i}>
              <code>{pair.code}</code>
            </label>
            <select id={uid + '-pair-' + i} {...control(i)}>
              <option value="">{msg('Choose a description')}</option>
              {order.map((id) => (
                <option value={id} key={id}>
                  {c.pairs.find((p) => p.id === id)!.description}
                </option>
              ))}
            </select>
            {answers[i] && (
              <span className="small muted">
                {c.pairs.find((p) => p.id === answers[i])?.description}
              </span>
            )}
            {feedback(i, pair.incorrect)}
          </div>
        ))}
      </div>
      <div className="stack">
        <h3>2. {msg('Choose the correct code')}</h3>
        {c.questions.map((q, n) => {
          const i = c.pairs.length + n
          return (
            <fieldset key={n}>
              <legend>{q.prompt}</legend>
              {q.options.map((code, j) => (
                <label key={j} className="choice">
                  <input
                    type="radio"
                    name={uid + '-choice-' + n}
                    {...control(i)}
                    value={j}
                    checked={answers[i] === String(j)}
                  />
                  <code>
                    {String.fromCharCode(65 + j)}. {code}
                  </code>
                </label>
              ))}
              <p className="small muted">
                {msg('Hint')} · {q.hint}
              </p>
              {feedback(i, q.incorrect)}
            </fieldset>
          )
        })}
      </div>
      <div className="stack">
        <h3>3. {msg('Complete the script')}</h3>
        <div className="cluster">
          <strong>{msg('Word bank')}</strong>
          {c.wordBank.map((word) => (
            <code className="bank-word" key={word}>
              {word}
            </code>
          ))}
        </div>
        <pre
          className="guided-template"
          tabIndex={0}
          role="region"
          aria-label={msg('Complete the script')}
        >
          <code>
            {c.template.split(/\[BLANK_\d+\]/).map((text, n) => (
              <span key={n}>
                <Highlighted code={text} />
                {n < c.blanks.length && (
                  <input
                    {...control(start + n)}
                    aria-label={blank(n)}
                    placeholder={String(n + 1)}
                    autoCapitalize="off"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    data-valid={checked[start + n] && correct[start + n] ? 'yes' : undefined}
                  />
                )}
              </span>
            ))}
          </code>
        </pre>
        <HintPanel title={msg('Hints for the blanks')}>
          {c.blanks.map((b, n) => (
            <p key={n}>
              <strong>{blank(n)}</strong> · {b.hint}
            </p>
          ))}
        </HintPanel>
        <div>
          {c.blanks.map((b, n) => (
            <div key={n}>
              {checked[start + n] && <strong className="small">{blank(n)} · </strong>}
              {feedback(start + n, b.incorrect)}
            </div>
          ))}
        </div>
      </div>
      <div className="cluster">
        <Button disabled={filled !== total} onClick={check}>
          {msg('Check Answers')}
        </Button>
        <Button
          variant="quiet"
          onClick={() => {
            set([])
            review([])
            resume(false)
          }}
        >
          <RotateCcw aria-hidden />
          {msg('Reset')}
        </Button>
      </div>
      <div role="status">
        {submitted
          ? msg('{{a}} of {{b}} correct', { a: correct.filter(Boolean).length, b: total })
          : returning
            ? msg('Your completed script is available below.')
            : null}
      </div>
      {reveal && <Example label={msg('Completed script')} code={c.completedCode} />}
    </div>
  )
}
