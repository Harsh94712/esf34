// ─── Standard API Response Helpers ───────────────────────────────────────────
// Every API response goes through these helpers to guarantee a consistent shape.
// Shape: { success, data?, message?, pagination?, code? }

import type { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface SuccessResponseBody<T> {
  success: true;
  data: T;
  message?: string;
  pagination?: PaginationMeta;
}

interface ErrorResponseBody {
  success: false;
  message: string;
  code: string;
  details?: unknown;
}

// ─── Success responses ────────────────────────────────────────────────────────

export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode = 200,
  message?: string,
  pagination?: PaginationMeta,
): Response => {
  const body: SuccessResponseBody<T> = { success: true, data };
  if (message) body.message = message;
  if (pagination) body.pagination = pagination;
  return res.status(statusCode).json(body);
};

export const sendCreated = <T>(res: Response, data: T, message?: string): Response =>
  sendSuccess(res, data, 201, message);

export const sendNoContent = (res: Response): Response => res.status(204).send();

// ─── Error responses ──────────────────────────────────────────────────────────

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  code: string,
  details?: unknown,
): Response => {
  const body: ErrorResponseBody = { success: false, message, code };
  if (details !== undefined) body.details = details;
  return res.status(statusCode).json(body);
};

// ─── Pagination helper ────────────────────────────────────────────────────────

export const buildPagination = (page: number, limit: number, total: number): PaginationMeta => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

// ─── Pagination query parser ──────────────────────────────────────────────────

export const parsePagination = (
  query: Record<string, unknown>,
  defaults = { page: 1, limit: 20 },
): { page: number; limit: number; skip: number } => {
  const page = Math.max(1, parseInt(String(query['page'] ?? defaults.page), 10));
  const limit = Math.min(100, Math.max(1, parseInt(String(query['limit'] ?? defaults.limit), 10)));
  return { page, limit, skip: (page - 1) * limit };
};
