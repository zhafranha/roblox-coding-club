import { msg } from '../i18n/locale'
import { Badge, Card } from '../design'
import type { Activity } from './activity'
import { Knowledge, Sequence, Prediction } from './Checks'
import { Simulation, Studio, Worksheet } from './Practice'
import { lazy } from 'react'
import './activities.css'
const Guided = lazy(() => import('./CombinedGuidedChallenge'))
const Program = lazy(() => import('./Program').then(({ Program }) => ({ default: Program })))
function labelFor(a: Activity) {
  switch (a.type) {
    case 'reading':
      return a.config.title
    case 'mission':
      return a.config.objective
    case 'studio':
      return a.config.instructions
    case 'quiz':
      return msg('Knowledge check')
    case 'multiple':
      return msg('Multiple answers')
    case 'boolean':
      return a.config.title ?? msg('True or false')
    case 'prediction':
      return a.config.title ?? msg('Predict the output')
    case 'sequencing':
      return msg('Order the steps')
    default:
      return a.config.title
  }
}
export default function Interactive({
  activity: a,
  done,
  mark,
}: {
  activity: Activity
  done: boolean
  mark: (v: boolean) => void
}) {
  const achieve = () => mark(true)
  function body() {
    switch (a.type) {
      case 'guided':
        return <Guided config={a.config} done={done} achieve={achieve} />
      case 'quiz':
      case 'multiple':
      case 'boolean':
        return <Knowledge activity={a} achieve={achieve} />
      case 'sequencing':
        return <Sequence activity={a} achieve={achieve} />
      case 'prediction':
        return <Prediction activity={a} achieve={achieve} />
      case 'simulation':
        return <Simulation config={a.config} achieve={achieve} />
      case 'worksheet':
        return <Worksheet config={a.config} done={done} mark={mark} />
      case 'studio':
        return a.config.guide && <Studio guide={a.config.guide} done={done} mark={mark} />
      case 'playground':
      case 'challenge':
      case 'debugging':
        return <Program activity={a} done={done} mark={mark} />
    }
  }
  const title = labelFor(a)
  return (
    <section className="learning" aria-label={title}>
      <Card className="stack pad">
        <div className="split">
          <h2>{title}</h2>
          <Badge tone={done ? 'success' : 'info'}>
            {done
              ? msg('Complete')
              : a.completion === 'manual'
                ? msg('Self-check')
                : msg('Practice')}
          </Badge>
        </div>
        {body()}
      </Card>
    </section>
  )
}
