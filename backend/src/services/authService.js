const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/database");
const isValidCPF = (cpf) => {
  const numbers = cpf.replace(/\D/g, "");

  if (numbers.length !== 11) {
    return false;
  }

  if (/^(\d)\1{10}$/.test(numbers)) {
    return false;
  }

  let sum = 0;

  for (let i = 0; i < 9; i++) {
    sum += Number(numbers[i]) * (10 - i);
  }

  let firstDigit = (sum * 10) % 11;

  if (firstDigit === 10) {
    firstDigit = 0;
  }

  if (firstDigit !== Number(numbers[9])) {
    return false;
  }

  sum = 0;

  for (let i = 0; i < 10; i++) {
    sum += Number(numbers[i]) * (11 - i);
  }

  let secondDigit = (sum * 10) % 11;

  if (secondDigit === 10) {
    secondDigit = 0;
  }

  return secondDigit === Number(numbers[10]);
};

const registerUser = async ({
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
  password,
}) => {
  // NOVO: normaliza o CPF
  const cpfNormalizado = cpf.replace(/\D/g, "");

  if (!isValidCPF(cpfNormalizado)) {
    throw new Error("CPF inválido");
  }
  // Verifica se o e-mail já existe
  const [existingEmails] = await pool.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
  );

  if (existingEmails.length > 0) {
    throw new Error("E-mail já foi cadastrado");
  }

  // Verifica se o CPF já existe
  const [existingCPFs] = await pool.query(
    "SELECT id FROM users WHERE cpf = ?",
    [cpfNormalizado],
  );

  if (existingCPFs.length > 0) {
    throw new Error("CPF já cadastrado");
  }

  // Criptografa a senha
  const hashedPassword = await bcrypt.hash(password, 10);

  // Cria o usuário
  const [result] = await pool.query(
    `INSERT INTO users (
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
      password
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      surname,
      cpfNormalizado,
      phone,
      cep,
      state,
      city,
      neighborhood,
      street,
      number,
      complement || null,
      email,
      hashedPassword,
    ],
  );

  return {
    id: result.insertId,
    name,
    surname,
    cpf: cpfNormalizado,
    phone,
    email,
  };
};

const loginUser = async ({ email, password }) => {
  const [users] = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = ?",
    [email],
  );

  if (users.length === 0) {
    throw new Error("E-mail ou senha inválida");
  }

  const user = users[0];

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    throw new Error("Email ou senha inválidos");
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
};
