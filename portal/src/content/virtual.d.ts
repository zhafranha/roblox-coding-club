declare module 'virtual:club-content' {
  export const downloads: Readonly<Partial<Record<string, string>>>
  export const catalog: import('./schema').Catalog
  export const indonesianCatalog: typeof catalog
  export const lessons: Readonly<
    Partial<Record<string, () => Promise<{ default: import('mdx/types').MDXContent }>>>
  >
}
