import { CATEGORIES } from '../constants'

export const mockCategories = CATEGORIES.map((c, i) => ({
  ...c,
  id: c.id,
  enabled: true,
  reportCount: 0, // computed at runtime from issues
  order: i,
}))
