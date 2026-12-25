import { Component, lazy, Suspense, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import {
  House,
  CalendarDays,
  ClipboardList,
  Library,
  ChartNoAxesColumn,
  CircleHelp,
} from 'lucide-react'
import { useCatalog } from '../i18n/catalog'
import { LanguageSwitcher } from '../i18n/Switcher'
import { msg, useLocale } from '../i18n/locale'
import { useLayoutEffect } from 'react'
import { catalog } from 'virtual:club-content'
import { AppShell, ErrorState, Loading, Notice, type NavigationGroup } from '../design'
import { ProgressProvider, useProgress } from '../progress/context'
import { weekPath } from '../progress/model'
import mark from '../assets/code.svg'
import { ui } from './strings'
import { Home, Schedule, WeekPage, Help } from './Course'
import { Unavailable } from './shared'
import { SessionPage } from './Session'
import { Lesson } from './Lesson'
import { Assignments, AssignmentPage } from './Assignments'
import { LibraryPage } from './Resources'
import { ProgressPage } from './ProgressPage'
import './core.css'

const Showcase = import.meta.env.DEV ? lazy(() => import('../showcase/Showcase')) : null
function buildGroups(course: typeof catalog.course) {
  const groups: NavigationGroup[] = [
    {
      title: ui.course,
      items: [
        { label: ui.home, to: '/', icon: House },
        { label: ui.schedule, to: '/schedule', icon: CalendarDays },
        { label: ui.assignments, to: '/assignments', icon: ClipboardList, nested: true },
        { label: ui.resources, to: '/resources', icon: Library },
        { label: ui.progress, to: '/progress', icon: ChartNoAxesColumn },
        { label: ui.help, to: '/help', icon: CircleHelp },
      ],
    },
    {
      title: ui.weeks,
      items: course.weeks.map((w) => ({
        label: w.title,
        prefix: String(w.order).padStart(2, '0'),
        to: w.status === 'released' ? weekPath(w.id) : undefined,
        nested: true,
      })),
    },
  ]
  return groups
}
class RouteBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    document.title = ui.error + ' · ' + catalog.course.title
    document.getElementById('main-content')?.focus()
  }
  render() {
    return this.state.failed ? (
      <>
        <h1>{ui.error}</h1>
        <ErrorState title={ui.error} onRetry={() => location.reload()}>
          {ui.retry}
        </ErrorState>
      </>
    ) : (
      this.props.children
    )
  }
}

function Portal() {
  const { course } = useCatalog()
  const locale = useLocale()
  useLayoutEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  const groups = buildGroups(course)
  const { pathname } = useLocation()
  const { issue } = useProgress()
  return (
    <div className="core">
      <AppShell
        groups={groups}
        brand={
          <Link to="/">
            <img alt="" src={mark} width="34" height="34" />
            {course.title}
          </Link>
        }
        tools={
          <>
            {import.meta.env.DEV && import.meta.env.MODE === 'week1' && (
              <span className="small text-warning">{msg('Teacher preview')}</span>
            )}
            {import.meta.env.DEV && (import.meta.env.MODE === 'fixture' || __LOCAL_LUAU__) && (
              <span className="small text-warning">{ui.fixture}</span>
            )}
            <LanguageSwitcher />
            <NavLink to="/help" className="text-link" aria-label={ui.help}>
              <CircleHelp aria-hidden size={19} />
              <span className="tool-label">{ui.help}</span>
            </NavLink>
          </>
        }
      >
        {issue && (
          <Notice announce tone="warning" title={ui.storage}>
            {ui.storageReason[issue]} {ui.storageHint}
          </Notice>
        )}
        <RouteBoundary key={pathname}>
          <Routes>
            <Route index element={<Home />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="schedule/:weekId" element={<WeekPage />} />
            <Route path="schedule/:weekId/weekly-session" element={<SessionPage />} />
            <Route path="schedule/:weekId/:topicId" element={<Lesson />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="assignments/:assignmentId" element={<AssignmentPage />} />
            <Route path="resources" element={<LibraryPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="help" element={<Help />} />
            <Route path="*" element={<Unavailable />} />
          </Routes>
        </RouteBoundary>
      </AppShell>
    </div>
  )
}
export function App() {
  return (
    <Routes>
      {Showcase && (
        <Route
          path="/showcase/*"
          element={
            <Suspense fallback={<Loading label={ui.loadingPreview} />}>
              <Showcase />
            </Suspense>
          }
        />
      )}
      <Route
        path="*"
        element={
          <ProgressProvider>
            <Portal />
          </ProgressProvider>
        }
      />
    </Routes>
  )
}
