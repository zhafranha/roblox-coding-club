import { msg, useLocale } from '../i18n/locale'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Menu,
  LockKeyhole,
  type LucideIcon,
} from 'lucide-react'
import { Dialog, IconButton } from './ui'

type Slot = { children: ReactNode }
export type Destination = { label: string; to: string }
export type NavigationGroup = {
  title: string
  items: readonly {
    label: string
    icon?: LucideIcon
    prefix?: string
    to?: string
    nested?: boolean
  }[]
}

export function CourseNavigation({
  groups,
  onNavigate,
}: {
  groups: NavigationGroup[]
  onNavigate?: () => void
}) {
  return (
    <nav className="course-nav" aria-label={msg('Course')}>
      {groups.map((group) => (
        <div key={group.title}>
          <div className="eyebrow">{group.title}</div>
          <ul>
            {group.items.map(({ icon: Icon, label, to, prefix, nested }) => {
              const content = (
                <>
                  {Icon && <Icon aria-hidden size={19} />}
                  {prefix && <span className="index">{prefix}</span>}
                  <span>{label}</span>
                </>
              )
              return (
                <li key={label}>
                  {to ? (
                    <NavLink to={to} end={!nested} onClick={onNavigate}>
                      {content}
                    </NavLink>
                  ) : (
                    <span className="locked-link">
                      {content}
                      <LockKeyhole size={15} aria-hidden />
                      <span className="sr-only">{msg('Locked')}</span>
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
type ShellProps = Slot & {
  brand: ReactNode
  tools: ReactNode
  groups: NavigationGroup[]
  footer?: ReactNode
}
export function TopNavigation({
  brand,
  tools,
  onMenu,
  open,
}: Pick<ShellProps, 'brand' | 'tools'> & { onMenu: () => void; open: boolean }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="menu-toggle">
          <IconButton
            label={msg('Open navigation')}
            icon={Menu}
            onClick={onMenu}
            aria-expanded={open}
            aria-haspopup="dialog"
          />
        </span>
        {brand}
      </div>
      <nav aria-label={msg('Workspace tools')}>{tools}</nav>
    </header>
  )
}
export function DesktopSidebar({ children }: Slot) {
  return <aside className="sidebar">{children}</aside>
}
export function NavigationDrawer({
  groups,
  open,
  onClose,
  children,
}: {
  groups: NavigationGroup[]
  open: boolean
  onClose: () => void
  children?: ReactNode
}) {
  return (
    <Dialog title={msg('Navigation')} open={open} onClose={onClose} drawer>
      <CourseNavigation groups={groups} onNavigate={onClose} />
      {children}
    </Dialog>
  )
}
export function MainContent({ children }: Slot) {
  const ref = useRef<HTMLElement>(null)
  const { pathname, search } = useLocation()
  const locale = useLocale()
  const route = pathname + search
  const lastRoute = useRef(route)
  useEffect(() => {
    document.title =
      (ref.current?.querySelector('h1')?.textContent ?? 'Course') + ' · Roblox Coding Club'
    if (lastRoute.current !== route) {
      lastRoute.current = route
      window.scrollTo(0, 0)
      ref.current?.focus({ preventScroll: true })
    }
  }, [route, locale])
  return (
    <main id="main-content" ref={ref} tabIndex={-1} className="page flow">
      {children}
    </main>
  )
}
export function AppShell({ brand, tools, groups, footer, children }: ShellProps) {
  const location = useLocation()
  // A route change closes the drawer without a mount effect that can undo a first keypress.
  const [drawerLocation, setDrawerLocation] = useState<typeof location | null>(null)
  const open = drawerLocation === location
  useEffect(() => {
    const onResize = () => {
      if (!document.querySelector('.menu-toggle')?.getClientRects().length) setDrawerLocation(null)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return (
    <div className="workspace">
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
        {msg('Skip to content')}
      </a>
      <TopNavigation
        brand={brand}
        tools={tools}
        open={open}
        onMenu={() => setDrawerLocation(location)}
      />
      <DesktopSidebar>
        <CourseNavigation groups={groups} />
        {footer}
      </DesktopSidebar>
      <NavigationDrawer groups={groups} open={open} onClose={() => setDrawerLocation(null)}>
        {footer}
      </NavigationDrawer>
      <MainContent>{children}</MainContent>
    </div>
  )
}
export function Breadcrumbs({ items, current }: { items: Destination[]; current: string }) {
  return (
    <nav aria-label={msg('Breadcrumb')}>
      <ol className="crumbs">
        {items.map((item) => (
          <li key={item.to}>
            <Link to={item.to}>{item.label}</Link>
            <ChevronRight size={14} aria-hidden />
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  )
}
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="split">
      <div>
        <h1>{title}</h1>
        {description && <p className="muted mt-2">{description}</p>}
      </div>
      {action}
    </div>
  )
}
export function LessonLayout({ children, aside }: Slot & { aside: ReactNode }) {
  return (
    <div className="lesson-layout">
      <div className="flow">{children}</div>
      <aside className="flow">{aside}</aside>
    </div>
  )
}
export function ResponsiveGrid({ children }: Slot) {
  return <div className="responsive-grid">{children}</div>
}
export function PreviousNext({ previous, next }: { previous?: Destination; next?: Destination }) {
  return (
    <nav className="split" aria-label={msg('Lesson pages')}>
      {previous && (
        <Link className="text-link" to={previous.to}>
          <ArrowLeft size={17} aria-hidden />
          {msg('Previous ·')} {previous.label}
        </Link>
      )}
      {next && (
        <Link className="text-link ml-auto" to={next.to}>
          {msg('Next ·')} {next.label}
          <ArrowRight size={17} aria-hidden />
        </Link>
      )}
    </nav>
  )
}
