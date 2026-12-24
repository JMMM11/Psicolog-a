/** Error de negocio con el código HTTP que debe devolver la API. */
export class AppError extends Error {
  constructor(message: string, readonly status: 400 | 404 | 409 | 429 | 503) {
    super(message);
  }
}
