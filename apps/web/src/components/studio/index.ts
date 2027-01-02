// Strata / Studio components (DESIGN.md §4). Server components only: no
// hydration (ADR-0010 D3). Behaviour comes from the enhancement layer in
// public/enhance/, through data- attributes. The parts
// every page is made of are in src/components/kit (ADR-0050).

export { EmptyState } from './EmptyState'
export { PreviewBar } from './PreviewBar'
export { ComfortButton, ReadingComfort } from './ReadingComfort'
export { SearchPalette } from './SearchPalette'
export { SectionTabs, type Tab } from './SectionTabs'
export { StructuredData } from './StructuredData'
export { VisuallyHidden } from './VisuallyHidden'
export { SiteFooter } from './SiteFooter'
export { BackToTop, MobileMenu, NavMenu, SiteHeader, SkipLink } from './SiteHeader'
