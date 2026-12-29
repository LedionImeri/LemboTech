const BASE = "http://internal";

/**
 * Returns the page to open after signing in. The value comes from the address bar,
 * so anything that could lead to another website is replaced by the fallback.
 */
export function safeReturnPath(value: unknown, fallback = "/llogaria") {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  if (!URL.canParse(value, BASE)) return fallback;

  const url = new URL(value, BASE);
  // `/..//evil.com` normalizes to `//evil.com`, which browsers treat as a host.
  if (url.origin !== BASE || url.pathname.startsWith("//")) return fallback;
  return url.pathname + url.search;
}

export function loginPath(returnTo: string) {
  return `/hyr?vazhdo=${encodeURIComponent(returnTo)}`;
}
