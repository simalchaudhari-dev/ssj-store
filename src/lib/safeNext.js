/* Only allow redirects to paths on this site (blocks "https://evil.com" and "//evil.com"). */
export const safeNext = (n) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "");
