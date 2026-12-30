export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError" || err.name === "CastError") {
    status = 400;
  } else if (err.code === 11000) {
    status = 409;
    message = "That username or email is already taken";
  }

  if (status >= 500) {
    console.error(err);
    message = "Something went wrong";
  }

  res.status(status).json({ message });
};
