const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { verifyToken, hanyaRole } = require("../middlewares/authMiddleware");

// Publik
router.get("/", eventController.getEvents);

// Riwayat tiket milik pengguna yang sedang login
router.get("/tiket/saya", verifyToken, eventController.getMyTickets);

// Detail publik
router.get("/:id", eventController.getEventById);

// Beli tiket: wajib login (user atau admin)
router.post("/:id/beli", verifyToken, hanyaRole("user", "admin"), eventController.buyTicket);

// Tambah, Ubah, Hapus Event: khusus admin
router.post("/", verifyToken, hanyaRole("admin"), eventController.createEvent);
router.put("/:id", verifyToken, hanyaRole("admin"), eventController.updateEvent);
router.delete("/:id", verifyToken, hanyaRole("admin"), eventController.deleteEvent);

module.exports = router;
