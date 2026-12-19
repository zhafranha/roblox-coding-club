import { Lightbulb } from 'lucide-react'
import { useId, useLayoutEffect, useRef } from 'react'
import { msg } from '../i18n/locale'
import { useProgress } from '../progress/context'
import type { ResponseField } from './activity'
import './short-answers.css'

function Answer({
  field,
  value,
  change,
}: {
  field: ResponseField
  value: string
  change: (value: string) => void
}) {
  const id = useId()
  const ref = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const area = ref.current!
    function fit() {
      area.style.height = 'auto'
      area.style.height = area.scrollHeight + (area.offsetHeight - area.clientHeight) + 'px'
    }
    fit()
    let width = area.clientWidth
    const observer = new ResizeObserver(() => {
      if (area.clientWidth !== width) {
        width = area.clientWidth
        fit()
      }
    })
    observer.observe(area)
    return () => observer.disconnect()
  }, [value, field.placeholder])
  const hasHelp = field.hint || field.responseGuidance
  return (
    <div className="field short-answer">
      <label htmlFor={id}>{field.label}</label>
      {hasHelp && (
        <div id={id + '-help'} className="small muted">
          {field.hint && (
            <p>
              <Lightbulb size={17} aria-hidden />
              {field.hint}
            </p>
          )}
          {field.responseGuidance && <span>{field.responseGuidance}</span>}
        </div>
      )}
      <textarea
        id={id}
        ref={ref}
        rows={2}
        maxLength={10000}
        aria-describedby={hasHelp ? id + '-help' : undefined}
        placeholder={field.placeholder}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </div>
  )
}

export function ShortAnswers({
  fields,
  onClear,
}: {
  fields: ResponseField[]
  onClear?: () => void
}) {
  const { data, update } = useProgress()
  const count = fields.filter((f) => data.reflections[f.id]?.trim()).length
  return (
    <>
      <div className="split small">
        <span>{msg('Short sentences or bullet points are fine.')}</span>
        {fields.length > 1 && (
          <strong role="status">
            {msg('{{a}} of {{b}} answered', { a: count, b: fields.length })}
          </strong>
        )}
      </div>
      {fields.map((field) => (
        <Answer
          key={field.id}
          field={field}
          value={data.reflections[field.id] ?? ''}
          change={(value) => {
            update((p) => ({ ...p, reflections: { ...p.reflections, [field.id]: value } }))
            if (!value.trim()) onClear?.()
          }}
        />
      ))}
    </>
  )
}
