export class AppError extends Error {
  constructor(error: string, public status = 400) {
    super(error)
  }
}
