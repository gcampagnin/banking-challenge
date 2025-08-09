import { FastifyInstance } from "fastify"
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from "fastify-type-provider-zod"
import cors from "@fastify/cors"
import swagger from "@fastify/swagger"
import swaggerUI from "@fastify/swagger-ui"
import { TransactionController } from "./TransactionController"

export async function registerRoutes(app: FastifyInstance, c: { tx: TransactionController }) {
  app.withTypeProvider<ZodTypeProvider>()
  app.setSerializerCompiler(serializerCompiler)
  app.setValidatorCompiler(validatorCompiler)
  await app.register(cors, { origin: "*" })
  await app.register(swagger, { openapi: { info: { title: "Transactions Service", version: "1.0.0" }}})
  await app.register(swaggerUI, { routePrefix: "/docs" })

  app.get("/health", c.tx.health)
  app.post("/api/transactions", c.tx.create)
  app.get("/api/transactions/:transactionId", c.tx.getById)
  app.get("/api/transactions/user/:userId", c.tx.listByUser)
}
