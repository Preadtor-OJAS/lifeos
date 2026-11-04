import mongoose from 'mongoose';
import { sendError } from './response.js';

/**
 * Middleware or utility to validate MongoDB ObjectId.
 */
export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Express middleware to validate :id parameter.
 */
export function validateObjectIdParam(req, res, next) {
  const { id } = req.params;
  if (!id || !isValidObjectId(id)) {
    return sendError(res, 'Invalid ID format', 400, 'INVALID_ID');
  }
  next();
}

