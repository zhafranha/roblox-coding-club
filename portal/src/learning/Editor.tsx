import { msg, useLocale } from '../i18n/locale'
import { useEffect, useRef } from 'react'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import {
  HighlightStyle,
  StreamLanguage,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language'
import { lua } from '@codemirror/legacy-modes/mode/lua'
import { tags, highlightTree } from '@lezer/highlight'
import { CodeBlock } from '../design'
const language = StreamLanguage.define(lua)
const style = HighlightStyle.define([
  { tag: tags.keyword, class: 'lu-key' },
  { tag: tags.string, class: 'lu-str' },
  { tag: tags.number, class: 'lu-num' },
  { tag: tags.comment, class: 'muted' },
  { tag: [tags.standard(tags.variableName), tags.operator], class: 'text-link-icon' },
])
export function Highlighted({ code }: { code: string }) {
  const parts = []
  let cursor = 0
  highlightTree(language.parser.parse(code), style, (from, to, cls) => {
    parts.push(
      code.slice(cursor, from),
      <span className={cls} key={from}>
        {code.slice(from, to)}
      </span>,
    )
    cursor = to
  })
  parts.push(code.slice(cursor))
  return <>{parts}</>
}
export function Example({ code, label = 'Luau' }: { code: string; label?: string }) {
  return (
    <CodeBlock label={label} code={code}>
      <Highlighted code={code} />
    </CodeBlock>
  )
}
export function Editor({
  starter,
  onChange,
  onReject,
}: {
  starter: string
  onChange: (v: string) => void
  onReject: () => void
}) {
  const locale = useLocale()
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      doc: starter,
      extensions: [
        EditorView.contentAttributes.of({
          'aria-label': 'Luau source',
          autocorrect: 'off',
          autocapitalize: 'off',
          spellcheck: 'false',
        }),
        EditorView.theme({}, { dark: true }),
        lineNumbers(),
        highlightActiveLine(),
        history(),
        indentUnit.of('    '),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        language,
        syntaxHighlighting(style),
        EditorState.changeFilter.of((tr) => {
          if (!tr.docChanged) return true
          const text = tr.newDoc.toString()
          if (
            text.length <= 12288 &&
            !/[\0\uD800-\uDFFF]/u.test(text) &&
            new TextEncoder().encode(text).length <= 12288
          )
            return true
          queueMicrotask(onReject)
          return false
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange(u.state.doc.toString())
        }),
      ],
    })
    return () => view.destroy()
  }, [starter, onChange, onReject])
  useEffect(() => {
    host.current?.querySelector('.cm-content')?.setAttribute('aria-label', msg('Luau source'))
  }, [locale, starter])
  return <div ref={host} className="lu-editor" />
}
