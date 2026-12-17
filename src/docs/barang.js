const crudDocs = require('./crud');

module.exports = crudDocs({
  tag: 'Toko Elektronik',
  path: 'barang',
  properties: {
    nama: { type: 'string', maxLength: 100, example: 'Kipas Angin 16 inci' },
    kategori: { type: 'string', maxLength: 50, example: 'Rumah tangga' },
    garansi_bulan: { type: 'integer', example: 12 },
    harga: { type: 'number', example: 245000 },
    stok: { type: 'integer', example: 15 },
  },
  required: ['nama', 'kategori', 'garansi_bulan', 'harga', 'stok'],
});