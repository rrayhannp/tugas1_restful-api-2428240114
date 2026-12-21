const eventModel = require("../models/eventModel");

const normalisasiPayload = (body) => {
  const kota = body.alamat?.kota ?? body.kota ?? "";
  const jalan = body.alamat?.jalan ?? "";
  return {
    namaEvent: typeof body.namaEvent === "string" ? body.namaEvent.trim() : "",
    tanggal: typeof body.tanggal === "string" ? body.tanggal.trim() : "",
    kota: typeof kota === "string" ? kota.trim() : "",
    alamat: {
      jalan: typeof jalan === "string" ? jalan.trim() : "",
      kota: typeof kota === "string" ? kota.trim() : "",
    },
    kuota: Number(body.kuota),
    hargaTiket:
      body.hargaTiket === undefined || body.hargaTiket === ""
        ? 0
        : Number(body.hargaTiket),
  };
};

const validateEvent = (payload) => {
  const detail = [];
  if (!payload.namaEvent || payload.namaEvent.length < 3) {
    detail.push("Nama event wajib diisi (minimal 3 karakter)");
  }
  if (!payload.tanggal) {
    detail.push("Tanggal wajib diisi");
  }
  if (!payload.alamat.kota) {
    detail.push("Kota wajib diisi");
  }
  if (!Number.isFinite(payload.kuota) || payload.kuota <= 0) {
    detail.push("Kuota harus berupa angka lebih dari 0");
  }
  if (!Number.isFinite(payload.hargaTiket) || payload.hargaTiket < 0) {
    detail.push("Harga tiket tidak boleh negatif");
  }
  return detail;
};

// GET /events
const getEvents = (req, res) => {
  const { kota } = req.query;
  const events = kota
    ? eventModel.getEventsByKota(kota)
    : eventModel.getAllEvents();
  res.status(200).json(events);
};

// GET /events/:id
const getEventById = (req, res) => {
  const id = parseInt(req.params.id, 10);
  const event = eventModel.getEventById(id);

  if (!event) {
    return res.status(404).json({
      status: "error",
      message: `Data dengan id ${id} tidak ditemukan`,
      data: null,
    });
  }

  res.status(200).json(event);
};

// POST /events (khusus admin)
const createEvent = (req, res) => {
  const payload = normalisasiPayload(req.body || {});
  const detail = validateEvent(payload);

  if (detail.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Data event tidak valid",
      detail,
      data: null,
    });
  }

  const newEvent = eventModel.createEvent(payload);

  res.status(201).json({
    status: "success",
    message: "Data event berhasil ditambahkan",
    data: newEvent,
  });
};

// PUT /events/:id (khusus admin)
const updateEvent = (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existingEvent = eventModel.getEventById(id);

  if (!existingEvent) {
    return res.status(404).json({
      status: "error",
      message: `Data dengan id ${id} tidak ditemukan`,
      data: null,
    });
  }

  const payload = normalisasiPayload(req.body || {});
  const detail = validateEvent(payload);

  if (detail.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Data event tidak valid",
      detail,
      data: null,
    });
  }

  const updatedEvent = eventModel.updateEvent(id, payload);

  res.status(200).json({
    status: "success",
    message: `Data event dengan id ${id} berhasil diubah`,
    data: updatedEvent,
  });
};

// DELETE /events/:id (khusus admin)
const deleteEvent = (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existingEvent = eventModel.getEventById(id);

  if (!existingEvent) {
    return res.status(404).json({
      status: "error",
      message: `Data dengan id ${id} tidak ditemukan`,
      data: null,
    });
  }

  eventModel.deleteEvent(id);

  res.status(200).json({
    status: "success",
    message: `Data event dengan id ${id} berhasil dihapus`,
    data: null,
  });
};

// POST /events/:id/beli (user & admin)
const buyTicket = (req, res) => {
  const id = parseInt(req.params.id, 10);
  const event = eventModel.getEventById(id);

  if (!event) {
    return res.status(404).json({
      status: "error",
      message: `Event dengan id ${id} tidak ditemukan`,
      data: null,
    });
  }

  const { namaPemesan, jumlah, alamat } = req.body || {};
  const qty = Number(jumlah);
  const detail = [];

  if (!namaPemesan || String(namaPemesan).trim().length < 2) {
    detail.push("Nama pemesan wajib diisi (minimal 2 karakter)");
  }
  if (!Number.isInteger(qty) || qty <= 0) {
    detail.push("Jumlah tiket harus berupa bilangan bulat minimal 1");
  } else if (qty > event.kuota) {
    detail.push(`Kuota tersisa hanya ${event.kuota} tiket`);
  }

  if (detail.length > 0) {
    return res.status(400).json({
      status: "error",
      message: "Data pembelian tiket tidak valid",
      detail,
      data: null,
    });
  }

  const order = eventModel.createTicketOrder({
    event,
    userId: req.user.id,
    username: req.user.username,
    namaPemesan: String(namaPemesan).trim(),
    jumlah: qty,
    alamat: {
      jalan: alamat?.jalan ? String(alamat.jalan).trim() : "",
      kota: alamat?.kota ? String(alamat.kota).trim() : "",
    },
  });

  return res.status(201).json({
    status: "success",
    message: "Tiket berhasil dibeli",
    data: order,
  });
};

// GET /events/tiket/saya (wajib login)
const getMyTickets = (req, res) => {
  const data = eventModel.getTicketsByUser(req.user.id);
  return res.status(200).json(data);
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  buyTicket,
  getMyTickets,
};
