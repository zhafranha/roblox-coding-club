import { msg, translated } from '../i18n/locale'
import { useState, useRef, useCallback, useEffect } from 'react'
import { Play, Square, Copy, RotateCcw } from 'lucide-react'
import {
  Button,
  Checkbox,
  HintPanel,
  Notice,
  OutputConsole,
  Textarea,
  Explanation,
} from '../design'
import type { Kind } from './activity'
import type { ExecutionResult } from './runtime'
import { passed, matches, type Program as Task } from './rules'
import { Editor } from './Editor'

// No execution provider is distributed with the static portal.
const launch = null as
  | null
  | (() => Promise<{
      runLocal: (source: string, signal: AbortSignal) => Promise<ExecutionResult>
    }>)
const stops = {
  input: 'Invalid source or limits',
  output: 'Output limit reached',
  cancelled: 'Stopped',
  memory: 'Memory limit reached',
  timeout: 'Time limit reached',
} as const
function describe(result: ExecutionResult) {
  if (result.status === 'completed') return msg('Finished')
  if (result.status === 'stopped') return msg(stops[result.reason])
  return (
    translated(
      {
        startup: 'Runtime unavailable',
        syntax: 'Syntax error',
        runtime: 'Runtime error',
        internal: 'Execution failed',
      }[result.reason],
    ) +
    ' Â· ' +
    result.message
  )
}
type Props = { activity: Task | Kind<'playground'>; done: boolean; mark: (v: boolean) => void }
export function Program({ activity: a, done, mark }: Props) {
  const starter = a.config.starter
  const [source, setSource] = useState(starter),
    [revision, bump] = useState(0)
  const [result, setResult] = useState<ExecutionResult | null>(null)
  const [running, setRunning] = useState(false)
  const [feedback, show] = useState(''),
    [copyStatus, setCopy] = useState('Copy')
  const [difference, setDifference] = useState(''),
    [hypothesis, setHypothesis] = useState(''),
    [reason, setReason] = useState('')
  const controller = useRef<AbortController | null>(null)
  const change = useCallback((value: string) => {
    controller.current?.abort()
    setSource(value)
    setResult(null)
    show('')
    setCopy('Copy')
  }, [])
  const reject = useCallback(
    () => show('Edit rejected. Use valid text within 12 KiB. The previous source is unchanged.'),
    [],
  )
  useEffect(
    () => () => {
      controller.current?.abort()
      controller.current = null
    },
    [],
  )
  function reset() {
    controller.current?.abort()
    controller.current = null
    setRunning(false)
    change(starter)
    bump((v) => v + 1)
    setDifference('')
    setHypothesis('')
    setReason('')
  }
  async function run() {
    if (!launch || controller.current) return
    const handle = new AbortController()
    controller.current = handle
    setRunning(true)
    setResult(null)
    show('')
    try {
      const { runLocal } = await launch()
      const value = await runLocal(source, handle.signal)
      if (controller.current !== handle) return
      setResult(value)
      if (a.type !== 'playground' && value.status === 'completed') {
        if (!matches(value.output, a.config))
          show('Compare the console with the expected behavior. Revise and run again.')
        else if (a.type === 'debugging' && (!difference.trim() || !hypothesis.trim()))
          show('Record the difference and your hypothesis, then test again.')
        else if (!passed(a, value, source, reason))
          show('Check that you changed the starter and answered any reasoning prompt. Run again.')
        else {
          mark(true)
          show('Output check passed.')
        }
      }
    } catch {
      if (controller.current === handle) show('Could not start the local runtime. Retry.')
    } finally {
      if (controller.current === handle) {
        controller.current = null
        setRunning(false)
      }
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setCopy('Copied')
    } catch {
      setCopy('Copy failed')
    }
  }
  return (
    <>
      <p>{a.config.instructions}</p>
      {a.type !== 'playground' && (
        <>
          <div>
            <h3>{msg('Expected result')}</h3>
            <p>{a.config.behavior}</p>
          </div>
          {a.type === 'debugging' && (
            <>
              <div>
                <h3>{msg('Actual result Â· original example')}</h3>
                <p>{a.config.actual}</p>
              </div>
              <Textarea
                disabled={running}
                label={msg('Difference')}
                value={difference}
                onChange={(e) => setDifference(e.target.value)}
              />
              <Textarea
                disabled={running}
                label={msg('Hypothesis')}
                value={hypothesis}
                onChange={(e) => setHypothesis(e.target.value)}
              />
              <h3>{msg('Test and fix')}</h3>
            </>
          )}
          {a.config.hint && <HintPanel title={msg('Hint')}>{a.config.hint}</HintPanel>}
          {a.config.reasoning && (
            <Textarea
              disabled={running}
              label={a.config.reasoning}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          )}
        </>
      )}
      <Editor key={revision} starter={starter} onChange={change} onReject={reject} />
      <div className="cluster">
        <Button disabled={!__LOCAL_LUAU__ || running} onClick={run}>
          <Play aria-hidden />
          {msg('Run')}
        </Button>
        <Button variant="secondary" disabled={!running} onClick={() => controller.current?.abort()}>
          <Square aria-hidden />
          {msg('Stop')}
        </Button>
        <Button variant="quiet" onClick={reset}>
          <RotateCcw aria-hidden />
          {msg('Reset')}
        </Button>
        <Button variant="quiet" onClick={copy}>
          <Copy aria-hidden />
          <span aria-live="polite">{translated(copyStatus)}</span>
        </Button>
      </div>
      {!__LOCAL_LUAU__ ? (
        <Notice title={msg('Execution unavailable')}>
          {msg(
            'You can edit and copy Luau here. Running code is limited to the controlled local lab.',
          )}
        </Notice>
      ) : (
        <p className="muted small">{msg('Controlled local execution Â· Standalone Luau only')}</p>
      )}
      <div role="status" aria-atomic="true" className="stack">
        <p className="mistake">
          {running
            ? msg('Runningâ€¦')
            : result
              ? describe(result)
              : __LOCAL_LUAU__
                ? msg('Ready')
                : msg('Execution disabled')}
        </p>
        {feedback && (
          <p>
            {translated(feedback)}{' '}
            {feedback === 'Output check passed.' && a.type !== 'playground' && a.config.explanation}
          </p>
        )}
      </div>
      <OutputConsole label={msg('Output')}>{result?.output ?? ''}</OutputConsole>
      {a.type === 'playground' ? (
        <Checkbox
          label={msg('I reviewed my experiment')}
          checked={done}
          onChange={(e) => mark(e.target.checked)}
        />
      ) : (
        <>
          <p className="small muted">
            {msg(
              'Matching output checks one example. Explain why your solution works and try other inputs.',
            )}
          </p>
          <HintPanel title={msg('Explanation')}>
            <Explanation title={msg('How it works')}>{a.config.explanation}</Explanation>
          </HintPanel>
        </>
      )}
    </>
  )
}
