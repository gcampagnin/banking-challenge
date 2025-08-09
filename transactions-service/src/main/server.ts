import { fastify } from "fastify"
import { registerRoutes } from "../infra/http/routes"
import { build } from "./container"
import 'dotenv/config'
import amqplib from "amqplib"

async function bootstrap() {
  const app = fastify({ logger: true })
  const mqUrl = process.env.RABBIT_URL || "amqp://localhost:5672"
  const { createTx, getById, listByUser } = build(mqUrl)

  try {
    const conn = await amqplib.connect(mqUrl)
    const ch = await conn.createChannel()
    await ch.assertExchange("users.events", "topic", { durable: true })
    const q = await ch.assertQueue("", { exclusive: true })
    await ch.bindQueue(q.queue, "users.events", "user.banking.updated")
    ch.consume(q.queue, msg => {
      if (msg) {
        app.log.info({ event: "user.banking.updated", payload: msg.content.toString() })
        ch.ack(msg)
      }
    })
  } catch (e) {
    app.log.warn("RabbitMQ não disponível ainda; consumer será retomado no próximo start. " + (e as Error).message)
  }

  const controller = { tx: new (await import("../infra/http/TransactionController")).TransactionController(createTx, getById, listByUser) }
  await registerRoutes(app, controller)
  const port = Number(process.env.PORT || 4002)
  await app.listen({ host: "0.0.0.0", port })
  app.log.info(`[transactions-service] listening on ${port}`)
}

bootstrap().catch((e) => { console.error(e); process.exit(1) })
