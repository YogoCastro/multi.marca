const pool = require("../config/database");

const getAllUsers = async () => {
  const [users] = await pool.query(
    `SELECT
      id,
      name,
      email,
      role,
      created_at
    FROM users
    ORDER BY created_at DESC`,
  );

  return users;
};

const getUserById = async (id) => {
  const [users] = await pool.query(
    `SELECT
      id,
      name,
      surname,
      cpf,
      phone,
      cep,
      state,
      city,
      neighborhood,
      street,
      number,
      complement,
      email,
      role,
      created_at
    FROM users
    WHERE id = ?`,
    [id],
  );

  return users[0] || null;
};

// Buscar senha atual do usuário
const getUserPassword = async (id) => {
  const [users] = await pool.query("SELECT password FROM users WHERE id = ?", [
    id,
  ]);

  return users[0] || null;
};

// Buscar usuário pelo e-mail
const getUserByEmail = async (email) => {
  const [users] = await pool.query("SELECT id FROM users WHERE email = ?", [
    email,
  ]);

  return users[0] || null;
};

// Buscar usuário pelo CPF
const getUserByCPF = async (cpf) => {
  const [users] = await pool.query("SELECT id FROM users WHERE cpf = ?", [cpf]);

  return users[0] || null;
};

// Atualizar dados pessoais do usuário
const updatePersonalData = async (id, data) => {
  const [result] = await pool.query(
    `UPDATE users
     SET
       name = ?,
       surname = ?,
       cpf = ?,
       phone = ?,
       email = ?
     WHERE id = ?`,
    [data.name, data.surname, data.cpf, data.phone, data.email, id],
  );

  return result;
};

// Atualizar endereço do usuário
const updateAddress = async (id, data) => {
  const [result] = await pool.query(
    `UPDATE users
     SET
       cep = ?,
       state = ?,
       city = ?,
       neighborhood = ?,
       street = ?,
       number = ?,
       complement = ?
     WHERE id = ?`,
    [
      data.cep,
      data.state,
      data.city,
      data.neighborhood,
      data.street,
      data.number,
      data.complement,
      id,
    ],
  );

  return result;
};

// Atualizar senha do usuário
const updatePassword = async (id, password) => {
  const [result] = await pool.query(
    "UPDATE users SET password = ? WHERE id = ?",
    [password, id],
  );

  return result;
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserByEmail,
  getUserByCPF,
  updatePersonalData,
  updateAddress,
  getUserPassword,
  updatePassword,
};
