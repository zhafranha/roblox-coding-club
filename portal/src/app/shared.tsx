import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import {
  Breadcrumbs,
  PageHeader,
  Notice,
  ActionLink,
  type Destination,
  PreviousNext,
} from '../design'
import { ui } from './strings'
export const schedule = {
  get label() {
    return ui.schedule
  },
  to: '/schedule',
}
export function Trail({ current, items = [] }: { current: string; items?: Destination[] }) {
  return <Breadcrumbs items={[{ label: ui.home, to: '/' }, ...items]} current={current} />
}
export function Unavailable({
  locked = false,
  lesson = false,
}: {
  locked?: boolean
  lesson?: boolean
}) {
  return (
    <>
      <PageHeader title={locked || lesson ? ui.locked : ui.unavailable} />
      <Notice title={ui.schedule}>{locked ? ui.lockedText : ui.unavailableText}</Notice>
      <div>
        <ActionLink to="/schedule">{ui.viewSchedule}</ActionLink>
      </div>
    </>
  )
}
export function More({ to, label }: { to: string; label: string }) {
  return (
    <Link className="text-link" to={to}>
      {label}
      <ArrowRight size={16} aria-hidden />
    </Link>
  )
}
export function Neighbors({ items, path }: { items: Destination[]; path: string }) {
  const index = items.findIndex((item) => item.to === path)
  return items.length > 1 && index >= 0 ? (
    <PreviousNext previous={items[index - 1]} next={items[index + 1]} />
  ) : null
}
