class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Parses a positive integer route parameter, or throws 400.
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Некорректный id');
  return id;
}

module.exports = { HttpError, parseId };
