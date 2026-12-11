// Extra page meta used by the vendor layout.
declare module '#app' {
  interface PageMeta {
    /** One button shown in the vendor top bar instead of the status, e.g. Shops → "+ Add a shop". */
    topbarAction?: { label: string, to: string }
    /** Top-bar title. A function can use composables, e.g. the owner's name. */
    vendorTitle?: string | (() => string)
    /** Breadcrumb before the title, e.g. "Complaints ›" on a case page. */
    vendorParent?: { label: string, to: string }
    /** Status tag after the title, e.g. "Needs your reply" on a case page. */
    vendorTitleTag?: () => { label: string, tone: 'warning' | 'danger' | 'neutral' | 'success' | 'brand' } | null
    /** false hides the "Receiving orders" pill and "Shop open" switch (case pages). */
    topbarStatus?: boolean
    /** Grey note shown instead of the shop status, e.g. Menu → "Each shop has its own menu". */
    topbarNote?: string
    /** Opens only once the shop is approved. Before that the vendor layout shows a locked card instead of the page. */
    approvalFeature?: 'Orders' | 'Earnings' | 'Complaints'
  }
}

export {}
