const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

const getSecret = () =>
  process.env.JWT_SECRET || "rahasia-jwt-2428240114-manajemen-acara-panjang";

// POST /auth/register
const register = (req, res) => {
  const { username, password } = req.body || {};
  const detail = [];

  if (!username || String(username).trim().length < 3) {
    detail.push("Username minimal 3 karakter");
  }
  if (!password || String(password).length < 6) {
    detail.push("Password minimal 6 karakter");
  }
  if (detail.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Data registrasi tidak valid",
      detail,
    });
  }

  if (userModel.findByUsername(username.trim())) {
    return res.status(409).json({
      status: "error",
      message: "Username sudah dipakai",
    });
  }

  const user = userModel.createUser({
    username: username.trim(),
    password: String(password),
    role: "user",
  });

  return res.status(201).json(userModel.toPublicUser(user));
};

// POST /auth/login
const login = (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({
      status: "error",
      message: "Username dan password wajib diisi",
    });
  }

  const user = userModel.findByUsername(String(username).trim());
  if (!user || !bcrypt.compareSync(String(password), user.passwordHash)) {
    return res.status(401).json({
      status: "error",
      message: "Username atau password salah",
    });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );

  return res.status(200).json({ token });
};

// GET /auth/me
const me = (req, res) => {
  const user = userModel.findById(req.user.id);
  if (!user) {
    return res.status(404).json({
      status: "error",
      message: "Pengguna tidak ditemukan",
    });
  }
  return res.status(200).json(userModel.toPublicUser(user));
};

// PUT /auth/me — edit profil sendiri
const updateMe = (req, res) => {
  const { namaLengkap, email, telepon, alamat } = req.body || {};
  const detail = [];

  if (!namaLengkap || String(namaLengkap).trim().length < 2) {
    detail.push("Nama lengkap minimal 2 karakter");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    detail.push("Format email tidak valid");
  }
  if (detail.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Data profil tidak valid",
      detail,
    });
  }

  const updated = userModel.updateProfile(req.user.id, {
    namaLengkap: String(namaLengkap).trim(),
    email: email ? String(email).trim() : "",
    telepon: telepon ? String(telepon).trim() : "",
    alamat: {
      jalan: alamat?.jalan ? String(alamat.jalan).trim() : "",
      kota: alamat?.kota ? String(alamat.kota).trim() : "",
    },
  });

  if (!updated) {
    return res.status(404).json({
      status: "error",
      message: "Pengguna tidak ditemukan",
    });
  }

  return res.status(200).json(userModel.toPublicUser(updated));
};

// PUT /auth/password — ubah password sendiri
const changePassword = (req, res) => {
  const { passwordLama, passwordBaru } = req.body || {};
  const user = userModel.findById(req.user.id);

  if (!user) {
    return res.status(404).json({
      status: "error",
      message: "Pengguna tidak ditemukan",
    });
  }

  if (!passwordLama || !bcrypt.compareSync(String(passwordLama), user.passwordHash)) {
    return res.status(400).json({
      status: "error",
      message: "Password saat ini salah",
    });
  }

  if (!passwordBaru || String(passwordBaru).length < 6) {
    return res.status(400).json({
      status: "error",
      message: "Password baru minimal 6 karakter",
    });
  }

  userModel.updatePassword(user.id, String(passwordBaru));
  return res.status(200).json({
    status: "success",
    message: "Password berhasil diperbarui",
  });
};

module.exports = {
  register,
  login,
  me,
  updateMe,
  changePassword,
};
