import { collectRelease } from './catalog.ts'
const { catalog } = await collectRelease('content')
const { course, topics, resources } = catalog
console.log(
  `Valid course: ${course.phases.length} phases, ${course.weeks.length} weeks, ${topics.length} released topics, ${resources.length} public resources`,
)
