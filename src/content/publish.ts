import type { Publishable } from './types'

// Content waiting for family consent stays in the data but is never rendered
export function onlyPublished<T extends Publishable>(items: T[]): T[] {
  return items.filter(item => item.published !== false)
}
