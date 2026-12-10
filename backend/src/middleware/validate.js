// Validates req.body with a zod schema and replaces it with the parsed value.
// Errors are turned into 400 responses by the error handler.
const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body ?? {});
  next();
};

module.exports = { validate };
