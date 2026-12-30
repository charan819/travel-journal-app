import rateLimit from "express-rate-limit";

// Slows down password guessing: only failed attempts are counted.
export const passwordLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many wrong tries. Wait 15 minutes and try again." },
});
