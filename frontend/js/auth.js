/* =========================================================
    AUTENTICAÇÃO - MULTICHEIROS
    ---------------------------------------------------------
    Nesta etapa a autenticação funciona apenas no frontend.

    O objetivo é testar:
    - Cadastro
    - Login
    - Validação
    - Mostrar/ocultar senha
    - Mensagens
    - Sessão temporária

    FUTURAMENTE:
    Esses dados serão substituídos pela API do backend.
========================================================= */

const USER_STORAGE_KEY = "multicheiros_user";
const SESSION_STORAGE_KEY = "multicheiros_session";

/* =========================================================
    ELEMENTOS
========================================================= */

const loginForm = document.getElementById("login-form");

const registerForm = document.getElementById("register-form");

/* =========================================================
    INICIALIZAÇÃO
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  setupPasswordToggles();

  setupLogin();

  setupRegister();

  setupCepLookup();

  const accountLink = document.getElementById("account-link");
  const session = getCurrentSession();

  if (accountLink) {
    accountLink.href = session ? "./minha-conta.html" : "./login.html";
  }

  const ordersLink = document.getElementById("orders-link");
  const userName = document.getElementById("user-name");
  const loginLink = document.getElementById("login-link");
  const registerLink = document.getElementById("register-link");
  const logoutButton = document.getElementById("logout-button");

  if (session) {
    if (loginLink) {
      loginLink.style.display = "none";
    }

    if (registerLink) {
      registerLink.style.display = "none";
    }

    if (ordersLink) {
      ordersLink.style.display = "inline-flex";
    }

    if (logoutButton) {
      logoutButton.style.display = "inline-flex";
      logoutButton.addEventListener("click", logout);
    }

    if (userName) {
      userName.textContent = `Olá, ${session.name}`;
      userName.style.display = "inline-flex";
    }
  }
});

/* =========================================================
    CONSULTA AUTOMÁTICA DE CEP - VIACEP
========================================================= */

function setupCepLookup() {
  const cepInput = document.getElementById("cep");

  if (!cepInput) {
    return;
  }

  cepInput.addEventListener("blur", async () => {
    const cep = cepInput.value.replace(/\D/g, "");

    if (!cep) {
      return;
    }

    if (cep.length !== 8) {
      showFieldError("cep-error", "Digite um CEP válido.");
      return;
    }

    showFieldError("cep-error", "");

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

      if (!response.ok) {
        throw new Error("Erro ao consultar o CEP.");
      }

      const data = await response.json();

      if (data.erro) {
        showFieldError("cep-error", "CEP não encontrado.");
        return;
      }

      document.getElementById("state").value = data.uf || "";
      document.getElementById("city").value = data.localidade || "";
      document.getElementById("neighborhood").value = data.bairro || "";
      document.getElementById("street").value = data.logradouro || "";
    } catch (error) {
      console.error("Erro ao consultar ViaCEP:", error);

      showFieldError(
        "cep-error",
        "Não foi possível consultar o CEP. Tente novamente.",
      );
    }
  });
}

/* =========================================================
    LOGIN
========================================================= */

function setupLogin() {
  if (!loginForm) {
    return;
  }

  loginForm.addEventListener("submit", handleLogin);
}

/* =========================================================
    PROCESSAR LOGIN
========================================================= */

