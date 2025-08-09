import { UserRepository } from "../../src/domain/repositories/UserRepository"
import { User } from "../../src/domain/entities/User"

export class InMemoryUserRepository implements UserRepository {
  items = new Map<string, User>()

  async create(user: User): Promise<void> {
    const dup = Array.from(this.items.values()).find(u => u.email === user.email)
    if (dup) throw new Error("duplicate email")
    this.items.set(user.id, user)
  }

  async findById(id: string): Promise<User | null> {
    return this.items.get(id) ?? null
  }

  async findByEmail(email: string): Promise<User | null> {
    const found = Array.from(this.items.values()).find(u => u.email === email)
    return found ?? null
  }

  async updatePartial(id: string, patch: Partial<User["props"]>): Promise<void> {
    const cur = this.items.get(id)
    if (!cur) return
    const next = new User({ ...cur.props, ...patch })
    this.items.set(id, next)
  }
}
