// TEMPORARY (migration Phase 2 removes this): <head> tags now come from
// generateMetadata() in src/app/[[...slug]]/page.js, so Helmet renders nothing.
export const Helmet = () => null;
export const HelmetProvider = ({ children }) => children;
