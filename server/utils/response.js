/**
 * Standard API response helper.
 */
export function sendSuccess(res, message, data = null, statusCode = 200) {
  const response = {
    success: true,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
}

export function sendError(res, message, statusCode = 400, code = 'BAD_REQUEST') {
  return res.status(statusCode).json({
    success: false,
    message,
    error: {
      message,
      code,
    },
  });
}

