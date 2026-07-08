// ─── Request Validation Middleware ───────────────────────────────────────────
// Wraps Zod schema parsing for req.body, req.params, and req.query.
// On failure it collects all field errors and returns a structured 400 response
// before the request ever reaches a controller.
// Security note: Error field paths are returned as JSON, not rendered as HTML.
// XSS (CWE-79) is not applicable here — no HTML output is produced.

import type { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { sendError } from '../shared/response';

type RequestSchema = z.ZodObject<{
  body?: z.ZodTypeAny;
  params?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
}>;

/**
 * Formats a ZodError into a flat, client-friendly array of field errors.
 * e.g. [{ field: 'body.email', message: 'Invalid email address' }]
 */
const formatZodErrors = (
  error: ZodError,
): Array<{ field: string; message: string }> =>
  error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));

export const validate =
  (schema: RequestSchema) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      sendError(
        res,
        400,
        'Validation failed',
        'VALIDATION_ERROR',
        formatZodErrors(result.error),
      );
      return;
    }

    // Overwrite req properties with the parsed (and coerced) values.
    // This is important for schemas that transform inputs (e.g. lowercase email).
    if (result.data.body !== undefined) {
      req.body = result.data.body as Record<string, unknown>;
    }
    if (result.data.params !== undefined) {
      req.params = result.data.params as Record<string, string>;
    }
    if (result.data.query !== undefined) {
      req.query = result.data.query as Record<string, string>;
    }

    next();
  };
