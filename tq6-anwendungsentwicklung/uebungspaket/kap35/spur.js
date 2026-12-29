import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import pino from "pino";

const kontext = new AsyncLocalStorage();

export const log = pino({
  redact: ["email", "kunde.email", "req.headers.authorization"],
  mixin: () => ({ spur: kontext.getStore()?.spur }),
});

export function mitSpur(req, res, next) {
  const mitgebracht = req.get("X-Correlation-Id") ?? "";
  const spur = /^[\w-]{8,64}$/.test(mitgebracht) ? mitgebracht : randomUUID();
  res.set("X-Correlation-Id", spur);
  kontext.run({ spur }, next);
}
