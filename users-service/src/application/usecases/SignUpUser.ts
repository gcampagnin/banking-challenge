import { randomUUID } from "node:crypto"
import { AppError } from "../errors"
import { UserRepository } from "../../domain/repositories/UserRepository"
import { Email } from "../../domain/value-objects/Email"
import { Name } from "../../domain/value-objects/Name"
import { CPF } from "../../domain/value-objects/CPF"
import { User } from "../../domain/entities/User"
import { SignUpInput, SignUpOutput } from "../dto"

export class SignUpUser {
  constructor(private users: UserRepository) {}
  async exec(input: SignUpInput): Promise<SignUpOutput> {
    const { name, email, document } = input
    if (!Name.isLikelyFullName(name)) throw new AppError("Invalid name", 422)
    if (!Email.isValid(email)) throw new AppError("Invalid email", 422)
    if (!CPF.isValid(document)) throw new AppError("Invalid document", 422)
    const exists = await this.users.findByEmail(email.toLowerCase())
    if (exists) throw new AppError("Email already in use", 409)
    const u = new User({ id: randomUUID(), name: name.trim(), email: email.toLowerCase(), document: CPF.clean(document) })
    await this.users.create(u)
    return { userId: u.id }
  }
}
