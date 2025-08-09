import { FastifyInstance } from "fastify"
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from "fastify-type-provider-zod"
import cors from "@fastify/cors"
import multipart from "@fastify/multipart"
import swagger from "@fastify/swagger"
import swaggerUI from "@fastify/swagger-ui"
import { UserController } from "./UserController"
import { AccountController } from "./AccountController"

export async function registerRoutes(app: FastifyInstance, c: { user: UserController; account: AccountController }) {
  app.withTypeProvider<ZodTypeProvider>()
  app.setSerializerCompiler(serializerCompiler)
  app.setValidatorCompiler(validatorCompiler)
  await app.register(cors, { origin: "*" })
  await app.register(multipart)
  await app.register(swagger, { openapi: { info: { title: "Users Service", version: "1.0.0" }}})
  await app.register(swaggerUI, { routePrefix: "/docs" })

  app.get("/health", c.user.health)
  app.post("/signup", c.user.signUp)
	app.post("/account", c.account.create)
  app.get("/api/users/:userId", c.user.getById)
  app.patch("/api/users/:userId", c.user.patch)
  app.patch("/api/users/:userId/profile-picture", c.user.updateProfilePicture)
}
