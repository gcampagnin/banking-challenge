import { User } from "../entities/User"

export interface UserRepository {
  create(user: User): Promise<void>
  findById(id: string): Promise<User | null>
  findByEmail(email: string): Promise<User | null>
  updatePartial(id: string, patch: Partial<User["props"]>): Promise<void>
}
