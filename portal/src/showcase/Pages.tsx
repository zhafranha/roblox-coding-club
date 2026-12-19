import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  ArrowRight,
  Clock3,
  BookOpen,
  Megaphone,
  Layers,
  CalendarDays,
  ArrowUpRight,
  Target,
} from 'lucide-react'
import {
  ActionLink,
  AssignmentChecklist,
  Badge,
  Breadcrumbs,
  Card,
  Checkbox,
  CodeBlock,
  Divider,
  EmptyState,
  Exercise,
  Explanation,
  HintPanel,
  Input,
  LearningObjectives,
  LessonActivityRow,
  LessonHeading,
  LessonLayout,
  LockedLesson,
  OutputConsole,
  PageHeader,
  Panel,
  PhaseHeading,
  PreviousNext,
  ProgressBar,
  QuizQuestion,
  RadioGroup,
  ResourceCard,
  ResponsiveGrid,
  Select,
  WeekCard,
} from '../design'
import { activities, paths, objectives, resources, sample, output } from './fixtures'
import { Diagram } from './Diagram'

export function Trail({ current, week = false }: { current: string; week?: boolean }) {
  const items = [{ label: week ? 'Dashboard' : 'Workspace', to: paths.home }]
  if (week) items.push({ label: 'Week 02', to: paths.week })
  return <Breadcrumbs items={items} current={current} />
}
function Activities() {
  return (
    <section className="stack">
      <div className="split">
        <h2>This week’s activities</h2>
        <span className="small muted">{activities.length} activities</span>
      </div>
      <Card>
        {activities.map((item) => (
          <LessonActivityRow key={item.title} {...item} />
        ))}
      </Card>
    </section>
  )
}
function WeekProgress() {
  return (
    <Card className="pad stack">
      <h2 className="cluster">
        <Target size={20} aria-hidden />
        Week progress
      </h2>
      <ProgressBar label="2 of 5 completed" value={40} />
      <Link className="text-link" to={paths.progress}>
        View my progress <ArrowRight size={16} aria-hidden />
      </Link>
    </Card>
  )
}
export function Dashboard() {
  return (
    <>
      <Trail current="Dashboard" />
      <PageHeader title="Welcome back!" />
      <WeekCard
        week="Week 02"
        title="Moving platforms"
        summary="Plan a route and use a loop to move a platform between stops."
        art={<Diagram />}
      >
        <ActionLink to={paths.exercise}>
          Resume exercise <ArrowRight aria-hidden />
        </ActionLink>
        <ActionLink variant="quiet" to={paths.week}>
          Week overview
        </ActionLink>
      </WeekCard>
      <LessonLayout
        aside={
          <>
            <WeekProgress />
            <Card className="pad stack">
              <h2 className="cluster">
                <Megaphone size={20} aria-hidden />
                Announcement
              </h2>
              <div>
                <h3>Bring your route sketch</h3>
                <p className="small muted mt-2">
                  We’ll compare paths at the start of our next club session.
                </p>
              </div>
              <Link className="text-link" to={paths.week + '?view=checklist'}>
                Open checklist <ArrowUpRight size={16} aria-hidden />
              </Link>
            </Card>
          </>
        }
      >
        <Activities />
      </LessonLayout>
    </>
  )
}
function Checklist() {
  return (
    <AssignmentChecklist title="Route checklist">
      {['Mark the starting point', 'Label each stop', 'Draw a return path'].map((label, i) => (
        <Checkbox key={label} label={label} defaultChecked={i === 0} />
      ))}
    </AssignmentChecklist>
  )
}

