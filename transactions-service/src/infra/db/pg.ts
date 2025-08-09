import 'dotenv/config';
import pgpFactory from 'pg-promise';

const pgp = pgpFactory();
export const db = pgp(process.env.DATABASE_URL!);