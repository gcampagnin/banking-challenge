import { Transaction } from "../entities/Transaction"
export interface TransactionRepository {
  create(tx: Transaction): Promise<void>
  findById(id: string): Promise<Transaction | null>
  listByUserId(userId: string): Promise<Transaction[]>
}