export function Week() {
  const [params] = useSearchParams()
  const checklist = params.get('view') === 'checklist'
  return (
    <>
      <Trail current="Week 02" />
      <PageHeader
        title="Moving platforms"
        description={
          <span className="cluster">
            <CalendarDays size={17} aria-hidden />
            Week 02 · 5 activities <Clock3 size={16} aria-hidden />
            50 min
          </span>
        }
      />
      <LessonLayout
        aside={
          <>
            <WeekProgress />
            <LockedLesson
              title="Week 03 · Switches"
              message="Locked until the next weekly release."
            />
          </>
        }
      >
        {checklist && <Checklist />}
        <LearningObjectives objectives={objectives} />
        <Activities />
        {!checklist && <Checklist />}
      </LessonLayout>
    </>
  )
}
export function Lesson() {
  return (
    <>
      <Trail current="Lesson" week />
      <LessonHeading title="Choosing stopping points" meta="Lesson · 10 min" />
      <LessonLayout
        aside={
          <>
            <LearningObjectives objectives={objectives} />
            <ResourceCard {...resources[1]!} />
          </>
        }
      >
        <Card className="pad flow">
          <h2>Draw a route</h2>
          <p>
            Imagine a platform carrying passengers across a gap. Sketch the point where passengers
            board, a stop in the middle and the place where they get off.
          </p>
          <div
            className="illustration"
            role="img"
            aria-label="Three platforms connected by a path from left to right"
          >
            <Diagram />
          </div>
          <p>
            Give each stop a name. Follow the route from left to right and write down the names in
            order.
          </p>
          <Explanation title="Why order matters">
            A list keeps the stops in sequence. A loop can visit each one in turn.
          </Explanation>
        </Card>
        <HintPanel title="What happens after the last stop?">
          Choose a return path before you repeat the route.
        </HintPanel>
      </LessonLayout>
      <Divider />
      <PreviousNext
        previous={{ label: 'Week overview', to: paths.week }}
        next={{ label: 'Exercise', to: paths.exercise }}
      />
    </>
  )
}
export function ExercisePage() {
  const [params] = useSearchParams()
  const quiz = (
    <Card className="pad">
      <QuizQuestion question="Which stop comes after Start?">
        <RadioGroup legend="Choose one answer" options={['Finish', 'Bridge', 'Start']} />
      </QuizQuestion>
    </Card>
  )
  const first = params.get('view') === 'quiz'
  return (
    <>
      <Trail current="Exercise" week />
      <LessonHeading title="Moving between points" meta="Exercise · 15 min" />
      <LessonLayout
        aside={
          <>
            <HintPanel title="Show a hint">
              Read the stop names from left to right, starting with the first item.
            </HintPanel>
            <Explanation title="Reading the loop">
              Each pass prints one stop and its position in the list.
            </Explanation>
          </>
        }
      >
        {first && quiz}
        <Exercise title="Trace the route">
          <p>
            Read the loop and predict the order of the stops. Compare your prediction with the
            example output.
          </p>
          <CodeBlock label="route.luau" code={sample}>
            {sample.split(/(\b(?:local|for|in|do|end)\b|"[^"]*")/).map((token, index) =>
              index % 2 ? (
                <span key={index} className={token.startsWith('"') ? 'literal' : 'keyword'}>
                  {token}
                </span>
              ) : (
                token
              ),
            )}
          </CodeBlock>
          <OutputConsole label="Example output">{output}</OutputConsole>
          <p className="small muted">Static example. Code execution and grading are disabled.</p>
        </Exercise>
        {!first && quiz}
      </LessonLayout>
      <Divider />
      <PreviousNext
        previous={{ label: 'Lesson', to: paths.lesson }}
        next={{ label: 'Week overview', to: paths.week }}
      />
    </>
  )
}
export function Progress() {
  return (
    <>
      <Trail current="My progress" />
      <PageHeader title="My progress" description="Sample completion records for this device." />
      <ResponsiveGrid>
        <Panel title="Course progress" action={<Layers size={20} aria-hidden />}>
          <ProgressBar label="7 of 40 activities" value={17.5} />
        </Panel>
        <Panel title="Week progress" action={<BookOpen size={20} aria-hidden />}>
          <ProgressBar label="2 of 5 activities" value={40} />
        </Panel>
      </ResponsiveGrid>
      <PhaseHeading phase="Phase 01" title="Building mechanics" />
      <Activities />
      <LockedLesson
        title="Week 03 · Switches"
        message="This week is locked. New activities appear after release."
      />
    </>
  )
}
export function Resources() {
  const [query, search] = useState('')
  const [category, choose] = useState('All types')
  const filtered = resources.filter(
    (item) =>
      (category === 'All types' || item.category === category) &&
      item.title.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <Trail current="Resources" />
      <PageHeader title="Resource library" description="Browse sample guides and code examples." />
      <div className="filters">
        <Input
          label="Search resources"
          type="search"
          placeholder="Search by title"
          value={query}
          onChange={(event) => search(event.target.value)}
        />
        <Select label="Category" value={category} onChange={(e) => choose(e.target.value)}>
          {['All types', 'Guides', 'Examples'].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Select>
      </div>
      <div className="split">
        <h2>Week 02</h2>
        <Badge>
          <span role="status">{filtered.length} results</span>
        </Badge>
      </div>
      {filtered.length ? (
        <ResponsiveGrid>
          {filtered.map((item) => (
            <ResourceCard key={item.title} {...item} />
          ))}
        </ResponsiveGrid>
      ) : (
        <EmptyState title="No matching resources">Try a different title or category.</EmptyState>
      )}
    </>
  )
}
