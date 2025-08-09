import { fastify } from "fastify"
import { registerRoutes } from "../infra/http/routes"
import { build } from "./container"
import 'dotenv/config'

async function bootstrap() {
  const app = fastify({ logger: true })
  const { userController, accountController } = build()
  await registerRoutes(app, { user: userController, account: accountController })
  const port = Number(process.env.PORT || 4001)
  await app.listen({ host: "0.0.0.0", port })
  app.log.info(`[users-service] listening on ${port}`)
}

bootstrap().catch((e) => { console.error(e); process.exit(1) })
