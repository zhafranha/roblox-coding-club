import { msg } from '../i18n/locale'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef as Props,
  type ReactNode,
} from 'react'
import {
  Check,
  Circle,
  CircleCheck,
  CircleAlert,
  TriangleAlert,
  Info,
  Inbox,
  LoaderCircle,
  ChevronDown,
  X,
  RotateCw,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'

type Content = { children: ReactNode }
type Variant = 'primary' | 'secondary' | 'quiet'
export type Tone = 'info' | 'success' | 'warning' | 'error' | 'neutral' | 'code'

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  className = '',
  ...rest
}: Props<'button'> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={`btn ${variant} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading && <LoaderCircle className="spin" aria-hidden />}
      {children}
    </button>
  )
}
export function ActionLink({
  variant = 'primary',
  ...props
}: Content & { to: string; variant?: Variant }) {
  return <Link className={'btn ' + variant} {...props} />
}
export function IconButton({
  label,
  icon: Icon,
  ...props
}: Omit<Props<'button'>, 'children' | 'aria-label'> & { label: string; icon: LucideIcon }) {
  return (
    <Button variant="quiet" {...props} aria-label={label}>
      <Icon aria-hidden />
    </Button>
  )
}

export function Card({ className = '', ...props }: Props<'div'>) {
  return <div className={'card ' + className} {...props} />
}
export function Panel({
  title,
  action,
  children,
}: Content & { title: string; action?: ReactNode }) {
  return (
    <Card className="pad stack">
      <div className="split">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  )
}
export function Divider() {
  return <hr className="divider" />
}
export function Badge({ tone = 'neutral', children }: Content & { tone?: Tone }) {
  return <span className={'badge tone-' + tone}>{children}</span>
}
const icons = {
  neutral: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleAlert,
  code: Info,
}
export function Notice({
  title,
  children,
  tone = 'info',
  announce = false,
}: Content & { title: string; tone?: Tone; announce?: boolean }) {
  const Icon = icons[tone]
  return (
    <div
      className={'notice tone-' + tone}
      role={announce ? (tone === 'error' ? 'alert' : 'status') : undefined}
    >
      <Icon aria-hidden />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </div>
  )
}
export function Alert(props: PropsOfNotice) {
  return <Notice tone="error" {...props} announce />
}
type PropsOfNotice = Parameters<typeof Notice>[0]

type FieldProps = { label: string; hint?: string; error?: string }
function Field({
  label,
  hint,
  error,
  control,
}: FieldProps & {
  control: (props: {
    id: string
    'aria-invalid': boolean
    'aria-describedby'?: string
  }) => ReactNode
}) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {control({
        id,
        'aria-invalid': !!error,
        'aria-describedby': error || hint ? id + '-help' : undefined,
      })}
      {(error || hint) && (
        <small id={id + '-help'} className={error ? 'invalid' : ''}>
          {error && <CircleAlert size={16} aria-hidden />}
          {error || hint}
        </small>
      )}
    </div>
  )
}
export function Input({ label, error, hint, ...rest }: FieldProps & Props<'input'>) {
  return <Field {...{ label, error, hint }} control={(attrs) => <input {...rest} {...attrs} />} />
}
export function Textarea({ label, error, hint, ...rest }: FieldProps & Props<'textarea'>) {
  return (
    <Field
      {...{ label, error, hint }}
      control={(attrs) => <textarea rows={3} {...rest} {...attrs} />}
    />
  )
}
export function Select({ label, error, hint, ...rest }: FieldProps & Props<'select'>) {
  return <Field {...{ label, error, hint }} control={(attrs) => <select {...rest} {...attrs} />} />
}
export function Checkbox({ label, ...rest }: Omit<Props<'input'>, 'type'> & { label: string }) {
  return (
    <label className="choice">
      <input {...rest} type="checkbox" />
      {label}
    </label>
  )
}
export function RadioGroup({
  legend,
  options,
  name,
  disabled,
  ...props
}: {
  legend: string
  options: readonly (string | { value: string; label: string })[]
  name?: string
  disabled?: boolean
  value?: string
  onChange?: Props<'input'>['onChange']
}) {
  const id = useId()
  const choices = options.map((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  )
  return (
    <fieldset disabled={disabled}>
      <legend>{legend}</legend>
      {choices.map((opt) => (
        <label className="choice" key={opt.value}>
          <input
            type="radio"
            name={name ?? id}
            value={opt.value}
            checked={props.value === undefined ? undefined : props.value === opt.value}
            onChange={props.onChange}
          />
          {opt.label}
        </label>
      ))}
    </fieldset>
  )
}

export function Tabs({
  label,
  items,
  selected,
  onSelect,
}: {
  label: string
  items: readonly { id?: string; label: string; panel: ReactNode }[]
  selected?: number
  onSelect?: (index: number) => void
}) {
  const [internal, setInternal] = useState(0)
  const current = selected ?? internal
  function set(index: number) {
    if (selected === undefined) setInternal(index)
    onSelect?.(index)
  }
  const base = useId()
  const active = Math.min(current, items.length - 1)
  return (
    <div className="stack">
      <div role="tablist" aria-label={label} className="tabs">
        {items.map((item, i) => (
          <button
            key={item.id ?? item.label}
            type="button"
            role="tab"
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            id={base + i}
            aria-controls={base + 'p' + i}
            onClick={() => set(i)}
            onKeyDown={(event) => {
              const count = items.length
              const next = (
                {
                  ArrowLeft: (i + count - 1) % count,
                  ArrowRight: (i + 1) % count,
                  Home: 0,
                  End: count - 1,
                } as Record<string, number>
              )[event.key]
              if (typeof next === 'number') {
                event.preventDefault()
                set(next)
                document.getElementById(base + next)?.focus()
              }
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div
          key={item.id ?? item.label}
          role="tabpanel"
          tabIndex={0}
          hidden={active !== i}
          id={base + 'p' + i}
          aria-labelledby={base + i}
        >
          {item.panel}
        </div>
      ))}
    </div>
  )
}

export function Tooltip({
  text,
  label,
  icon: Icon = Info,
}: {
  text: string
  label: string
  icon?: LucideIcon
}) {
  const id = useId()
  const [visible, show] = useState(false)
  useEffect(() => {
    if (!visible) return
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show(false)
    }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [visible])
  return (
    <span className="tip" onPointerEnter={() => show(true)} onPointerLeave={() => show(false)}>
      <IconButton
        label={label}
        icon={Icon}
        aria-describedby={id}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
        onClick={() => show(true)}
      />
      <span id={id} role="tooltip" hidden={!visible}>
        {text}
      </span>
    </span>
  )
}

export function Dialog({
  title,
  open,
  onClose,
  drawer = false,
  children,
}: Content & { title: string; open: boolean; onClose: () => void; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const node = ref.current!
    if (open) node.showModal()
    return () => node.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className={drawer ? 'drawer' : 'modal'}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="stack pad">
        <div className="split">
          <h2 id={id}>{title}</h2>
          <IconButton label={msg('Close')} icon={X} onClick={onClose} />
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Accordion({ title, children, open }: Content & { title: string; open?: boolean }) {
  return (
    <details className="accordion" open={open}>
      <summary>
        {title}
        <ChevronDown aria-hidden size={18} />
      </summary>
      <div>{children}</div>
    </details>
  )
}
export function ProgressBar({ label, value }: { label: string; value: number }) {
  const percent = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0
  return (
    <div className="meter">
      <div className="split">
        <span>{label}</span>
        <strong>{Math.round(percent)}%</strong>
      </div>
      <div role="progressbar" aria-label={label} aria-valuenow={percent}>
        <div style={{ width: percent + '%' }} />
      </div>
    </div>
  )
}
export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="cluster muted">
      <LoaderCircle className="spin" aria-hidden size={18} />
      {label}
    </div>
  )
}
export function EmptyState({ title, children }: Content & { title: string }) {
  return (
    <div className="empty">
      <Inbox aria-hidden />
      <strong>{title}</strong>
      <div>{children}</div>
    </div>
  )
}
export function ErrorState({
  title,
  children,
  onRetry,
}: Content & { title: string; onRetry: () => void }) {
  return (
    <div className="stack">
      <Alert title={title}>{children}</Alert>
      <div>
        <Button variant="secondary" onClick={onRetry}>
          <RotateCw aria-hidden />
          {msg('Retry')}
        </Button>
      </div>
    </div>
  )
}
export type Completion = 'Complete' | 'In progress' | 'Not started'
export function CompletionIndicator({ status }: { status: Completion }) {
  if (status === 'In progress') return <Badge tone="info">{msg(status)}</Badge>
  return (
    <span className={'completion ' + (status === 'Complete' ? 'complete' : '')}>
      <span className="sr-only">{msg(status)}</span>
      {status === 'Complete' ? <Check size={16} aria-hidden /> : <Circle size={21} aria-hidden />}
    </span>
  )
}
