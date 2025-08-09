import { AppError } from "../errors"
import { UserRepository } from "../../domain/repositories/UserRepository"
import { AccountRepository } from "../../domain/repositories/AccountRepository"
import { UserPatchInput } from "../dto"
import { Email } from "../../domain/value-objects/Email"
import amqplib from "amqplib"

export class PatchUser {
  constructor(
    public users: UserRepository,
    private accounts: AccountRepository,
    private mqUrl: string
  ) {}

  async exec(userId: string, patch: UserPatchInput) {
    if (patch.email && !Email.isValid(patch.email)) throw new AppError("Invalid email", 422)
    await this.users.updatePartial(userId, { name: patch.name, email: patch.email, address: patch.address } as any)

    if (patch.bankingDetails) {
      const existing = await this.accounts.findByUserId(userId)
      if (!existing) throw new AppError("User has no account", 400)
      // upsert simples reaproveitando create (com ON CONFLICT na infra)
      await this.accounts.create({ props: { id: existing.id, userId, branch: patch.bankingDetails.branch, checkingAccount: patch.bankingDetails.checkingAccount } } as any)

      // publica evento
      const conn = await amqplib.connect(this.mqUrl)
      const ch = await conn.createChannel()
      const ex = "users.events"
      await ch.assertExchange(ex, "topic", { durable: true })
      await ch.publish(ex, "user.banking.updated", Buffer.from(JSON.stringify({
        userId,
        bankingDetails: patch.bankingDetails,
        updatedAt: new Date().toISOString()
      })))
      await ch.close(); await conn.close()
    }
    return { ok: true }
  }
}
