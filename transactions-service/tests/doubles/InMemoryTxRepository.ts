import { TransactionRepository } from "../../src/domain/repositories/TransactionRepository"
import { Transaction } from "../../src/domain/entities/Transaction"

export class InMemoryTxRepository implements TransactionRepository {
  items = new Map<string, Transaction>()
  async create(tx: Transaction): Promise<void> { this.items.set(tx.id, tx) }
  async findById(id: string): Promise<Transaction | null> { return this.items.get(id) ?? null }
  async listByUserId(userId: string): Promise<Transaction[]> {
    return Array.from(this.items.values()).filter(t => t.senderUserId === userId || t.receiverUserId === userId)
  }
}