async function handleLogin(event) {
  event.preventDefault();

  clearFormErrors(loginForm);

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const rememberInput = document.getElementById("remember");
  const formMessage = document.getElementById("form-message");

  if (!emailInput || !passwordInput) {
    return;
  }

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  let valid = true;

  /* -----------------------------------------------------
        VALIDAR E-MAIL
  ----------------------------------------------------- */

  if (!email) {
    showFieldError("email-error", "Digite seu e-mail.");
    valid = false;
  } else if (!isValidEmail(email)) {
    showFieldError("email-error", "Digite um e-mail válido.");
    valid = false;
  }

  /* -----------------------------------------------------
        VALIDAR SENHA
  ----------------------------------------------------- */

  if (!password) {
    showFieldError("password-error", "Digite sua senha.");
    valid = false;
  }

  if (!valid) {
    return;
  }

  /* -----------------------------------------------------
        LOGIN PELA API
  ----------------------------------------------------- */

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      showFormMessage(
        formMessage,
        data.message || "E-mail ou senha incorretos.",
        "error",
      );

      return;
    }

    const user = data.user;
    const token = data.token;

    /* -----------------------------------------------------
          CRIAR SESSÃO
    ----------------------------------------------------- */

    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: token,
      loggedAt: new Date().toISOString(),
    };

    if (rememberInput && rememberInput.checked) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }

    /* -----------------------------------------------------
          SUCESSO
    ----------------------------------------------------- */

    showFormMessage(formMessage, "Login realizado com sucesso!", "success");

    const submitButton = loginForm.querySelector('button[type="submit"]');

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Entrando...";
    }

    setTimeout(() => {
      if (user.role === "ADMIN") {
        window.location.href = "admin/index.html";
      } else {
        window.location.href = "index.html";
      }
    }, 700);
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);

    showFormMessage(
      formMessage,
      "Não foi possível conectar ao servidor.",
      "error",
    );
  }
}

/* =========================================================
    CADASTRO
========================================================= */

function setupRegister() {
  if (!registerForm) {
    return;
  }

  registerForm.addEventListener("submit", handleRegister);
}

/* =========================================================
    PROCESSAR CADASTRO
========================================================= */

