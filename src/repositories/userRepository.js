const prisma = require('../db');

const userSelect = {
  id: true,
  nama: true,
  email: true,
  no_hp: true,
  password: true,
};

async function create(user) {
  return prisma.user.create({
    data: {
      nama: user.nama,
      email: user.email,
      no_hp: user.no_hp ?? null,
      password: user.password,
    },
    select: userSelect,
  });
}

async function findByEmail(email) {
  return prisma.user.findUnique({ where: { email }, select: userSelect });
}

async function findById(id) {
  return prisma.user.findUnique({ where: { id }, select: userSelect });
}

async function updateProfile(id, nama, email, noHp) {
  const data = { nama, email };
  if (noHp !== undefined) {
    data.no_hp = noHp;
  }
  await prisma.user.update({ where: { id }, data });
}

async function updatePassword(id, hashedPassword) {
  await prisma.user.update({ where: { id }, data: { password: hashedPassword } });
}

module.exports = { create, findByEmail, findById, updateProfile, updatePassword };