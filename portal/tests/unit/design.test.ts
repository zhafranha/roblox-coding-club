import { readFileSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { it, expect } from 'vitest'
import { Button, CompletionIndicator, ProgressBar, Input } from '../../src/design/ui'

const tokens = readFileSync('src/design/tokens.css', 'utf8')
function luminance(name: string) {
  const hex = tokens.match(new RegExp('--color-' + name + ':\\s*#([0-9a-f]+);', 'i'))?.[1]
  if (!hex) throw new Error('Missing token ' + name)
  const rgb =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = parseInt(rgb.slice(i * 2, i * 2 + 2), 16) / 255
    return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  }, 0)
}
function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

it('retains the approved palette and contrast for common token pairs', () => {
  const approved = {
    canvas: '191919',
    surface: '252525',
    raised: '303030',
    line: '414141',
    primary: '335fff',
    ink: 'f2f2f2',
    muted: 'a6a6a6',
    success: '39c582',
    warning: 'f5b942',
    error: 'f05252',
  }
  for (const [name, value] of Object.entries(approved))
    expect(tokens.toLowerCase()).toContain('--color-' + name + ': #' + value)
  for (const background of ['canvas', 'surface', 'raised']) {
    for (const fg of ['ink', 'muted', 'link', 'danger-text', 'success', 'warning', 'code'])
      expect(contrast(fg, background), fg).toBeGreaterThanOrEqual(4.5)
    for (const fg of ['control', 'focus', 'error'])
      expect(contrast(fg, background), fg).toBeGreaterThanOrEqual(3)
  }
  for (const button of ['primary', 'primary-hover', 'primary-pressed'])
    expect(contrast('on-primary', button)).toBeGreaterThanOrEqual(4.5)
  expect(contrast('fill', 'line')).toBeGreaterThanOrEqual(3)
})

it.each([
  [125, 100],
  [-3, 0],
  [Number.NaN, 0],
  [47, 47],
])('clamps progress %s consistently', (value, expected) => {
  const html = renderToStaticMarkup(h(ProgressBar, { label: 'Checks', value }))
  expect(html).toContain('aria-valuenow="' + expected + '"')
  expect(html).toContain('width:' + expected + '%')
})
it('disables a busy button and exposes completion beyond color', () => {
  const busy = renderToStaticMarkup(h(Button, { loading: true }, 'Saving'))
  expect(busy).toContain('aria-busy="true"')
  expect(busy).toContain('disabled')
  expect(renderToStaticMarkup(h(CompletionIndicator, { status: 'Complete' }))).toContain('Complete')
})
it('associates the field label and error with the same unique input', () => {
  const html = renderToStaticMarkup(h(Input, { label: 'Name', error: 'Required' }))
  const id = html.match(/<input id="([^"]+)"/)?.[1]
  expect(id).toBeTruthy()
  expect(html).toContain('for="' + id + '"')
  expect(html).toContain('aria-describedby="' + id + '-help"')
  expect(html).toContain('id="' + id + '-help"')
})