async function handleRegister(event) {
  event.preventDefault();

  clearFormErrors(registerForm);

  const nameInput = document.getElementById("name");

  const surnameInput = document.getElementById("surname");
  const cpfInput = document.getElementById("cpf");
  const phoneInput = document.getElementById("phone");

  const cepInput = document.getElementById("cep");
  const stateInput = document.getElementById("state");
  const cityInput = document.getElementById("city");
  const neighborhoodInput = document.getElementById("neighborhood");
  const streetInput = document.getElementById("street");
  const numberInput = document.getElementById("number");
  const complementInput = document.getElementById("complement");
  const emailInput = document.getElementById("email");

  const passwordInput = document.getElementById("password");

  const passwordConfirmInput = document.getElementById("password-confirm");

  const formMessage = document.getElementById("form-message");

  if (
    !nameInput ||
    !surnameInput ||
    !cpfInput ||
    !phoneInput ||
    !cepInput ||
    !stateInput ||
    !cityInput ||
    !neighborhoodInput ||
    !streetInput ||
    !numberInput ||
    !emailInput ||
    !passwordInput ||
    !passwordConfirmInput
  ) {
    return;
  }

  const name = nameInput.value.trim();

  const surname = surnameInput.value.trim();
  const cpf = cpfInput.value.trim();
  const phone = phoneInput.value.trim();

  const cep = cepInput.value.trim();
  const state = stateInput.value.trim();
  const city = cityInput.value.trim();
  const neighborhood = neighborhoodInput.value.trim();
  const street = streetInput.value.trim();
  const number = numberInput.value.trim();
  const complement = complementInput.value.trim();

  const email = emailInput.value.trim().toLowerCase();

  const password = passwordInput.value;

  const passwordConfirm = passwordConfirmInput.value;

  let valid = true;

  /* -----------------------------------------------------
        VALIDAR NOME
    ----------------------------------------------------- */

  if (!name) {
    showFieldError("name-error", "Digite seu nome.");

    valid = false;
  } else if (name.length < 2) {
    showFieldError("name-error", "O nome precisa ter pelo menos 2 caracteres.");

    valid = false;
  }

  /* -----------------------------------------------------
        VALIDAR SOBRENOME
    ----------------------------------------------------- */

  if (!surname) {
    showFieldError("surname-error", "Digite seu sobrenome.");

    valid = false;
  } else if (surname.length < 2) {
    showFieldError(
      "surname-error",
      "O sobrenome precisa ter pelo menos 2 caracteres.",
    );

    valid = false;
  }

  /* -----------------------------------------------------
        VALIDAR CPF
    ----------------------------------------------------- */

  const cpfNumbers = cpf.replace(/\D/g, "");

  if (!cpf) {
    showFieldError("cpf-error", "Digite seu CPF.");

    valid = false;
  } else if (!isValidCPF(cpf)) {
    showFieldError("cpf-error", "Digite um CPF válido.");

    valid = false;
  }

  /* -----------------------------------------------------
        VALIDAR TELEFONE
    ----------------------------------------------------- */

  const phoneNumbers = phone.replace(/\D/g, "");

  if (!phone) {
    showFieldError("phone-error", "Digite seu telefone.");

    valid = false;
  } else if (phoneNumbers.length < 10 || phoneNumbers.length > 11) {
    showFieldError("phone-error", "Digite um telefone válido.");

    valid = false;
  }

  /* -----------------------------------------------------
        VALIDAR ENDEREÇO
    ----------------------------------------------------- */

  if (!cep || cep.replace(/\D/g, "").length !== 8) {
    showFieldError("cep-error", "Digite um CEP válido.");

    valid = false;
  }

  if (!state) {
    showFieldError("state-error", "Informe o estado.");

    valid = false;
  }

  if (!city) {
    showFieldError("city-error", "Informe a cidade.");

    valid = false;
  }

  if (!neighborhood) {
    showFieldError("neighborhood-error", "Informe o bairro.");

    valid = false;
  }

  if (!street) {
    showFieldError("street-error", "Informe a rua.");

    valid = false;
  }

  if (!number) {
    showFieldError("number-error", "Informe o número do endereço.");

    valid = false;
  }

  /* -----------------------------------------------------
        VALIDAR E-MAIL
    ----------------------------------------------------- */

  if (!email) {
    showFieldError("email-error", "Digite seu e-mail.");

    valid = false;
  } else if (!isValidEmail(email)) {
    showFieldError("email-error", "Digite um e-mail válido.");

    valid = false;
  }

  /* -----------------------------------------------------
        VALIDAR SENHA
    ----------------------------------------------------- */

  if (!password) {
    showFieldError("password-error", "Digite uma senha.");

    valid = false;
  } else if (password.length < 6) {
    showFieldError(
      "password-error",
      "A senha precisa ter pelo menos 6 caracteres.",
    );

    valid = false;
  }

  /* -----------------------------------------------------
        CONFIRMAR SENHA
    ----------------------------------------------------- */

  if (!passwordConfirm) {
    showFieldError("password-confirm-error", "Confirme sua senha.");

    valid = false;
  } else if (password !== passwordConfirm) {
    showFieldError("password-confirm-error", "As senhas não coincidem.");

    valid = false;
  }

  if (!valid) {
    return;
  }

  /* -----------------------------------------------------
        VERIFICAR CONTA EXISTENTE
    ----------------------------------------------------- */

  /* -----------------------------------------------------
        CRIAR USUÁRIO TEMPORÁRIO
    ----------------------------------------------------- */

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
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
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      showFormMessage(
        formMessage,
        data.message || "Erro ao criar conta.",
        "error",
      );

      return;
    }
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);

    showFormMessage(
      formMessage,
      "Não foi possível conectar ao servidor.",
      "error",
    );

    return;
  }

  /* -----------------------------------------------------
    MENSAGEM DE SUCESSO
    ----------------------------------------------------- */

  showFormMessage(
    formMessage,
    "Conta criada com sucesso! Redirecionando para o login...",
    "success",
  );

  const submitButton = registerForm.querySelector('button[type="submit"]');

  if (submitButton) {
    submitButton.disabled = true;

    submitButton.textContent = "Conta criada...";
  }

  /* -----------------------------------------------------
    REDIRECIONAR
    ----------------------------------------------------- */

  setTimeout(() => {
    window.location.href = "login.html";
  }, 1000);
}

function isValidCPF(cpf) {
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
}

/* =========================================================
    MOSTRAR / OCULTAR SENHA
========================================================= */

