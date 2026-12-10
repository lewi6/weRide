import { Router } from "express"

import { getDatabaseState } from "../db/connect.ts"

export const healthRouter = Router()

healthRouter.get("/", (_req, res) => {
  const database = getDatabaseState()
  const ok = database === "connected"
  res.status(ok ? 200 : 503).json({
    status: ok ? "ok" : "degraded",
    database,
    timestamp: new Date().toISOString(),
  })
})
