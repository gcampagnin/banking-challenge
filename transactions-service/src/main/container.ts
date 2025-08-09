import { PgTransactionRepository } from "../infra/db/PgTransactionRepository"
import { CreateTransaction } from "../application/usecases/CreateTransaction"
import { GetTransactionById } from "../application/usecases/GetTransactionById"
import { ListTransactionsByUser } from "../application/usecases/ListTransactionsByUser"

export function build(mqUrl: string) {
  const repo = new PgTransactionRepository()
  const createTx = new CreateTransaction(repo, mqUrl)
  const getById = new GetTransactionById(repo)
  const listByUser = new ListTransactionsByUser(repo)
  return { createTx, getById, listByUser }
}
