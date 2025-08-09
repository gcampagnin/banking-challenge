export class FakeRedis {
  store = new Map<string, string>()
  async get(key: string){ return this.store.get(key) ?? null }
  async set(key: string, val: string){ this.store.set(key, val); return "OK" }
}
export default FakeRedis
