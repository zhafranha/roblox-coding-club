import { useState, useRef } from 'react'
import { SessionCard } from './Session'
import { activityStatus } from './activityStatus'
import { msg } from '../i18n/locale'
import { useCatalog } from '../i18n/catalog'
import { Link, useParams } from 'react-router'

import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Library,
  LockKeyhole,
  Megaphone,
  Target,
} from 'lucide-react'
import {
  Button,
  EmptyState,
  Tabs,
  Accordion,
  ActionLink,
  Badge,
  Card,
  LearningObjectives,
  LessonActivityRow,
  LessonLayout,
  PageHeader,
  Panel,
  PhaseHeading,
  ProgressBar,
  WeekCard,
} from '../design'
import type { Week } from '../content/schema'
import { useProgress } from '../progress/context'
import { lessonPath, weekPath } from '../progress/model'
import { activityLabel } from '../learning/extension'
import { TaskRows } from './Assignments'
import { Related } from './Resources'
import { Trail, More, Neighbors, Unavailable, schedule } from './shared'
import { ui } from './strings'
import { CourseArt } from './CourseArt'

function Roadmap({ weeks }: { weeks: Week[] }) {
  const { summary } = useProgress()
  return (
    <Card>
      {weeks.map((w) => {
        const result = summary.week(w)
        const locked = w.status === 'upcoming'
        const row = (
          <>
            <span className="num">
              <span className="sr-only">{ui.filterWeek} </span>
              {String(w.order).padStart(2, '0')}
            </span>
            <div>
              <strong>{w.title}</strong>
              {w.id === summary.current?.id && <p className="small text-link-icon">{ui.current}</p>}
            </div>
            <Badge tone={locked ? 'neutral' : result.finished ? 'success' : 'info'}>
              {locked ? (
                <>
                  <LockKeyhole size={14} aria-hidden />
                  {ui.upcoming}
                </>
              ) : result.status === 'Not started' ? (
                ui.available
              ) : (
                msg(result.status)
              )}
            </Badge>
          </>
        )
        return locked ? (
          <div className="week-line" key={w.id}>
            {row}
          </div>
        ) : (
          <Link className="week-line" key={w.id} to={weekPath(w.id)}>
            {row}
          </Link>
        )
      })}
    </Card>
  )
}
const filters = [
  { label: 'All', status: null },
  { label: 'Not Started', status: 'Not started' },
  { label: 'In Progress', status: 'In progress' },
  { label: 'Completed', status: 'Complete' },
] as const
const filterKey = 'coding-club:roblox-coding-club:weekly-filter'

function initialFilter() {
  try {
    const stored = localStorage.getItem(filterKey)
    return Math.max(
      0,
      filters.findIndex((f) => f.label === stored),
    )
  } catch {
    return 0
  }
}

