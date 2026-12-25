export const statusLabels = {
  'In progress': 'Sedang dikerjakan',
  Planning: 'Perencanaan',
  Completed: 'Selesai',
  'On hold': 'Ditunda',
}

export const categoryLabels = {
  'Brand identity': 'Identitas merek',
  'Web design': 'Desain web',
  'Product design': 'Desain produk',
  Marketing: 'Pemasaran',
}

export function labelStatus(status) {
  return statusLabels[status] || status
}

export function labelCategory(category) {
  return categoryLabels[category] || category
}

export function labelTeam(teamName) {
  return teamName ? teamName.replace(/^Team\b/, 'Tim') : 'Tim'
}
