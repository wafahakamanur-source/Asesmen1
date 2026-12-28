const CLIENTS = [
  'Northstar Studio',
  'Forma & Co.',
  'Goodwell',
  'June Homes',
  'Fieldwork',
  'Common Ground',
]

const CATEGORIES = [
  'Brand identity',
  'Web design',
  'Product design',
  'Marketing',
]

const STATUSES = [
  'In progress',
  'Planning',
  'Completed',
  'On hold',
]

function futureDate(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

function getDefaultProgress(status, index) {
  if (status === 'Completed') return 100
  if (status === 'On hold') return 18
  if (status === 'Planning') return [10, 25, 34][index % 3]
  return [42, 68, 82][index % 3]
}

export function fromApiProject(post, index) {
  const defaultStatus = STATUSES[index % STATUSES.length]
  const status = STATUSES.includes(post.status) ? post.status : defaultStatus
  const budget = Number(post.budget)
  const progress = Number(post.progress)
  const team = Number(post.team)
  const userId = Number(post.userId) || 0
  const hasEditableProjectData =
    post.client !== undefined || post.category !== undefined

  const name = typeof post.title === 'string'
    ? post.title
    : typeof post.name === 'string'
      ? post.name
      : `Project ${index + 1}`
  const description = typeof post.description === 'string'
    ? post.description
    : typeof post.body === 'string'
      ? post.body
      : ''

  return {
    id: String(post.id),
    apiId: post.id,
    name: hasEditableProjectData
      ? name
      : name.replace(/\b\w/g, (letter) => letter.toUpperCase()),
    client: post.client || CLIENTS[(userId + index) % CLIENTS.length],
    category: post.category || CATEGORIES[index % CATEGORIES.length],
    status,
    dueDate: post.dueDate || futureDate(8 + ((index * 7) % 70)),
    startDate:
      post.startDate
      || post.beginDate
      || futureDate(-((index * 3) % 30)),
    budget: Number.isFinite(budget)
      ? budget
      : 4200 + ((index * 1375) % 18000),
    description,
    progress: Number.isFinite(progress)
      ? progress
      : getDefaultProgress(status, index),
    team: Number.isFinite(team) ? team : 2 + (index % 4),
    teamName: post.teamName || `Team ${(index % 5) + 1}`,
  }
}

export function toApiProject(project) {
  return {
    title: project.name,
    body: project.description,
    description: project.description,
    userId: 1,
    client: project.client,
    category: project.category,
    status: project.status,
    startDate: project.startDate,
    dueDate: project.dueDate,
    budget: project.budget,
    progress: project.progress,
    team: project.team,
    teamName: project.teamName,
  }
}
