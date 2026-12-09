const userService = require("../services/userService");

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();

    res.json({
      users,
    });
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);

    res.status(500).json({
      message: "Erro ao buscar usuários",
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await userService.getUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado.",
      });
    }

    res.json({
      user,
    });
  } catch (error) {
    console.error("Erro ao buscar perfil:", error);

    res.status(500).json({
      message: "Erro ao buscar dados do perfil.",
    });
  }
};

const updatePersonalData = async (req, res) => {
  try {
    const { name, surname, cpf, phone, email } = req.body;

    if (!name || !surname || !cpf || !phone || !email) {
      return res.status(400).json({
        message: "Preencha todos os dados pessoais.",
      });
    }

    await userService.updatePersonalData(req.user.id, {
      name,
      surname,
      cpf,
      phone,
      email,
    });

    return res.json({
      message: "Dados pessoais atualizados com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao atualizar dados pessoais:", error);

    const validationErrors = [
      "CPF inválido",
      "CPF já cadastrado",
      "E-mail já cadastrado",
    ];

    if (validationErrors.includes(error.message)) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Erro ao atualizar dados pessoais.",
    });
  }
};

const updateAddress = async (req, res) => {
  try {
    const { cep, state, city, neighborhood, street, number, complement } =
      req.body;

    if (!cep || !state || !city || !neighborhood || !street || !number) {
      return res.status(400).json({
        message: "Preencha todos os campos obrigatórios do endereço.",
      });
    }

    await userService.updateAddress(req.user.id, {
      cep,
      state,
      city,
      neighborhood,
      street,
      number,
      complement,
    });

    return res.json({
      message: "Endereço atualizado com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao atualizar endereço:", error);

    return res.status(500).json({
      message: "Erro ao atualizar endereço.",
    });
  }
};

// Alterar senha do usuário
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Verificar se todos os campos foram preenchidos
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Preencha todos os campos de senha.",
      });
    }

    // Verificar se as novas senhas são iguais
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "A confirmação da nova senha não corresponde.",
      });
    }

    // Validar tamanho mínimo da senha
    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "A nova senha deve ter pelo menos 8 caracteres.",
      });
    }

    await userService.updatePassword(req.user.id, currentPassword, newPassword);

    return res.json({
      message: "Senha alterada com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao alterar senha:", error);

    const validationErrors = [
      "Senha atual incorreta",
      "A nova senha deve ser diferente da atual",
      "Usuário não encontrado",
    ];

    if (validationErrors.includes(error.message)) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Erro ao alterar senha.",
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updatePersonalData,
  updateAddress,
  updatePassword,
};
