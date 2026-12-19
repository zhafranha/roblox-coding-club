import { useCatalog } from '../i18n/catalog'
import { useState } from 'react'
import { FileDown, BookOpen } from 'lucide-react'
import { catalog as canonical, downloads } from 'virtual:club-content'
import type { Resource } from '../content/schema'
import {
  PageHeader,
  Input,
  Select,
  Button,
  EmptyState,
  ResourceCard,
  ResponsiveGrid,
} from '../design'
import { ui } from './strings'
import { More, Trail } from './shared'

function Cards({ items }: { items: Resource[] }) {
  const { course } = useCatalog()

  return (
    <ResponsiveGrid>
      {items.map((r) => (
        <ResourceCard
          key={r.id}
          title={r.title}
          description={r.description}
          to={r.url ?? downloads[r.id]!}
          external={!!r.url}
          download={r.file}
          icon={r.file ? FileDown : BookOpen}
          meta={[
            r.category,
            ...r.weekIds.map((id) => ui.week(course.weeks.find((w) => w.id === id)!.order)),
            r.file ? ui.download : ui.external,
          ].join(' · ')}
        />
      ))}
    </ResponsiveGrid>
  )
}
export function Related({ ids }: { ids: string[] }) {
  const { resources } = useCatalog()

  return (
    <section className="stack">
      <h2>{ui.related}</h2>
      {ids.length ? (
        <Cards items={resources.filter((r) => ids.includes(r.id))} />
      ) : (
        <p className="muted small">{ui.noRelated}</p>
      )}
      <More label={ui.library} to="/resources" />
    </section>
  )
}
export function LibraryPage() {
  const { course, resources } = useCatalog()

  const [query, search] = useState('')
  const [category, choose] = useState('')
  const [week, select] = useState('')
  const categoryOf = (r: Resource) => canonical.resources.find((item) => item.id === r.id)!.category
  const matches = resources.filter(
    (r) =>
      (!category || categoryOf(r) === category) &&
      (!week || r.weekIds.includes(week)) &&
      [r.title, r.description, r.category]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <Trail current={ui.resources} />
      <PageHeader title={ui.library} />
      {resources.length ? (
        <>
          <ResponsiveGrid>
            <Input
              label={ui.search}
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <Select label={ui.category} value={category} onChange={(e) => choose(e.target.value)}>
              <option value="">{ui.allCategories}</option>
              {Array.from(new Set(resources.map((r) => r.category)))
                .sort()
                .map((c) => (
                  <option key={c} value={categoryOf(resources.find((r) => r.category === c)!)}>
                    {c}
                  </option>
                ))}
            </Select>
            <Select label={ui.filterWeek} value={week} onChange={(e) => select(e.target.value)}>
              <option value="">{ui.allWeeks}</option>
              {course.weeks
                .filter((w) => w.status === 'released')
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {ui.week(w.order)}
                  </option>
                ))}
            </Select>
          </ResponsiveGrid>
          <div className="split">
            <p role="status" className="muted small">
              {ui.of(matches.length, resources.length)}
            </p>
            <Button
              variant="quiet"
              onClick={() => {
                choose('')
                search('')
                select('')
              }}
            >
              {ui.clear}
            </Button>
          </div>
          {matches.length ? (
            <Cards items={matches} />
          ) : (
            <EmptyState title={ui.noMatches}>{ui.tryAgain}</EmptyState>
          )}
        </>
      ) : (
        <EmptyState title={ui.noResources}>{ui.soonResources}</EmptyState>
      )}
    </>
  )
}