function setupPasswordToggles() {
  /*
        Login
    */

  setupPasswordToggle("password-toggle", "password");

  /*
        Cadastro - senha
    */

  setupPasswordToggle("password-toggle", "password");

  /*
        Cadastro - confirmação
    */

  setupPasswordToggle("password-confirm-toggle", "password-confirm");
}

/**
 * Configura um botão de mostrar/ocultar senha.
 */
function setupPasswordToggle(buttonId, inputId) {
  const button = document.getElementById(buttonId);

  const input = document.getElementById(inputId);

  if (!button || !input) {
    return;
  }

  /*
        Evita adicionar o mesmo evento duas vezes.
        Isso é útil porque login e cadastro
        possuem elementos com os mesmos IDs.
    */

  if (button.dataset.toggleInitialized === "true") {
    return;
  }

  button.dataset.toggleInitialized = "true";

  button.addEventListener("click", () => {
    const isPassword = input.type === "password";

    input.type = isPassword ? "text" : "password";

    button.textContent = isPassword ? "Ocultar" : "Mostrar";

    button.setAttribute(
      "aria-label",
      isPassword ? "Ocultar senha" : "Mostrar senha",
    );
  });
}

/* =========================================================
    VALIDAÇÃO DE E-MAIL
========================================================= */

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* =========================================================
    ERRO DE CAMPO
========================================================= */

function showFieldError(elementId, message) {
  const element = document.getElementById(elementId);

  if (!element) {
    return;
  }

  element.textContent = message;
}

/* =========================================================
    LIMPAR ERROS
========================================================= */

function clearFormErrors(form) {
  if (!form) {
    return;
  }

  const errors = form.querySelectorAll(".form-error, .field-error");

  errors.forEach((error) => {
    error.textContent = "";
  });

  const message = form.querySelector(".form-message");

  if (message) {
    message.textContent = "";

    message.className = "form-message";

    message.hidden = true;
  }
}

/* =========================================================
    MENSAGEM DO FORMULÁRIO
========================================================= */

function showFormMessage(element, message, type) {
  if (!element) {
    return;
  }

  element.textContent = message;

  element.className = `form-message ${type}`;

  element.hidden = false;
}

/* =========================================================
    USUÁRIO ARMAZENADO
========================================================= */

function getStoredUser() {
  try {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);

    if (!storedUser) {
      return null;
    }

    return JSON.parse(storedUser);
  } catch (error) {
    console.error("Erro ao carregar usuário:", error);

    return null;
  }
}

/* =========================================================
    SESSÃO ATUAL
========================================================= */

function getCurrentSession() {
  try {
    /*
            Primeiro verifica localStorage.
            Depois verifica sessionStorage.
        */

    const localSession = localStorage.getItem(SESSION_STORAGE_KEY);

    if (localSession) {
      return JSON.parse(localSession);
    }

    const temporarySession = sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (temporarySession) {
      return JSON.parse(temporarySession);
    }

    return null;
  } catch (error) {
    console.error("Erro ao carregar sessão:", error);

    return null;
  }
}

/* =========================================================
    LOGOUT
========================================================= */

function logout() {
  localStorage.removeItem(SESSION_STORAGE_KEY);

  sessionStorage.removeItem(SESSION_STORAGE_KEY);

  window.location.href = "index.html";
}

/* =========================================================
    VERIFICAR LOGIN
========================================================= */

function isLoggedIn() {
  return getCurrentSession() !== null;
}

/* =========================================================
    GERAR ID DO USUÁRIO
========================================================= */

function generateUserId() {
  return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
}

/* =========================================================
    EXPORTAÇÕES GLOBAIS
========================================================= */

window.getStoredUser = getStoredUser;

window.getCurrentSession = getCurrentSession;

window.isLoggedIn = isLoggedIn;

window.logout = logout;

/* =========================================================
    DEBUG
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const ordersLink = document.getElementById("orders-link");

  if (!ordersLink) {
    return;
  }

  if (getCurrentSession()) {
    ordersLink.style.display = "inline-flex";
  }
});

console.log("Auth Multicheiros carregado.");
