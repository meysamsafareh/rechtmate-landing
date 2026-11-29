export function createPageUrl(pageName) {
  const page = String(pageName || "").trim().replace(/^\/+|\/+$/g, "");
  return page ? `/${page}` : "/";
}
