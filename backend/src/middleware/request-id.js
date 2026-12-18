import { randomUUID } from "node:crypto";
export function requestId(_req, res, next) {
  res.locals.requestId = randomUUID();
  res.setHeader("X-Request-ID", res.locals.requestId);
  next();
}