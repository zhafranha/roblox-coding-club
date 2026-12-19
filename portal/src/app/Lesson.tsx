import { useLocale } from '../i18n/locale'
import { useCatalog } from '../i18n/catalog'
import { lazy, Suspense, useLayoutEffect, isValidElement, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { catalog, lessons } from 'virtual:club-content'
import { ActivitySlot } from '../learning/extension'
import {
  LearningObjectives,
  LessonHeading,
  LessonLayout,
  CodeBlock,
  Explanation,
  HintPanel,
  Loading,
  AssignmentChecklist,
  ProgressBar,
  Card,
  Badge,
} from '../design'
import { lessonPath, weekPath, required } from '../progress/model'
import { useProgress } from '../progress/context'
import { Trail, Unavailable, schedule, Neighbors } from './shared'
import { Related } from './Resources'
import { ui } from './strings'

function InlineActivity({ id }: { id: string }) {
  const catalog = useCatalog()

  const { topicId } = useParams()
  const topic = catalog.topics.find((t) => t.id === topicId)!
  const activity = topic.activities.find((a) => a.id === id)!
  return (
    <div className="stack">
      {!required(topic).includes(id) && <Badge>{ui.optional}</Badge>}
      <ActivitySlot activity={activity} />
    </div>
  )
}
const bodies = new Map(catalog.topics.map((t) => [t.id, lazy(lessons[t.id]!)]))
const Example = lazy(() =>
  import('../learning/Editor').then(({ Example }) => ({ default: Example })),
)
function Pre({ children }: { children?: ReactNode }) {
  if (
    isValidElement<{ children?: ReactNode; className?: string }>(children) &&
    typeof children.props.children === 'string'
  ) {
    const language = children.props.className?.replace(/^language-/, '') ?? 'text'
    if (language === 'luau') return <Example code={children.props.children.trimEnd()} />
    return (
      <CodeBlock
        label={ui.sample + ' · ' + language}
        code={children.props.children.trimEnd()}
        language={language}
      />
    )
  }
  return <pre>{children}</pre>
}
const components = {
  Activity: InlineActivity,
  pre: Pre,
  Explanation,
  Hint: HintPanel,
  h1: 'h2' as const,
}
function Body({ id, path }: { id: string; path: string }) {
  const { update } = useProgress()
  const locale = useLocale()
  const Content = bodies.get(id)!
  useLayoutEffect(() => {
    update((p) => (p.lastRoute === path ? p : { ...p, lastRoute: path }))
  }, [path, update])
  return (
    <article className="lesson-body flow">
      <Content locale={locale} components={components} />
    </article>
  )
}
export function Lesson() {
  const catalog = useCatalog()

  const { weekId, topicId } = useParams()
  const { summary } = useProgress()
  const week = summary.released.find((w) => w.id === weekId)
  const t = catalog.topics.find((t) => t.weekId === weekId && t.id === topicId)
  if (!week || !t)
    return (
      <Unavailable
        lesson
        locked={catalog.course.weeks.some((w) => w.id === weekId && w.status === 'upcoming')}
      />
    )
  const result = summary.topic(t)
  return (
    <>
      <Trail
        items={[schedule, { label: ui.week(week.order), to: weekPath(week.id) }]}
        current={t.title}
      />
      <LessonHeading title={t.title} meta={week.title} />
      <LessonLayout
        aside={
          <>
            <LearningObjectives objectives={t.objectives} />
            <Related ids={t.resourceIds} />
          </>
        }
      >
        <Suspense key={t.id} fallback={<Loading label={ui.loading} />}>
          <Card className="pad">
            <Body id={t.id} path={lessonPath(t)} />
          </Card>
          <AssignmentChecklist title={ui.actions}>
            {t.activities
              .filter((a) => !t.inline?.includes(a.id))
              .map((a) => (
                <div key={a.id}>
                  {!required(t).includes(a.id) && <Badge>{ui.optional}</Badge>}
                  <ActivitySlot activity={a} />
                </div>
              ))}
            <ProgressBar label={ui.steps(result.done, result.total)} value={result.percent} />
          </AssignmentChecklist>
        </Suspense>
      </LessonLayout>
      <Neighbors
        path={lessonPath(t)}
        items={catalog.topics.map((item) => ({ label: item.title, to: lessonPath(item) }))}
      />
    </>
  )
}
