import { msg } from '../i18n/locale'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  ChevronRight,
  Copy,
  Check,
  Terminal,
  Target,
  LockKeyhole,
  ArrowUpRight,
  Maximize2,
  Minimize2,
  FileCode2,
  type LucideIcon,
} from 'lucide-react'
import { PageHeader } from './layout'
import {
  Accordion,
  Badge,
  Button,
  Card,
  CompletionIndicator,
  IconButton,
  Notice,
  Panel,
  type Completion,
  type Tone,
} from './ui'

type Block = { title: string; children: ReactNode }
export function LessonHeading({ title, meta }: { title: string; meta: string }) {
  return <PageHeader title={title} description={meta} />
}
export function PhaseHeading({ phase, title }: { phase: string; title: string }) {
  return (
    <div>
      <p className="eyebrow">{phase}</p>
      <h2>{title}</h2>
    </div>
  )
}
export function LearningObjectives({ objectives }: { objectives: readonly string[] }) {
  return (
    <Card className="pad stack">
      <h2 className="cluster">
        <Target size={20} aria-hidden className="text-link-icon" />
        {msg('Learning objectives')}
      </h2>
      <ul className="bullets">
        {objectives.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Card>
  )
}
type ActivityProps = {
  title: string
  meta: string
  to: string
  icon: LucideIcon
  tone?: Tone
  status: Completion
}
export function LessonActivityRow({
  title,
  meta,
  to,
  icon: Icon,
  tone = 'info',
  status,
}: ActivityProps) {
  return (
    <Link className="activity-row" to={to}>
      <span className={'badge activity-icon tone-' + tone}>
        <Icon size={19} aria-hidden />
      </span>
      <div className="activity-title">
        <strong>{title}</strong>
        <span className="muted">{meta}</span>
      </div>
      <CompletionIndicator status={status} />
      <ChevronRight size={18} className="muted row-arrow" aria-hidden />
    </Link>
  )
}
export function WeekCard({
  week,
  title,
  summary,
  art,
  children,
}: {
  week: string
  title: string
  summary: string
  art?: ReactNode
  children?: ReactNode
}) {
  return (
    <Card className="week-card">
      {art && (
        <div className="week-art" aria-hidden>
          {art}
        </div>
      )}
      <div className="week-description">
        <div className="eyebrow">{week}</div>
        <h2>{title}</h2>
        <p>{summary}</p>
      </div>
      {children && <div className="cluster">{children}</div>}
    </Card>
  )
}
export function CodeBlock({
  code,
  label,
  language = 'luau',
  children,
}: {
  code: string
  label: string
  language?: string
  children?: ReactNode
}) {
  const [state, set] = useState<'Copy' | 'Copied' | 'Copy failed'>('Copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      set('Copied')
    } catch {
      set('Copy failed')
    }
  }
  return (
    <div className="code-panel">
      <div className="code-bar">
        <span className="cluster">
          <FileCode2 size={17} aria-hidden />
          {label}
        </span>
        <Button variant="quiet" onClick={copy} onBlur={() => set('Copy')}>
          <span aria-live="polite">{msg(state)}</span>
          {state === 'Copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
        </Button>
      </div>
      <pre tabIndex={0} role="region" aria-label={label}>
        <code className={'language-' + language}>{children ?? code}</code>
      </pre>
    </div>
  )
}
export function OutputConsole({ label, children }: { label: string; children: ReactNode }) {
  const [expanded, set] = useState(false)
  return (
    <div className="code-panel">
      <div className="code-bar">
        <span className="cluster">
          <Terminal size={18} aria-hidden />
          {label}
        </span>
        <IconButton
          icon={expanded ? Minimize2 : Maximize2}
          label={expanded ? msg('Collapse output') : msg('Expand output')}
          aria-expanded={expanded}
          onClick={() => set(!expanded)}
        />
      </div>
      <pre
        className={expanded ? 'output expanded' : 'output'}
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </pre>
    </div>
  )
}
export function HintPanel({ title, children }: Block) {
  return (
    <div className="hint">
      <Accordion title={title}>{children}</Accordion>
    </div>
  )
}
export function Explanation({ title, children }: Block) {
  return (
    <Notice title={title} tone="info">
      {children}
    </Notice>
  )
}
export function QuizQuestion({ question, children }: { question: string; children: ReactNode }) {
  return (
    <fieldset className="quiz">
      <legend>{question}</legend>
      {children}
    </fieldset>
  )
}
export function Exercise({ title, children }: Block) {
  return (
    <Panel title={title} action={<Badge>{msg('Exercise')}</Badge>}>
      {children}
    </Panel>
  )
}
export function AssignmentChecklist({ title, children }: Block) {
  return (
    <Panel title={title}>
      <div className="checklist">{children}</div>
    </Panel>
  )
}
export function ResourceCard({
  title,
  meta,
  icon: Icon,
  to,
  download,
  external,
  description,
}: {
  title: string
  meta: string
  description: string
  icon: LucideIcon
  to: string
  download?: string
  external?: boolean
}) {
  const className = 'card resource-card stack pad'
  const content = (
    <>
      <span className="split">
        <Icon aria-hidden size={24} />
        <ArrowUpRight aria-hidden size={18} />
      </span>
      <div>
        <h3>{title}</h3>
        <p className="small muted mt-2">{description}</p>
      </div>
      <span className="small">{meta}</span>
    </>
  )
  return external || download ? (
    <a
      className={className}
      href={to}
      download={download}
      rel="noreferrer"
      target={external ? '_blank' : undefined}
    >
      {content}
    </a>
  ) : (
    <Link className={className} to={to}>
      {content}
    </Link>
  )
}
export function LockedLesson({ title, message }: { title: string; message: string }) {
  return (
    <Card className="pad">
      <h3 className="cluster">
        <LockKeyhole size={18} aria-hidden />
        {title}
      </h3>
      <p className="small muted mt-2">{message}</p>
    </Card>
  )
}
