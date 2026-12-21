let events = [
  {
    id: 1,
    namaEvent: "Seminar Nasional Teknologi Web",
    tanggal: "2026-11-14",
    kota: "Yogyakarta",
    alamat: {
      jalan: "Jl. Kaliurang KM 14, Auditorium Utama",
      kota: "Yogyakarta",
    },
    kuota: 300,
    hargaTiket: 50000,
  },
  {
    id: 2,
    namaEvent: "Workshop Pemrograman Web",
    tanggal: "2026-12-05",
    kota: "Palembang",
    alamat: {
      jalan: "Jl. Jend. Sudirman No. 45, Gedung MDP",
      kota: "Palembang",
    },
    kuota: 100,
    hargaTiket: 75000,
  },
  {
    id: 3,
    namaEvent: "Tech Meetup Indonesia",
    tanggal: "2026-12-20",
    kota: "Jakarta",
    alamat: {
      jalan: "Jl. HR Rasuna Said Kav. C-22, Kuningan",
      kota: "Jakarta",
    },
    kuota: 200,
    hargaTiket: 100000,
  },
];

let nextId = 4;
let tickets = [];
let nextTicketId = 1;

const getAllEvents = () => events;

const getEventById = (id) => events.find((event) => event.id === id);

const getEventsByKota = (kota) => {
  const cari = kota.toLowerCase();
  return events.filter((event) => {
    const kotaEvent = event.alamat?.kota || event.kota || "";
    return kotaEvent.toLowerCase().includes(cari);
  });
};

const createEvent = (eventData) => {
  const newEvent = {
    id: nextId++,
    ...eventData,
  };
  events.push(newEvent);
  return newEvent;
};

const updateEvent = (id, eventData) => {
  const index = events.findIndex((event) => event.id === id);
  if (index === -1) return null;

  const updatedEvent = {
    id,
    ...eventData,
  };
  events[index] = updatedEvent;
  return updatedEvent;
};

const deleteEvent = (id) => {
  const index = events.findIndex((event) => event.id === id);
  if (index === -1) return false;
  events.splice(index, 1);
  return true;
};

const createTicketOrder = ({ event, userId, username, namaPemesan, jumlah, alamat }) => {
  event.kuota -= jumlah;
  const order = {
    id: nextTicketId++,
    kodeTiket: `TKT-${String(event.id).padStart(2, "0")}${String(nextTicketId).padStart(4, "0")}`,
    eventId: event.id,
    namaEvent: event.namaEvent,
    tanggalEvent: event.tanggal,
    kotaEvent: event.alamat?.kota || event.kota,
    userId,
    username,
    namaPemesan,
    jumlah,
    totalHarga: jumlah * (event.hargaTiket || 0),
    alamat,
    dibeliPada: new Date().toISOString(),
  };
  tickets.push(order);
  return order;
};

const getTicketsByUser = (userId) =>
  tickets.filter((t) => t.userId === userId).reverse();

module.exports = {
  getAllEvents,
  getEventById,
  getEventsByKota,
  createEvent,
  updateEvent,
  deleteEvent,
  createTicketOrder,
  getTicketsByUser,
};
