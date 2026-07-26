// Centralised 500 response — hides raw error internals (Mongoose field/model
// names, stack traces) from clients outside development, without touching
// every controller's error-handling shape.
const serverError = (res, err) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === "production" ? "Something went wrong" : err.message,
  });
};

export default serverError;
