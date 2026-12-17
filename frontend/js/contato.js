const contactForm = document.querySelector(".contact-form");

function mostrarToast(mensagem, tipo = "success") {
  const toast = document.createElement("div");

  toast.className = `toast ${tipo}`;
  toast.textContent = mensagem;

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  setTimeout(() => {
    toast.classList.remove("show");

    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3500);
}

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const assunto = document.getElementById("assunto").value;
    const mensagem = document.getElementById("mensagem").value.trim();

    const botao = contactForm.querySelector(".btn-submit");
    const textoOriginal = botao.innerHTML;

    try {
      botao.disabled = true;
      botao.innerHTML = "Enviando...";

      const resposta = await fetch("http://127.0.0.1:4000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome,
          email,
          assunto,
          mensagem,
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.message || "Erro ao enviar mensagem.");
      }

      mostrarToast("Mensagem enviada com sucesso!", "success");

      contactForm.reset();
    } catch (error) {
      console.error("Erro no formulário de contato:", error);

      mostrarToast(
        error.message || "Não foi possível enviar sua mensagem.",
        "error",
      );
    } finally {
      botao.disabled = false;
      botao.innerHTML = textoOriginal;
    }
  });
}
