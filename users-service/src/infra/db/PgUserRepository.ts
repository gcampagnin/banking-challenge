import { UserRepository } from "../../domain/repositories/UserRepository"
import { User } from "../../domain/entities/User"
import pgpFactory from "pg-promise"

const pgp = pgpFactory()
const db = pgp(process.env.DATABASE_URL!)

export class PgUserRepository implements UserRepository {

  async create(user: User): Promise<void> {
    await db.none(`insert into clients."user"(user_id,name,email,document,address,profile_picture_path)
      values($1,$2,$3,$4,$5,$6)`, [user.id, user.name, user.email, user.document, JSON.stringify(user.address||{}), user.profilePicturePath])
  }

  async findById(id: string): Promise<User | null> {
    const r = await db.oneOrNone(`select * from clients."user" where user_id=$1`, [id])
    return r ? new User({ id: r.user_id, name: r.name, email: r.email, document: r.document, address: r.address, profilePicturePath: r.profile_picture_path }) : null
  }

  async findByEmail(email: string): Promise<User | null> {
    const r = await db.oneOrNone(`select * from clients."user" where email=$1`, [email])
    return r ? new User({ id: r.user_id, name: r.name, email: r.email, document: r.document, address: r.address, profilePicturePath: r.profile_picture_path }) : null
  }

  async updatePartial(id: string, patch: Partial<User["props"]>): Promise<void> {
    const sets = []; const vals:any[] = []; let i=1
    if (patch.name !== undefined) { sets.push(`name=$${i++}`); vals.push(patch.name) }
    if (patch.email !== undefined) { sets.push(`email=$${i++}`); vals.push(patch.email) }
    if (patch.address !== undefined) { sets.push(`address=$${i++}`); vals.push(JSON.stringify(patch.address)) }
    if (patch.profilePicturePath !== undefined) { sets.push(`profile_picture_path=$${i++}`); vals.push(patch.profilePicturePath) }
    if (!sets.length) return
    vals.push(id)
    await db.none(`update clients."user" set ${sets.join(",")} where user_id=$${i}`, vals)
  }
}
