document.addEventListener("DOMContentLoaded", async () => {
  const session = getCurrentSession();

  // Verifica se o usuário está autenticado
  if (!session) {
    window.location.href = "./login.html";
    return;
  }

  // Elementos do formulário
  const editPersonalButton = document.getElementById("edit-personal-data");
  const personalDataView = document.getElementById("personal-data-view");
  const personalDataForm = document.getElementById("personal-data-form");
  const cancelPersonalEdit = document.getElementById("cancel-personal-edit");

  const editName = document.getElementById("edit-name");
  const editSurname = document.getElementById("edit-surname");
  const editCpf = document.getElementById("edit-cpf");
  const editPhone = document.getElementById("edit-phone");
  const editEmail = document.getElementById("edit-email");

  // Elementos do formulário de endereço
  const editAddressButton = document.getElementById("edit-address");
  const addressView = document.getElementById("address-view");
  const addressForm = document.getElementById("address-form");
  const cancelAddressEdit = document.getElementById("cancel-address-edit");

  const editCep = document.getElementById("edit-cep");
  const editState = document.getElementById("edit-state");
  const editCity = document.getElementById("edit-city");
  const editNeighborhood = document.getElementById("edit-neighborhood");
  const editStreet = document.getElementById("edit-street");
  const editNumber = document.getElementById("edit-number");
  const editComplement = document.getElementById("edit-complement");

  // Elementos do formulário de alteração de senha
  const changePasswordButton = document.getElementById(
    "change-password-button",
  );
  const changePasswordForm = document.getElementById("change-password-form");
  const cancelPasswordEdit = document.getElementById("cancel-password-edit");

  const currentPassword = document.getElementById("current-password");
  const newPassword = document.getElementById("new-password");
  const confirmPassword = document.getElementById("confirm-password");

  let currentUser = null;

  // Busca os dados do usuário na API
  async function loadUserProfile() {
    try {
      const response = await fetch(`${API_URL}/users/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Não foi possível carregar o perfil.");
      }

      const data = await response.json();
      const user = data.user;

      currentUser = user;

      // Atualiza o nome no menu lateral
      document.getElementById("user-name").textContent =
        `${user.name} ${user.surname || ""}`.trim();

      // Dados pessoais
      document.getElementById("profile-name").textContent =
        user.name || "Não informado";

      document.getElementById("profile-surname").textContent =
        user.surname || "Não informado";

      document.getElementById("profile-cpf").textContent =
        user.cpf || "Não informado";

      document.getElementById("profile-phone").textContent =
        user.phone || "Não informado";

      document.getElementById("profile-email").textContent =
        user.email || "Não informado";

      // Endereço
      document.getElementById("profile-cep").textContent =
        user.cep || "Não informado";

      document.getElementById("profile-state").textContent =
        user.state || "Não informado";

      document.getElementById("profile-city").textContent =
        user.city || "Não informado";

      document.getElementById("profile-neighborhood").textContent =
        user.neighborhood || "Não informado";

      document.getElementById("profile-street").textContent =
        user.street || "Não informado";

      document.getElementById("profile-number").textContent =
        user.number || "Não informado";

      document.getElementById("profile-complement").textContent =
        user.complement || "Não informado";
    } catch (error) {
      console.error("Erro ao carregar perfil:", error);
    }
  }

  // Abre o formulário preenchido com os dados atuais
  editPersonalButton.addEventListener("click", () => {
    if (!currentUser) {
      return;
    }

    editName.value = currentUser.name || "";
    editSurname.value = currentUser.surname || "";
    editCpf.value = currentUser.cpf || "";
    editPhone.value = currentUser.phone || "";
    editEmail.value = currentUser.email || "";

    personalDataView.hidden = true;
    personalDataForm.hidden = false;
    editPersonalButton.hidden = true;
  });

  // Cancela a edição
  cancelPersonalEdit.addEventListener("click", () => {
    personalDataForm.hidden = true;
    personalDataView.hidden = false;
    editPersonalButton.hidden = false;
  });

  // Salva os dados pessoais
  personalDataForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API_URL}/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          name: editName.value.trim(),
          surname: editSurname.value.trim(),
          cpf: editCpf.value.trim(),
          phone: editPhone.value.trim(),
          email: editEmail.value.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Erro ao atualizar dados pessoais.");
        return;
      }

      alert(data.message);

      // Atualiza os dados exibidos na página
      await loadUserProfile();

      personalDataForm.hidden = true;
      personalDataView.hidden = false;
      editPersonalButton.hidden = false;
    } catch (error) {
      console.error("Erro ao salvar dados pessoais:", error);
      alert("Não foi possível salvar suas alterações.");
    }
  });

  // Abre o formulário de endereço preenchido
  editAddressButton.addEventListener("click", () => {
    if (!currentUser) {
      return;
    }

    editCep.value = currentUser.cep || "";
    editState.value = currentUser.state || "";
    editCity.value = currentUser.city || "";
    editNeighborhood.value = currentUser.neighborhood || "";
    editStreet.value = currentUser.street || "";
    editNumber.value = currentUser.number || "";
    editComplement.value = currentUser.complement || "";

    addressView.hidden = true;
    addressForm.hidden = false;
    editAddressButton.hidden = true;
  });

  // Cancela a edição do endereço
  cancelAddressEdit.addEventListener("click", () => {
    addressForm.hidden = true;
    addressView.hidden = false;
    editAddressButton.hidden = false;
  });

  // Salva o endereço
  addressForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API_URL}/users/me/address`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          cep: editCep.value.trim(),
          state: editState.value.trim(),
          city: editCity.value.trim(),
          neighborhood: editNeighborhood.value.trim(),
          street: editStreet.value.trim(),
          number: editNumber.value.trim(),
          complement: editComplement.value.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Erro ao atualizar endereço.");
        return;
      }

      alert(data.message);

      // Atualiza os dados exibidos na página
      await loadUserProfile();

      addressForm.hidden = true;
      addressView.hidden = false;
      editAddressButton.hidden = false;
    } catch (error) {
      console.error("Erro ao salvar endereço:", error);
      alert("Não foi possível salvar o endereço.");
    }
  });

  // Abre o formulário de alteração de senha
  changePasswordButton.addEventListener("click", () => {
    changePasswordForm.hidden = false;
    changePasswordButton.hidden = true;
  });

  // Cancela a alteração de senha
  cancelPasswordEdit.addEventListener("click", () => {
    changePasswordForm.reset();
    changePasswordForm.hidden = true;
    changePasswordButton.hidden = false;
  });

  // Salva a nova senha
  changePasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API_URL}/users/me/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          currentPassword: currentPassword.value,
          newPassword: newPassword.value,
          confirmPassword: confirmPassword.value,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Erro ao alterar senha.");
        return;
      }

      alert(data.message);

      changePasswordForm.reset();
      changePasswordForm.hidden = true;
      changePasswordButton.hidden = false;
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      alert("Não foi possível alterar sua senha.");
    }
  });

  await loadUserProfile();
});
