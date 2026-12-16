"use client";
// TEMPORARY (migration Phase 2 removes this): lets the existing components keep
// `import { Link, useLocation } from "react-router-dom"` while running on Next.js.
import NextLink from "next/link";
import { usePathname } from "next/navigation";

export function Link({ to, href, ...rest }) {
  return <NextLink href={to ?? href ?? "#"} {...rest} />;
}

export const NavLink = Link;

export function useLocation() {
  return { pathname: usePathname() ?? "/", search: "", hash: "" };
}
