import { AccountRepository } from "../../domain/repositories/AccountRepository"
import { Account } from "../../domain/entities/Account"
import pgpFactory from "pg-promise"

const pgp = pgpFactory()
const db = pgp(process.env.DATABASE_URL!)

export class PgAccountRepository implements AccountRepository {

  async create(account: Account): Promise<void> {
    await db.none(`insert into clients.account(account_id,user_id,branch,checking_account)
      values($1,$2,$3,$4)
      on conflict (account_id) do update set branch=excluded.branch, checking_account=excluded.checking_account`,
      [account.id, account.userId, account.branch, account.checkingAccount])
  }

  async findByUserId(userId: string): Promise<Account | null> {
    const r = await db.oneOrNone(`select * from clients.account where user_id=$1`, [userId])
    return r ? new Account({ id: r.account_id, userId: r.user_id, branch: r.branch, checkingAccount: r.checking_account }) : null
  }
}
