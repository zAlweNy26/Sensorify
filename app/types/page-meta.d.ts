declare module '#app' {
  interface PageMeta {
    /** Translation key of the title used for the hidden page heading and the document title. */
    titleKey?: string
    /** The tab a detail page belongs to. Pages without a parent are tabs themselves. */
    parent?: '/' | '/missing' | '/settings'
  }
}

export {}
