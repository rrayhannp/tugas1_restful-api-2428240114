const jwt = require("jsonwebtoken");

const JWT_SECRET =
  process.env.JWT_SECRET || "rahasia-jwt-2428240114-manajemen-acara-panjang";

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      status: "error",
      message: "Token tidak ditemukan. Silakan login terlebih dahulu.",
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    const pesan =
      err.name === "TokenExpiredError"
        ? "Token kedaluwarsa. Silakan login ulang."
        : "Token tidak valid.";
    return res.status(401).json({
      status: "error",
      message: pesan,
    });
  }
};

const hanyaRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      status: "error",
      message: "Akses ditolak: peran Anda tidak diizinkan.",
    });
  }
  next();
};

module.exports = {
  verifyToken,
  hanyaRole,
};
