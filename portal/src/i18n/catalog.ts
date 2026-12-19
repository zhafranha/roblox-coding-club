import { catalog, indonesianCatalog } from 'virtual:club-content'
import { useLocale } from './locale'
export function useCatalog() {
  return useLocale() === 'id' ? indonesianCatalog : catalog
}
