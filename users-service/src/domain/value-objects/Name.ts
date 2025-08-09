export class Name {
  static isLikelyFullName(n: string) {
    return /^[A-Za-zÀ-ÖØ-öø-ÿ]+(?:\s+[A-Za-zÀ-ÖØ-öø-ÿ]+)+$/.test(n.trim())
  }
}
