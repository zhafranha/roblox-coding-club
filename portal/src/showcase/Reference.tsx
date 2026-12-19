import { useState } from 'react'
import { ArrowRight, Plus, Bookmark } from 'lucide-react'
import { Trail } from './Pages'
import { paths } from './fixtures'
import {
  ActionLink,
  PageHeader,
  Panel,
  Card,
  Button,
  IconButton,
  Tooltip,
  Input,
  Textarea,
  Select,
  RadioGroup,
  Checkbox,
  Tabs,
  Badge,
  Notice,
  Dialog,
  ProgressBar,
  Accordion,
  Divider,
  Loading,
  EmptyState,
  ErrorState,
  CompletionIndicator,
  ResponsiveGrid,
} from '../design'

const palette = [
  ['Canvas', 'canvas'],
  ['Surface', 'surface'],
  ['Elevated', 'raised'],
  ['Border', 'line'],
  ['Primary', 'primary'],
  ['Text', 'ink'],
  ['Secondary text', 'muted'],
  ['Success', 'success'],
  ['Warning', 'warning'],
  ['Error', 'error'],
  ['Inline link', 'link'],
  ['Error text', 'danger-text'],
  ['Focus', 'focus'],
  ['Input border', 'control'],
] as const

export function Tokens() {
  return (
    <>
      <Trail current="Design tokens" />
      <PageHeader
        title="Design tokens"
        description="Shared values for the learning workspace."
        action={
          <ActionLink variant="secondary" to={paths.components}>
            Components <ArrowRight aria-hidden />
          </ActionLink>
        }
      />
      <h2>Color roles</h2>
      <div className="swatches">
        {palette.map(([title, token]) => (
          <Card className="cluster pad" key={token}>
            <span className="swatch" style={{ backgroundColor: 'var(--color-' + token + ')' }} />
            <div>
              <strong>{title}</strong>
              <br />
              <code>
                {getComputedStyle(document.documentElement)
                  .getPropertyValue('--color-' + token)
                  .trim()
                  .toUpperCase()}
              </code>
            </div>
          </Card>
        ))}
      </div>
      <ResponsiveGrid>
        <Panel title="Type scale">
          {['title', 'section', 'body', 'ui', 'label'].map((role) => (
            <div key={role} style={{ fontSize: 'var(--text-' + role + ')' }}>
              Inter · {role}
            </div>
          ))}
          <code>Monospace · code</code>
        </Panel>
        <Panel title="Spacing">
          {[1, 2, 3, 4, 5, 6, 8].map((step) => (
            <div key={step} className="cluster">
              <code>{step * 4} px</code>
              <span
                style={{
                  width: 'var(--space-' + step + ')',
                  height: 10,
                  backgroundColor: 'var(--color-link)',
                }}
              />
            </div>
          ))}
        </Panel>
        <Panel title="Layout">
          <p>
            Single column on small screens. A second column opens at 768 px and the sidebar appears
            at 1024 px.
          </p>
          <ActionLink variant="secondary" to={paths.home}>
            Preview dashboard
          </ActionLink>
        </Panel>
      </ResponsiveGrid>
    </>
  )
}

export function Components() {
  const [open, show] = useState(false)
  const [bookmarked, save] = useState(false)
  const [retried, retry] = useState(false)
  const [notice, setNotice] = useState('')
  const [value, setValue] = useState(40)
  return (
    <>
      <Trail current="Components" />
      <PageHeader
        title="Component library"
        description="Try each control using a keyboard, mouse or touch."
        action={
          <ActionLink variant="secondary" to={paths.tokens}>
            Design tokens <ArrowRight aria-hidden />
          </ActionLink>
        }
      />
      <Panel
        title="Actions"
        action={<Tooltip label="About actions" text="Buttons act on this demo only." />}
      >
        <div className="cluster">
          <Button onClick={() => show(true)}>Open dialog</Button>
          <Button variant="secondary" onClick={() => setNotice('Sample saved in this preview.')}>
            Save example
          </Button>
          <Button variant="quiet" onClick={() => setNotice('')}>
            Clear message
          </Button>
          <IconButton
            icon={Bookmark}
            label="Bookmark sample"
            aria-pressed={bookmarked}
            onClick={() => save(!bookmarked)}
          />
          <Button disabled>Unavailable</Button>
          <Button loading>Saving…</Button>
        </div>
        {notice && (
          <Notice title="Saved" tone="success" announce>
            {notice}
          </Notice>
        )}
        <Dialog open={open} title="Preview dialog" onClose={() => show(false)}>
          <p>Use Tab to move between controls. Press Escape to close this dialog.</p>
          <Button onClick={() => show(false)}>Done</Button>
        </Dialog>
      </Panel>
      <ResponsiveGrid>
        <Panel title="Fields">
          <Input label="Title" placeholder="Enter a title" hint="Use a short, specific name." />
          <Input
            label="Resource URL"
            type="url"
            defaultValue="example"
            error="Enter a complete HTTPS address."
          />
          <Textarea label="Notes" placeholder="Add a note" />
          <Select label="Resource type" defaultValue="Guide">
            <option>Guide</option>
            <option>Video</option>
          </Select>
          <Checkbox label="Keep a local copy" />
          <Checkbox label="Cloud sync unavailable" disabled />
          <RadioGroup legend="Reading width" options={['Standard', 'Wide']} />
        </Panel>
        <Panel title="Navigation and progress">
          <Tabs
            label="Preview states"
            items={[
              { label: 'Overview', panel: 'Overview panel' },
              { label: 'Details', panel: 'Details panel' },
              { label: 'Notes', panel: 'Notes panel' },
            ]}
          />
          <Accordion title="More information">This section expands in place.</Accordion>
          <Divider />
          <ProgressBar label="Example progress" value={value} />
          <div className="cluster">
            <Button
              variant="secondary"
              onClick={() => setValue((v) => v + 20)}
              disabled={value >= 100}
            >
              <Plus aria-hidden />
              20%
            </Button>
            <Button variant="quiet" onClick={() => setValue(0)}>
              Reset
            </Button>
          </div>
          <div className="cluster">
            <CompletionIndicator status="Complete" />
            Complete
          </div>
          <div className="cluster">
            <CompletionIndicator status="In progress" />
          </div>
          <div className="cluster">
            <CompletionIndicator status="Not started" />
            Not started
          </div>
        </Panel>
        <Panel title="Feedback">
          <div className="cluster">
            <Badge>Draft</Badge>
            <Badge tone="success">Saved</Badge>
            <Badge tone="warning">Pending</Badge>
            <Badge tone="error">Failed</Badge>
          </div>
          <Notice title="Information">This message provides context.</Notice>
          <Notice title="Storage available" tone="success">
            Local progress can be saved.
          </Notice>
          <Notice title="Storage is full" tone="warning">
            Back up your progress before continuing.
          </Notice>
          {retried ? (
            <Notice tone="success" title="Retry complete" announce>
              The preview is ready.
            </Notice>
          ) : (
            <ErrorState title="Sample loading error" onRetry={() => retry(true)}>
              Try the sample again.
            </ErrorState>
          )}
          <Loading label="Loading example…" />
          <EmptyState title="No entries">Add a resource to begin.</EmptyState>
        </Panel>
      </ResponsiveGrid>
    </>
  )
}
