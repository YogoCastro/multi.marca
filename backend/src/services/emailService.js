const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function enviarEmail({ nome, email, assunto, mensagem }) {
  const mailOptions = {
    from: `"Multicheiros" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_TO,
    replyTo: email,
    subject: `Contato pelo site: ${assunto}`,
    text: `
Nome: ${nome}
E-mail: ${email}
Assunto: ${assunto}

Mensagem:
${mensagem}
    `,
  };

  return await transporter.sendMail(mailOptions);
}

module.exports = { enviarEmail };
