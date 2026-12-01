import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req.body / req.query / req.params with a zod schema.
 * Validated query data is exposed as req.validatedQuery (Express 5 safe).
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      path: issue.path.join('.') || source,
      message: issue.message
    }));
    return next(new ApiError(400, errors[0]?.message || 'Validation failed', errors));
  }

  if (source === 'body') req.body = result.data;
  else if (source === 'query') req.validatedQuery = result.data;
  else req.validatedParams = result.data;

  next();
};
