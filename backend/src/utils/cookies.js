export function refreshCookieName(config) {
  return config.nodeEnv === "production" ? "__Secure-thaigax_refresh" : "thaigax_refresh";
}
export const csrfCookieName = "thaigax_csrf";
export function setSessionCookies(response, refreshToken, csrfToken, config) {
  const secure = config.nodeEnv === "production";
  const common = { secure, sameSite: config.cookieSameSite, maxAge: config.refreshTokenDays * 86400000 };
  response.cookie(refreshCookieName(config), refreshToken, { ...common, httpOnly: true, path: "/api/v1/auth" });
  response.cookie(csrfCookieName, csrfToken, { ...common, httpOnly: false, path: "/" });
}
export function clearSessionCookies(response, config) {
  const common = { secure: config.nodeEnv === "production", sameSite: config.cookieSameSite };
  response.clearCookie(refreshCookieName(config), { ...common, httpOnly: true, path: "/api/v1/auth" });
  response.clearCookie(csrfCookieName, { ...common, httpOnly: false, path: "/" });
}