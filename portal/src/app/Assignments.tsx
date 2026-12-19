import { ShortAnswers } from '../learning/ShortAnswers'
import { msg } from '../i18n/locale'
import { useCatalog } from '../i18n/catalog'
import { useParams } from 'react-router'
import { ClipboardList, ExternalLink } from 'lucide-react'
import { catalog } from 'virtual:club-content'
import type { Detail } from '../content/schema'
import {
  AssignmentChecklist,
  Badge,
  Card,
  Checkbox,
  LessonActivityRow,
  LessonLayout,
  Panel,
  ProgressBar,
  PageHeader,
} from '../design'
import { taskPath, toggle, weekPath } from '../progress/model'
import { useProgress } from '../progress/context'
import { ui } from './strings'
import { More, Trail, Unavailable } from './shared'

const week = (id: string) => catalog.course.weeks.find((w) => w.id === id)!
export function TaskRows({ items, title }: { items: Detail[]; title: string }) {
  const catalog = useCatalog()

  const { summary } = useProgress()
  return (
    <section className="stack">
      <h2>{title}</h2>
      <Card>
        {items.length ? (
          items.map(({ weekId, assignment: a }) => {
            const score = summary.assignment(a)
            return (
              <LessonActivityRow
                key={a.id}
                title={a.title}
                status={score.status}
                to={taskPath(a.id)}
                meta={ui.week(week(weekId).order) + ' · ' + ui.steps(score.done, score.total)}
                tone="code"
                icon={ClipboardList}
              />
            )
          })
        ) : (
          <p className="pad muted small">{catalog.details.length ? ui.caughtUp : ui.noTasks}</p>
        )}
      </Card>
    </section>
  )
}
export function Assignments() {
  const catalog = useCatalog()

  return (
    <>
      <Trail current={ui.assignments} />
      <PageHeader
        title={ui.assignments}
        description={
          catalog.details.length && catalog.details.every((d) => d.assignment.localReview)
            ? ui.noLink
            : ui.disclaimer
        }
      />
      <TaskRows title={ui.task} items={catalog.details} />
    </>
  )
}
export function AssignmentPage() {
  const catalog = useCatalog()

  const { assignmentId } = useParams()
  const { data, summary, update } = useProgress()
  const detail = catalog.details.find((d) => d.assignment.id === assignmentId)
  if (!detail) return <Unavailable />
  const { assignment: a, weekId } = detail
  const score = summary.assignment(a)
  return (
    <>
      <Trail current={a.title} items={[{ label: ui.assignments, to: '/assignments' }]} />
      <PageHeader
        title={a.title}
        description={ui.week(week(weekId).order)}
        action={<More to={weekPath(weekId)} label={ui.overview} />}
      />
      <LessonLayout
        aside={
          <>
            <AssignmentChecklist title={ui.checks}>
              {a.checklist.map((c) => (
                <Checkbox
                  key={c.id}
                  label={c.label}
                  checked={data.checklist[c.id] ?? false}
                  onChange={(e) => {
                    const checked = e.target.checked
                    update((p) => ({ ...p, checklist: { ...p.checklist, [c.id]: checked } }))
                  }}
                />
              ))}
              <ProgressBar label={ui.steps(score.done, score.total)} value={score.percent} />
            </AssignmentChecklist>
            <Panel title={ui.submission}>
              {a.submissionUrl ? (
                <a href={a.submissionUrl} className="btn primary" target="_blank" rel="noreferrer">
                  {ui.send}
                  <ExternalLink aria-hidden />
                </a>
              ) : (
                <p className="muted small">{ui.noLink}</p>
              )}
              {!a.localReview && <p className="small">{ui.disclaimer}</p>}
              {a.localReview ? (
                <p role="status">
                  {msg(
                    'Complete the checklist for local progress. Nothing is sent to your teacher.',
                  )}
                </p>
              ) : (
                <>
                  <Checkbox
                    label={ui.confirm}
                    checked={score.submitted}
                    onChange={(e) => {
                      const checked = e.target.checked
                      update((p) => ({ ...p, submittedIds: toggle(p.submittedIds, a.id, checked) }))
                    }}
                  />
                  <div role="status">
                    <Badge tone={score.submitted ? 'info' : 'neutral'}>
                      {score.submitted ? ui.reported : ui.notReported}
                    </Badge>
                  </div>
                </>
              )}
            </Panel>
          </>
        }
      >
        <Card className="pad flow">
          {(['objectives', 'requirements', 'instructions', 'criteria', 'challenges'] as const).map(
            (k) =>
              a[k].length ? (
                <section className="stack" key={k}>
                  <h2>{ui[k]}</h2>
                  {k === 'instructions' ? (
                    <ol className="list-decimal pl-5">
                      {a[k].map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="bullets">
                      {a[k].map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ) : null,
          )}
        </Card>
        <Panel title={ui.drafts}>
          <p className="muted small">{ui.privacy}</p>
          <ShortAnswers fields={a.reflections} />
        </Panel>
      </LessonLayout>
    </>
  )
}
