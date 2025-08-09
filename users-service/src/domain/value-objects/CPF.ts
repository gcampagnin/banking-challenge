export class CPF {
  static clean(c: string) {
    return c.replace(/\D/g, '')
  }
  static isValid(cpf: string) {
    const v = this.clean(cpf)
    if (!/^\d{11}$/.test(v)) return false
    if (/^(\d)\1{10}$/.test(v)) return false
    const calc = (b: string, f: number) => {
      let s = 0
      for (let i = 0; i < b.length; i++) s += parseInt(b[i]) * f--
      const r = (s * 10) % 11
      return r === 10 ? 0 : r
    }
    const d1 = calc(v.slice(0, 9), 10),
      d2 = calc(v.slice(0, 10), 11)
    return d1 === parseInt(v[9]) && d2 === parseInt(v[10])
  }
}
