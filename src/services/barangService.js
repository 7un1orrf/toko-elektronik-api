const barangRepository = require('../repositories/barangRepository');
const { normalizePagination } = require('../utils/pagination');
const { validate } = require('../utils/validate');
const { deleteFile } = require('../utils/upload');
const config = require('../config');
const { NotFoundError, ForbiddenError } = require('../errors');

// Aturan tiap kolom. Samakan dengan schema.prisma.
const aturan = {
  nama: { tipe: 'teks', wajib: true, max: 100 },
  kategori: { tipe: 'teks', wajib: true, max: 50 },
  deskripsi: { tipe: 'teks', wajib: false },
  garansi_bulan: { tipe: 'bulat', wajib: true, min: 0 },
  harga: { tipe: 'angka', wajib: true, min: 0, max: 9999999999.99 },
  stok: { tipe: 'bulat', wajib: true, min: 0 },
  gambar_url: { tipe: 'teks', wajib: false, max: 500 },
};

function sanitizePayload(body) {
  const data = validate(body, aturan);
  if (typeof data.deskripsi === 'string') {
    const trimmed = data.deskripsi.trim();
    data.deskripsi = trimmed.length > 0 ? trimmed : null;
  } else if (data.deskripsi === undefined) {
    data.deskripsi = null;
  }

  if (typeof data.gambar_url === 'string') {
    const trimmed = data.gambar_url.trim();
    data.gambar_url = trimmed.length > 0 ? trimmed : null;
  } else if (data.gambar_url === undefined) {
    data.gambar_url = null;
  }
  return data;
}

function isLocalUploadPath(val) {
  return typeof val === 'string' && val.startsWith('barang/');
}

async function list(userId, q, rawPage, rawLimit) {
  const { page, limit } = normalizePagination(rawPage, rawLimit);
  const offset = (page - 1) * limit;

  const data = await barangRepository.findAllByUser(userId, q, limit, offset);
  const total = await barangRepository.countByUser(userId, q);
  return { data, total, page, limit };
}

// authorizeOwner: datanya harus ada (404) dan milik pengguna yang login (403).
async function authorizeOwner(userId, id) {
  const data = await barangRepository.findById(id);
  if (!data) throw new NotFoundError('data tidak ditemukan');
  if (data.user_id !== userId) throw new ForbiddenError('Anda bukan pemilik data ini');
  return data;
}

async function create(userId, body) {
  const data = sanitizePayload(body);
  // user_id diambil dari token, bukan dari isian klien
  return barangRepository.create({ ...data, user_id: userId });
}

async function update(userId, id, body) {
  const existing = await authorizeOwner(userId, id);
  const data = sanitizePayload(body);
  const updated = await barangRepository.update(id, data);

  if (
    isLocalUploadPath(existing.gambar_url) &&
    existing.gambar_url !== updated.gambar_url
  ) {
    deleteFile(config.uploadDir, existing.gambar_url);
  }
  return updated;
}

async function remove(userId, id) {
  const existing = await authorizeOwner(userId, id);
  await barangRepository.remove(id);
  if (isLocalUploadPath(existing.gambar_url)) {
    deleteFile(config.uploadDir, existing.gambar_url);
  }
}

module.exports = { list, detail: authorizeOwner, create, update, remove };