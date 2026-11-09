// Extra page meta used by the vendor layout.
declare module '#app' {
  interface PageMeta {
    /** One button shown in the vendor top bar instead of the status, e.g. Shops → "+ Add a shop". */
    topbarAction?: { label: string, to: string }
  }
}

export {}
