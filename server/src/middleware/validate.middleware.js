import ApiError from '../utils/ApiError.js';

/**
 * Joi validation middleware factory.
 * validate({ body: schema, query: schema, params: schema })
 * Unknown keys are stripped; failures → 400 with per-field messages.
 */
const validate = (schemas) => (req, res, next) => {
  for (const key of ['params', 'query', 'body']) {
    const schema = schemas[key];
    if (!schema) continue;

    const { error, value } = schema.validate(req[key], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message.replace(/"/g, "'"));
      return next(ApiError.badRequest('Validation failed', details));
    }

    // express@4 allows assigning req.query; params is always writable
    if (key === 'query') req.query = value;
    else req[key] = value;
  }
  return next();
};

export default validate;
