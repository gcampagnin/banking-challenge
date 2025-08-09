import { FastifyReply, FastifyRequest } from "fastify"
import { SignUpUser } from "../../application/usecases/SignUpUser"
import { GetUserDetails } from "../../application/usecases/GetUserDetails"
import { PatchUser } from "../../application/usecases/PatchUser"
import { signUpSchema, userPatchSchema } from "./validators"
import { AppError } from "../../application/errors"
import fs from "node:fs"
import path from "node:path"

export class UserController {
  constructor(
    private signUpUser: SignUpUser,
    private getUserDetails: GetUserDetails,
    private patchUser: PatchUser,
    private uploadDir: string
  ) {}

  health = async () => ({ alive: true })

  signUp = async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const data = signUpSchema.parse(req.body)
      const result = await this.signUpUser.exec(data)
      return reply.send(result)
    } catch (e:any) {
      const status = e instanceof AppError ? e.status : 422
      return reply.status(status).send({ error: e.message })
    }
  }

  getById = async (req: FastifyRequest, reply: FastifyReply) => {
    const { userId } = req.params as { userId: string }
    const data = await this.getUserDetails.exec(userId)
    if (!data) return reply.status(404).send({ error: "User not found" })
    return reply.send(data)
  }

  patch = async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const { userId } = req.params as { userId: string }
      const body = userPatchSchema.parse(req.body)
      const out = await this.patchUser.exec(userId, body)
      return reply.send(out)
    } catch (e:any) {
      const status = e instanceof AppError ? e.status : 422
      return reply.status(status).send({ error: e.message })
    }
  }

  updateProfilePicture = async (req: FastifyRequest, reply: FastifyReply) => {
    const { userId } = req.params as { userId: string }
    const data = await req.file()
    if (!data) return reply.status(400).send({ error: "file required" })
    const dir = path.resolve(this.uploadDir)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    const filepath = path.join(dir, `${userId}_${data.filename}`)
    await fs.promises.writeFile(filepath, await data.toBuffer())
    await this.patchUser.users.updatePartial(userId, { profilePicturePath: filepath } as any)
    return reply.send({ ok: true, path: filepath })
  }
}
