import {
  LayoutDashboard,
  ChartNoAxesColumn,
  LibraryBig,
  CalendarDays,
  BookOpen,
  SquareCode,
  FileText,
  Lightbulb,
  ClipboardList,
  Shapes,
  SwatchBook,
} from 'lucide-react'
import type { NavigationGroup, LessonActivityRow } from '../design'
import type { ComponentProps } from 'react'

export const paths = {
  home: '/showcase',
  week: '/showcase/week',
  lesson: '/showcase/lesson',
  exercise: '/showcase/exercise',
  progress: '/showcase/progress',
  resources: '/showcase/resources',
  components: '/showcase/components',
  tokens: '/showcase/tokens',
}
export const groups: NavigationGroup[] = [
  {
    title: 'Workspace',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', to: paths.home },
      { icon: ChartNoAxesColumn, label: 'My progress', to: paths.progress },
      { icon: LibraryBig, label: 'Resources', to: paths.resources },
    ],
  },
  {
    title: 'Week 02',
    items: [
      { icon: CalendarDays, label: 'Week overview', to: paths.week },
      { icon: BookOpen, label: 'Lesson', to: paths.lesson },
      { icon: SquareCode, label: 'Exercise', to: paths.exercise },
    ],
  },
  {
    title: 'Upcoming weeks',
    items: [
      { prefix: '03', label: 'Switches' },
      { prefix: '04', label: 'Timers' },
      { prefix: '05', label: 'Checkpoints' },
    ],
  },
  {
    title: 'Design system',
    items: [
      { icon: Shapes, label: 'Components', to: paths.components },
      { icon: SwatchBook, label: 'Design tokens', to: paths.tokens },
    ],
  },
]

export const activities: ComponentProps<typeof LessonActivityRow>[] = [
  {
    title: 'Planning a path',
    meta: 'Reading · 5 min',
    icon: FileText,
    status: 'Complete',
    to: paths.lesson,
    tone: 'info',
  },
  {
    title: 'Choosing stopping points',
    meta: 'Lesson · 10 min',
    icon: BookOpen,
    status: 'Complete',
    to: paths.lesson,
    tone: 'success',
  },
  {
    title: 'Moving between points',
    meta: 'Exercise · 15 min',
    icon: SquareCode,
    status: 'In progress',
    to: paths.exercise,
    tone: 'code',
  },
  {
    title: 'Predict the next stop',
    meta: 'Quiz · 5 min',
    icon: Lightbulb,
    status: 'Not started',
    to: paths.exercise + '?view=quiz',
    tone: 'warning',
  },
  {
    title: 'Sketch a platform route',
    meta: 'Assignment · 15 min',
    icon: ClipboardList,
    status: 'Not started',
    to: paths.week + '?view=checklist',
    tone: 'info',
  },
]
export const resources = [
  {
    title: 'Path planning guide',
    meta: 'Reading · 5 min',
    icon: FileText,
    description: 'Map a start point, a destination and a return path.',
    to: paths.lesson,
    category: 'Guides',
  },
  {
    title: 'Platform code sample',
    meta: 'Luau · 15 min',
    icon: SquareCode,
    description: 'Compare a short loop with its expected output.',
    to: paths.exercise,
    category: 'Examples',
  },
  {
    title: 'Route checklist',
    meta: 'Worksheet · 15 min',
    icon: ClipboardList,
    description: 'Review the stops on your route before sharing a sketch.',
    to: paths.week + '?view=checklist',
    category: 'Guides',
  },
]
export const sample =
  'local stops = { "Start", "Bridge", "Finish" }\n\nfor index, stop in ipairs(stops) do\n    print(index, stop)\nend'
export const output = '1    Start\n2    Bridge\n3    Finish'
export const objectives = [
  'Identify the start and end of a path.',
  'Trace the order of three stops.',
  'Describe how the platform returns.',
]
