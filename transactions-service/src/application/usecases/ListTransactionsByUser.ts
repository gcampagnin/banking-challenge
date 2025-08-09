import { TransactionRepository } from "../../domain/repositories/TransactionRepository"

export class ListTransactionsByUser {
  constructor(private repo: TransactionRepository) {}
  async exec(userId: string) { return this.repo.listByUserId(userId) }
}
