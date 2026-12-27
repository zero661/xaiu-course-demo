export class ApiError extends Error {
  constructor(status, message, code = 'ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const ok = (res, data = null, message = 'success') => {
  res.json({ code: 0, message, data });
};

export const fail = (res, status, message, code = 'ERROR') => {
  res.status(status).json({ code: status, message, data: null, error: code });
};

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function pageParams(query) {
  const page = Math.max(1, Number(query.page || 1));
  const pageSize = Math.min(200, Math.max(1, Number(query.pageSize || 20)));
  return { page, pageSize, limit: pageSize, offset: (page - 1) * pageSize };
}
