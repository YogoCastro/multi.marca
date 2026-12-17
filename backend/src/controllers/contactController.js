const { enviarEmail } = require("../services/emailService");

async function enviarContato(req, res) {
  try {
    const { nome, email, assunto, mensagem } = req.body;

    // Validar campos obrigatórios
    if (!nome || !email || !assunto || !mensagem) {
      return res.status(400).json({
        message: "Preencha todos os campos do formulário.",
      });
    }

    // Validar formato básico do e-mail
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValido.test(email)) {
      return res.status(400).json({
        message: "Informe um endereço de e-mail válido.",
      });
    }

    // Enviar mensagem
    await enviarEmail({
      nome,
      email,
      assunto,
      mensagem,
    });

    return res.status(200).json({
      message: "Mensagem enviada com sucesso!",
    });
  } catch (error) {
    console.error("Erro ao enviar mensagem de contato:", error);

    return res.status(500).json({
      message: "Não foi possível enviar sua mensagem. Tente novamente.",
    });
  }
}

module.exports = { enviarContato };
