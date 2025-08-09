import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import pgpFactory from 'pg-promise'

async function run() {
  const pgp = pgpFactory()
  const db = pgp(process.env.DATABASE_URL!)

  await db.none(`create table if not exists public.__migrations_users (
    id serial primary key,
    name text not null unique,
    applied_at timestamptz not null default now()
  )`)

  const dir = path.resolve('migrations')
  const files = fs.readdirSync(dir).filter(f => /^\d+_.*\.sql$/.test(f)).sort()
  for (const f of files) {
    const exists = await db.oneOrNone(`select 1 from public.__migrations_users where name=$1`, [f])
    if (exists) { console.log('Skip', f); continue }
    const sql = fs.readFileSync(path.join(dir, f), 'utf-8')
    await db.tx(async t => {
      await t.none(sql)
      await t.none(`insert into public.__migrations_users(name) values($1)`, [f])
    })
    console.log('Applied', f)
  }
  await db.$pool.end()
}

run().catch(e => { console.error(e); process.exit(1) })
