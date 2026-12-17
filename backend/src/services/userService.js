const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");

const getAllUsers = async () => {
  const users = await userModel.getAllUsers();

  return users;
};

const getUserById = async (id) => {
  const user = await userModel.getUserById(id);

  return user;
};

const updatePersonalData = async (id, data) => {
  const cpfNormalizado = data.cpf.replace(/\D/g, "");

  // Validar CPF
  const isValidCPF = (cpf) => {
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
      return false;
    }

    let sum = 0;

    for (let i = 0; i < 9; i++) {
      sum += Number(cpf[i]) * (10 - i);
    }

    let firstDigit = (sum * 10) % 11;

    if (firstDigit === 10) {
      firstDigit = 0;
    }

    if (firstDigit !== Number(cpf[9])) {
      return false;
    }

    sum = 0;

    for (let i = 0; i < 10; i++) {
      sum += Number(cpf[i]) * (11 - i);
    }

    let secondDigit = (sum * 10) % 11;

    if (secondDigit === 10) {
      secondDigit = 0;
    }

    return secondDigit === Number(cpf[10]);
  };

  if (!isValidCPF(cpfNormalizado)) {
    throw new Error("CPF inválido");
  }

  // Verificar e-mail utilizado por outra conta
  const existingEmail = await userModel.getUserByEmail(data.email);

  if (existingEmail && existingEmail.id !== Number(id)) {
    throw new Error("E-mail já cadastrado");
  }

  // Verificar CPF utilizado por outra conta
  const existingCPF = await userModel.getUserByCPF(cpfNormalizado);

  if (existingCPF && existingCPF.id !== Number(id)) {
    throw new Error("CPF já cadastrado");
  }

  return await userModel.updatePersonalData(id, {
    ...data,
    cpf: cpfNormalizado,
  });
};

const updateAddress = async (id, data) => {
  return await userModel.updateAddress(id, {
    cep: data.cep.replace(/\D/g, ""),
    state: data.state.trim().toUpperCase(),
    city: data.city.trim(),
    neighborhood: data.neighborhood.trim(),
    street: data.street.trim(),
    number: data.number.trim(),
    complement: data.complement ? data.complement.trim() : null,
  });
};

// Alterar senha do usuário
const updatePassword = async (id, currentPassword, newPassword) => {
  // Buscar senha atual no banco
  const user = await userModel.getUserPassword(id);

  if (!user) {
    throw new Error("Usuário não encontrado");
  }

  // Conferir se a senha atual está correta
  const passwordMatch = await bcrypt.compare(currentPassword, user.password);

  if (!passwordMatch) {
    throw new Error("Senha atual incorreta");
  }

  // Impedir que o usuário reutilize a mesma senha
  if (passwordMatch && currentPassword === newPassword) {
    throw new Error("A nova senha deve ser diferente da atual");
  }

  // Criptografar a nova senha
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Salvar a nova senha no banco
  return await userModel.updatePassword(id, hashedPassword);
};

module.exports = {
  getAllUsers,
  getUserById,
  updatePersonalData,
  updateAddress,
  updatePassword,
};
