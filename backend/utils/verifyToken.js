import jwt from "jsonwebtoken";
import { createError } from "./error.js";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.access_token;
  if (!token) return next(createError(401, "You are not logged in"));

  try {
    req.user = jwt.verify(token, process.env.JWT);
    next();
  } catch {
    next(createError(401, "Your session is invalid or has expired"));
  }
};
