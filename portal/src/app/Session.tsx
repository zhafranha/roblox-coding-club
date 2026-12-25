import { ArrowRight, Clock, LockKeyhole } from 'lucide-react'
import { useParams } from 'react-router'
import type { Detail, Week } from '../content/schema'
import {
  ActionLink,
  Badge,
  Card,
  LearningObjectives,
  LessonLayout,
  PageHeader,
  Panel,
} from '../design'
import { useCatalog } from '../i18n/catalog'
import { msg } from '../i18n/locale'
import { weekPath } from '../progress/model'
import { schedule, Trail, Unavailable } from './shared'
import { ui } from './strings'

type Session = NonNullable<Detail['session']>

function LockedKey() {
  return (
    <div className="session-key">
      <LockKeyhole size={18} aria-hidden />
      <div>
        <h3>{msg('Session Key')}</h3>
        <p className="small muted">{msg('Available after the live session.')}</p>
      </div>
    </div>
  )
}

function SessionMeta({ week, minutes }: { week: Week; minutes: number }) {
  return (
    <div className="cluster small muted">
      <Badge tone="info">{ui.week(week.order)}</Badge>
      <Clock size={16} aria-hidden />
      {msg('{{minutes}} minutes', { minutes })}
    </div>
  )
}

export function SessionCard({ week, session }: { week: Week; session?: Session }) {
  if (!session) return null
  return (
    <Panel
      title={msg('Weekly Session')}
      action={<SessionMeta week={week} minutes={session.minutes} />}
    >
      <h3>{session.title}</h3>
      <p>{session.description}</p>
      <div>
        <ActionLink to={weekPath(week.id) + '/weekly-session'}>
          {msg('View Session')}
          <ArrowRight aria-hidden />
        </ActionLink>
      </div>
      <LockedKey />
    </Panel>
  )
}

export function SessionPage() {
  const { weekId } = useParams()
  const { course, details } = useCatalog()
  const week = course.weeks.find((w) => w.id === weekId)
  const session = details.find((d) => d.weekId === weekId)?.session
  if (!session || week?.status !== 'released')
    return <Unavailable locked={week?.status === 'upcoming'} />
  return (
    <>
      <Trail
        current={msg('Weekly Session')}
        items={[schedule, { label: ui.week(week.order), to: weekPath(week.id) }]}
      />
      <SessionMeta week={week} minutes={session.minutes} />
      <PageHeader title={session.title} description={session.description} />
      <LessonLayout
        aside={
          <>
            <Panel title={msg('Recommended preparation')}>
              <p>{session.preparation}</p>
            </Panel>
            <Panel title={msg('Required tools')}>
              <p>{session.tools}</p>
            </Panel>
          </>
        }
      >
        <LearningObjectives objectives={session.objectives} />
        <Panel title={msg('Session activities')}>
          <ol className="session-agenda">
            {session.agenda.map((item, i) => (
              <li key={item.title}>
                <Badge tone="info">{i + 1}</Badge>
                <div>
                  <h3>{item.title}</h3>
                  <p className="muted small">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
        <Card className="pad stack">
          <h2>{msg('After the session')}</h2>
          <p>{session.nextSteps}</p>
          <LockedKey />
        </Card>
      </LessonLayout>
    </>
  )
}
