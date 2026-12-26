// Strata / Studio components (DESIGN.md §4). Server components only: no
// hydration (ADR-0010 D3). Behaviour comes from the enhancement layer in
// public/enhance/, through data- attributes. The Studio II homepage's
// sections live in src/components/home (S2).

export { EmptyState } from './EmptyState'
export { PreviewBar } from './PreviewBar'
export { ComfortButton, ReadingComfort } from './ReadingComfort'
export { SearchPalette } from './SearchPalette'
export { Container, Measure, Section, SectionHead, Split, type Surface, VisuallyHidden } from './Section'
export { SectionTabs, type Tab } from './SectionTabs'
export { StructuredData } from './StructuredData'
export { SiteFooter } from './SiteFooter'
export { BackToTop, MobileMenu, NavMenu, SiteHeader, SkipLink } from './SiteHeader'
