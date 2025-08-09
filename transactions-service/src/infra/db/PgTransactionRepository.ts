import { TransactionRepository } from "../../domain/repositories/TransactionRepository"
import { Transaction } from "../../domain/entities/Transaction"
import { db } from './pg';

export class PgTransactionRepository implements TransactionRepository {

  async create(tx: Transaction): Promise<void> {
    await db.none(`insert into banking.transaction(transaction_id,sender_user_id,receiver_user_id,amount,description,created_at)
      values($1,$2,$3,$4,$5,$6)`,
      [tx.id, tx.senderUserId, tx.receiverUserId, tx.amount, tx.description, tx.createdAt])
  }

  async findById(id: string): Promise<Transaction | null> {
    const r = await db.oneOrNone(`select * from banking.transaction where transaction_id=$1`, [id])
    return r ? new Transaction({ id: r.transaction_id, senderUserId: r.sender_user_id, receiverUserId: r.receiver_user_id, amount: Number(r.amount), description: r.description, createdAt: r.created_at }) : null
  }

  async listByUserId(userId: string): Promise<Transaction[]> {
    const rows = await db.manyOrNone(`select * from banking.transaction where sender_user_id=$1 or receiver_user_id=$1 order by created_at desc`, [userId])
    return rows.map(r => new Transaction({ id: r.transaction_id, senderUserId: r.sender_user_id, receiverUserId: r.receiver_user_id, amount: Number(r.amount), description: r.description, createdAt: r.created_at }))
  }
}
