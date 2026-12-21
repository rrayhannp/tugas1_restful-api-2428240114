const bcrypt = require("bcryptjs");

// Akun bawaan untuk pengujian peran admin dan user
const users = [
  {
    id: 1,
    username: "admin",
    passwordHash: bcrypt.hashSync("admin123", 10),
    role: "admin",
    namaLengkap: "Admin AcaraStage",
    email: "admin@acarastage.id",
    telepon: "081234567890",
    alamat: {
      jalan: "Jl. Jend. Sudirman No. 45",
      kota: "Palembang",
    },
  },
  {
    id: 2,
    username: "user",
    passwordHash: bcrypt.hashSync("user123", 10),
    role: "user",
    namaLengkap: "Pengguna AcaraStage",
    email: "user@acarastage.id",
    telepon: "",
    alamat: {
      jalan: "",
      kota: "",
    },
  },
];

let nextUserId = 3;

const findByUsername = (username) =>
  users.find((u) => u.username.toLowerCase() === String(username).toLowerCase());

const findById = (id) => users.find((u) => u.id === id);

const createUser = ({ username, password, role = "user" }) => {
  const user = {
    id: nextUserId++,
    username: username.trim(),
    passwordHash: bcrypt.hashSync(password, 10),
    role,
    namaLengkap: username.trim(),
    email: "",
    telepon: "",
    alamat: {
      jalan: "",
      kota: "",
    },
  };
  users.push(user);
  return user;
};

const updateProfile = (id, { namaLengkap, email, telepon, alamat }) => {
  const user = findById(id);
  if (!user) return null;

  user.namaLengkap = namaLengkap;
  user.email = email;
  user.telepon = telepon;
  user.alamat = {
    jalan: alamat?.jalan ?? "",
    kota: alamat?.kota ?? "",
  };
  return user;
};

const updatePassword = (id, newPassword) => {
  const user = findById(id);
  if (!user) return false;
  user.passwordHash = bcrypt.hashSync(newPassword, 10);
  return true;
};

const toPublicUser = (user) => ({
  id: user.id,
  username: user.username,
  role: user.role,
  namaLengkap: user.namaLengkap || "",
  email: user.email || "",
  telepon: user.telepon || "",
  alamat: {
    jalan: user.alamat?.jalan || "",
    kota: user.alamat?.kota || "",
  },
});

module.exports = {
  findByUsername,
  findById,
  createUser,
  updateProfile,
  updatePassword,
  toPublicUser,
};
