import { useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { CircleHelp, FlaskConical, Shapes } from 'lucide-react'
import { AppShell, Dialog, IconButton, ActionLink } from '../design'
import mark from '../assets/code.svg'
import { groups, paths } from './fixtures'
import { Dashboard, Week, Lesson, ExercisePage, Progress, Resources } from './Pages'
import { Components, Tokens } from './Reference'
import './showcase.css'

export default function Showcase() {
  const [help, setHelp] = useState(false)
  return (
    <AppShell
      groups={groups}
      brand={
        <Link to={paths.home}>
          <img alt="" src={mark} width="34" height="34" />
          Roblox Coding Club
        </Link>
      }
      tools={
        <>
          <span className="workspace-demo">
            <FlaskConical size={15} aria-hidden />
            Demo<span> content</span>
          </span>
          <Link className="kit-link" to={paths.components}>
            <Shapes size={18} aria-hidden />
            Component library
          </Link>
          <IconButton label="About the preview" icon={CircleHelp} onClick={() => setHelp(true)} />
        </>
      }
    >
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="week" element={<Week />} />
        <Route path="lesson" element={<Lesson />} />
        <Route path="exercise" element={<ExercisePage />} />
        <Route path="resources" element={<Resources />} />
        <Route path="progress" element={<Progress />} />
        <Route path="components" element={<Components />} />
        <Route path="tokens" element={<Tokens />} />
        <Route path="*" element={<h1>Preview unavailable</h1>} />
      </Routes>
      <Dialog title="About the preview" open={help} onClose={() => setHelp(false)}>
        <p>
          These screens use fictional examples. Progress and dates are illustrations. No changes are
          saved, no code runs and no answers are graded.
        </p>
        <div onClick={() => setHelp(false)}>
          <ActionLink to={paths.components}>Browse components</ActionLink>
        </div>
      </Dialog>
    </AppShell>
  )
}
