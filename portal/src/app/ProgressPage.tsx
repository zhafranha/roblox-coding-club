import { msg } from '../i18n/locale'
import { useCatalog } from '../i18n/catalog'
import { useState, useLayoutEffect, useRef } from 'react'
import { Download, Upload, RotateCcw } from 'lucide-react'

import { useProgress } from '../progress/context'
import { emptyProgress, type Progress } from '../progress/storage'
import { backup, restore, weekPath } from '../progress/model'
import {
  Badge,
  Dialog,
  Button,
  PageHeader,
  Panel,
  ProgressBar,
  Card,
  LessonLayout,
  PhaseHeading,
  Divider,
} from '../design'
import { Trail, More } from './shared'
import { ui } from './strings'

function Backups() {
  const catalog = useCatalog()
  const { course } = catalog

  const { data, update } = useProgress()
  const [pending, setPending] = useState<Progress | 'reset' | null>(null)
  const [message, report] = useState<'' | 'invalid' | 'cleared' | 'restored' | 'failed'>('')
  const [busy, setBusy] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  // The busy state disables the file picker. Restore focus before the modal opens.
  useLayoutEffect(() => {
    if (pending && pending !== 'reset' && !busy) picker.current?.focus()
  }, [pending, busy])
  function save() {
    const url = URL.createObjectURL(
      new Blob([backup(course.id, data)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = course.id + '-progress.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  async function choose(file: File) {
    setBusy(true)
    report('')
    try {
      const parsed = restore(await file.text(), catalog)
      if (parsed) setPending(parsed)
      else report('invalid')
    } catch {
      report('invalid')
    } finally {
      setBusy(false)
    }
  }
  function confirm() {
    if (!pending) return
    const reset = pending === 'reset'
    const ok = update(() => (reset ? emptyProgress() : pending), true)
    report(ok ? (reset ? 'cleared' : 'restored') : 'failed')
    setPending(null)
  }
  return (
    <Panel title={ui.backup}>
      <p className="small muted">
        {ui.backupHint} {msg('Use one tab at a time. Your backup includes your drafts.')}
      </p>
      <Button onClick={save}>
        <Download aria-hidden />
        {ui.export}
      </Button>
      <Divider />
      <label className="stack small">
        <strong className="cluster">
          <Upload size={17} aria-hidden />
          {ui.import}
        </strong>
        <input
          ref={picker}
          className="file"
          type="file"
          disabled={busy}
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void choose(file)
          }}
        />
      </label>
      <p role="status" className="small">
        {message && ui[message]}
      </p>
      <Button disabled={busy} variant="secondary" onClick={() => setPending('reset')}>
        <RotateCcw aria-hidden />
        {ui.reset}
      </Button>
      <Dialog
        open={!!pending}
        title={pending === 'reset' ? ui.resetPrompt : ui.replacePrompt}
        onClose={() => setPending(null)}
      >
        <p>{ui.warning}</p>
        <div className="cluster">
          <Button variant="secondary" onClick={() => setPending(null)}>
            {ui.cancel}
          </Button>
          <Button onClick={confirm}>{pending === 'reset' ? ui.reset : ui.replace}</Button>
        </div>
      </Dialog>
    </Panel>
  )
}
export function ProgressPage() {
  const { course } = useCatalog()

  const { summary } = useProgress()
  const { overall } = summary
  return (
    <>
      <Trail current={ui.progress} />
      <PageHeader title={ui.progress} description={ui.local} />
      <LessonLayout aside={<Backups />}>
        <Panel title={ui.progressTitle}>
          <ProgressBar label={ui.weekCount(overall.done, overall.total)} value={overall.percent} />
          <p className="muted small">{ui.rules}</p>
        </Panel>
        {course.phases.map((p) => {
          const weeks = course.weeks.filter((w) => w.phaseId === p.id)
          const score = summary.group(weeks)
          return (
            <Card key={p.id} className="stack pad">
              <PhaseHeading phase={ui.phase(p.order)} title={p.title} />
              <ProgressBar label={ui.weekCount(score.done, score.total)} value={score.percent} />
              {weeks.map((w) => (
                <div key={w.id} className="split small">
                  {w.status === 'released' ? (
                    <>
                      <More label={ui.week(w.order) + ' · ' + w.title} to={weekPath(w.id)} />
                      <Badge tone={summary.week(w).finished ? 'success' : 'info'}>
                        {msg(summary.week(w).status)}
                      </Badge>
                    </>
                  ) : (
                    <>
                      <span>{ui.week(w.order) + ' · ' + w.title}</span>
                      <Badge>{ui.upcoming}</Badge>
                    </>
                  )}
                </div>
              ))}
            </Card>
          )
        })}
      </LessonLayout>
    </>
  )
}
