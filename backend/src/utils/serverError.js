// Centralised 500 response — hides raw error internals (Mongoose field/model
// names, stack traces) from clients outside development, without touching
// every controller's error-handling shape.
const serverError = (res, err) => {
  console.error(err);

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ success: false, message: `${field} is already registered` });
  }

  if (err?.name === "ValidationError") {
    const message = Object.values(err.errors || {})[0]?.message || "Invalid data";
    return res.status(400).json({ success: false, message });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid identifier" });
  }

  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === "production" ? "Something went wrong" : err.message,
  });
};

export default serverError;
