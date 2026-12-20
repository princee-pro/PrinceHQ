// Strata / Studio components (DESIGN.md §4). Server components only: no
// hydration (ADR-0010 D3). Behaviour comes from the enhancement layer in
// public/enhance/, through data- attributes. The Studio II homepage's
// sections live in src/components/home (S2).

export { EmptyState } from './EmptyState'
export { SearchPalette } from './SearchPalette'
export { Container, Measure, Section, SectionHead, Split, type Surface, VisuallyHidden } from './Section'
export { SiteFooter } from './SiteFooter'
export { BackToTop, type CurrentPlace, MobileMenu, NavMenu, SiteHeader, SkipLink } from './SiteHeader'
