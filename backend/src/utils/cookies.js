export function refreshCookieName(config) {
  return config.nodeEnv === "production" ? "__Secure-thaigax_refresh" : "thaigax_refresh";
}

export function csrfCookieName(config) {
  return config.nodeEnv === "production" ? "__Host-thaigax_csrf" : "thaigax_csrf";
}

export function setCsrfCookie(response, csrfToken, config) {
  response.cookie(csrfCookieName(config), csrfToken, {
    secure: config.nodeEnv === "production",
    sameSite: config.cookieSameSite,
    httpOnly: false,
    path: "/",
    maxAge: config.refreshTokenDays * 24 * 60 * 60 * 1000,
  });
}

export function setSessionCookies(response, refreshToken, csrfToken, config) {
  response.cookie(refreshCookieName(config), refreshToken, {
    secure: config.nodeEnv === "production",
    sameSite: config.cookieSameSite,
    httpOnly: true,
    path: "/api/v1/auth",
    maxAge: config.refreshTokenDays * 24 * 60 * 60 * 1000,
  });
  setCsrfCookie(response, csrfToken, config);
}

export function clearSessionCookies(response, config) {
  response.clearCookie(refreshCookieName(config), {
    secure: config.nodeEnv === "production",
    sameSite: config.cookieSameSite,
    httpOnly: true,
    path: "/api/v1/auth",
  });
}