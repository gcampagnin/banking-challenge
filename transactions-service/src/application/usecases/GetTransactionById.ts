import { TransactionRepository } from "../../domain/repositories/TransactionRepository"

export class GetTransactionById {
  constructor(private repo: TransactionRepository) {}
  async exec(id: string) { return this.repo.findById(id) }
}