function Topics({
  week,
  title,
  filterable = false,
}: {
  week: Week
  title: string
  filterable?: boolean
}) {
  const { topics } = useCatalog()
  const { summary, data } = useProgress()
  const [active, setActive] = useState(initialFilter)
  const rows = topics
    .filter((t) => t.weekId === week.id)
    .map((t) => {
      const result = summary.topic(t)
      const status = activityStatus(t, result.status, data)
      return { t, status, result }
    })
  function select(index: number) {
    setActive(index)
    try {
      localStorage.setItem(filterKey, filters[index]!.label)
    } catch {
      /* Preference is optional. */
    }
  }
  function list(items: typeof rows) {
    return (
      <Card>
        {items.length ? (
          items.map(({ t, result, status }) => (
            <LessonActivityRow
              key={t.id}
              title={t.title}
              to={lessonPath(t)}
              icon={BookOpen}
              status={status}
              meta={ui.steps(result.done, result.total)}
            />
          ))
        ) : (
          <EmptyState title={msg('No activities match this filter.')}>
            <Button
              variant="quiet"
              onClick={() => {
                select(0)
                tabGroup.current?.querySelector<HTMLButtonElement>('[role=tab]')?.focus()
              }}
            >
              {msg('Show all activities')}
            </Button>
          </EmptyState>
        )}
      </Card>
    )
  }
  const tabGroup = useRef<HTMLDivElement>(null)
  return (
    <section className="stack">
      <h2>{title}</h2>
      {filterable ? (
        <div className="weekly-filters" ref={tabGroup}>
          <Tabs
            label={title}
            selected={active}
            onSelect={select}
            items={filters.map(({ label, status }, i) => {
              const items = status === null ? rows : rows.filter((row) => row.status === status)
              return {
                id: label,
                label: msg(label) + ' (' + items.length + ')',
                panel: i === active ? list(items) : null,
              }
            })}
          />
        </div>
      ) : (
        list(rows)
      )}
    </section>
  )
}
export function Home() {
  const { course, details } = useCatalog()

  const {
    summary: { current, overall, resume, pending },
    data,
  } = useProgress()
  const detail = details.find((d) => d.weekId === current?.id)
  return (
    <>
      <p className="eyebrow">{ui.home}</p>
      <PageHeader title={data.lastRoute ? ui.back : ui.welcome} description={course.description} />
      <WeekCard
        art={<CourseArt />}
        week={
          current
            ? ui.current + ' · ' + ui.week(current.order)
            : ui.stats(course.phases.length, course.weeks.length)
        }
        title={current?.title ?? ui.preTitle}
        summary={detail?.description ?? ui.preSummary}
      >
        {resume ? (
          <ActionLink to={lessonPath(resume)}>
            {ui.resume}
            <span className="sr-only"> · {resume.title}</span>
            <ArrowRight aria-hidden />
          </ActionLink>
        ) : (
          <ActionLink to="/schedule">
            {ui.viewSchedule}
            <ArrowRight aria-hidden />
          </ActionLink>
        )}
        {current && (
          <ActionLink variant="quiet" to={weekPath(current.id)}>
            {ui.overview}
          </ActionLink>
        )}
      </WeekCard>
      <LessonLayout
        aside={
          <>
            <Card className="pad stack">
              <h2 className="cluster">
                <Target size={20} aria-hidden />
                {ui.progressTitle}
              </h2>
              <ProgressBar
                label={ui.weekCount(overall.done, overall.total)}
                value={overall.percent}
              />
              <More label={ui.viewProgress} to="/progress" />
            </Card>
            <Card className="pad stack">
              <h2 className="cluster">
                <Megaphone size={20} aria-hidden />
                {ui.news}
              </h2>
              {course.announcements.length ? (
                course.announcements.map((a) => (
                  <div key={a.id}>
                    <h3>{a.title}</h3>
                    <p className="muted small mt-2">{a.message}</p>
                  </div>
                ))
              ) : (
                <p className="small muted">{ui.noNews}</p>
              )}
            </Card>
            <Panel title={ui.links}>
              <div>
                {[
                  { to: '/resources', icon: Library, label: ui.library },
                  { to: '/schedule', icon: CalendarDays, label: ui.schedule },
                  { to: '/help', icon: CircleHelp, label: ui.helpTitle },
                ].map(({ to, icon: Icon, label }) => (
                  <Link className="quick" key={to} to={to}>
                    <Icon size={18} aria-hidden />
                    {label}
                    <ChevronRight className="ml-auto muted" size={16} aria-hidden />
                  </Link>
                ))}
              </div>
            </Panel>
          </>
        }
      >
        {current ? (
          <Topics filterable week={current} title={ui.activities} />
        ) : (
          <>
            <section className="stack">
              <h2>{ui.roadmap}</h2>
              <Roadmap weeks={course.weeks.slice(0, 4)} />
              <More to="/schedule" label={ui.schedule} />
            </section>
            <Panel title={ui.activities}>
              <p className="muted small">{ui.noActivities}</p>
            </Panel>
          </>
        )}
        <TaskRows items={pending} title={ui.upcomingTasks} />
        {current && <SessionCard week={current} session={detail?.session} />}
      </LessonLayout>
    </>
  )
}
export function Schedule() {
  const { course } = useCatalog()

  return (
    <>
      <Trail current={ui.schedule} />
      <PageHeader title={ui.schedule} description={ui.order} />
      {course.phases.map((p) => (
        <section key={p.id} className="stack">
          <PhaseHeading title={p.title} phase={ui.phase(p.order)} />
          {p.description && <p>{p.description}</p>}
          <Roadmap weeks={course.weeks.filter((w) => w.phaseId === p.id)} />
        </section>
      ))}
    </>
  )
}
export function WeekPage() {
  const { course, details, topics } = useCatalog()

  const { weekId } = useParams()
  const { summary, data } = useProgress()
  const w = summary.released.find((item) => item.id === weekId)
  const d = details.find((item) => item.weekId === weekId)
  if (!w || !d)
    return (
      <Unavailable
        locked={course.weeks.some((item) => item.id === weekId && item.status === 'upcoming')}
      />
    )
  const score = summary.week(w)
  return (
    <>
      <Trail current={ui.week(w.order)} items={[schedule]} />
      <PageHeader title={w.title} description={d.description} />
      <LessonLayout
        aside={
          <>
            <Panel title={ui.weekProgress}>
              <ProgressBar value={score.percent} label={ui.steps(score.done, score.total)} />
            </Panel>
            <Related ids={d.resourceIds} />
          </>
        }
      >
        <LearningObjectives objectives={d.objectives} />
        {d.sections?.map((section) => (
          <Accordion title={section.title} key={section.title}>
            <ul className="bullets">
              {section.instructions.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Accordion>
        ))}
        <Topics title={ui.topics} week={w} />
        <TaskRows title={ui.task} items={[d]} />
        <SessionCard week={w} session={d.session} />
        <Panel title={ui.actions}>
          {topics
            .filter((t) => t.weekId === w.id)
            .map((t) => (
              <section key={t.id} className="stack">
                <h3>{t.title}</h3>
                {t.activities.map((a) => (
                  <div key={a.id} className="split small">
                    <span>{activityLabel(a) ?? ui.pendingActivity}</span>
                    {data.completedIds.includes(a.id) ? (
                      <Badge tone="success">{ui.complete}</Badge>
                    ) : (
                      <Badge>{ui.notStarted}</Badge>
                    )}
                  </div>
                ))}
              </section>
            ))}
        </Panel>
      </LessonLayout>
      <Neighbors
        items={summary.released.map((week) => ({
          label: ui.week(week.order),
          to: weekPath(week.id),
        }))}
        path={weekPath(w.id)}
      />
    </>
  )
}
export function Help() {
  return (
    <>
      <Trail current={ui.help} />
      <PageHeader title={ui.helpTitle} />
      {ui.faq.map(([q, a]) => (
        <Accordion key={q} title={q}>
          <p>{a}</p>
        </Accordion>
      ))}
      <More label={ui.viewProgress} to="/progress" />
    </>
  )
}
