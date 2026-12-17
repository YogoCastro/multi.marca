const session = getCurrentSession();

if (!session) {
  window.location.href = "../login.html";
}

if (session && session.role !== "ADMIN") {
  window.location.href = "../index.html";
}

// =====================================================
// LISTAR PRODUTOS NO PAINEL
// =====================================================

async function loadAdminProducts() {
  const productsTable = document.getElementById("products-table");

  if (!productsTable) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/products`);

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar produtos:", data.message);

      productsTable.innerHTML = `
                <tr class="admin-table-empty">
                    <td colspan="5">
                        Não foi possível carregar os produtos.
                    </td>
                </tr>
            `;

      return;
    }

    if (data.products.length === 0) {
      productsTable.innerHTML = `
                <tr class="admin-table-empty">
                    <td colspan="5">
                        Nenhum produto encontrado.
                    </td>
                </tr>
            `;

      return;
    }

    productsTable.innerHTML = "";

    data.products.forEach((product) => {
      const row = document.createElement("tr");

      row.innerHTML = `
                <td>${product.id}</td>

                <td>
                    <strong>
                        ${product.name}
                    </strong>
                </td>

                <td>
                    R$ ${Number(product.price).toFixed(2).replace(".", ",")}
                </td>

                <td>
                    ${product.stock}
                </td>

                <td>
                    <div class="admin-product-actions">

                        <a
                            href="produto-form.html?id=${product.id}"
                            class="admin-panel-link"
                        >
                            Editar
                        </a>

                        <button
                            type="button"
                            class="admin-delete-button"
                            data-product-id="${product.id}"
                        >
                            Excluir
                        </button>

                    </div>
                </td>
            `;

      productsTable.appendChild(row);

      const deleteButton = row.querySelector(".admin-delete-button");

      deleteButton.addEventListener("click", () => {
        deleteAdminProduct(product.id);
      });
    });
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

// =====================================================
// INICIALIZAÇÃO
// =====================================================

document.addEventListener("DOMContentLoaded", () => {
  loadAdminProducts();
});

// ========================================
// CADASTRO E EDIÇÃO DE PRODUTOS
// ========================================

async function setupProductForm() {
  const form = document.getElementById("product-form");

  // Esta função só funciona na página do formulário.
  if (!form) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  const title = document.querySelector(".admin-header h1");
  const description = document.querySelector(".admin-header p");
  const submitButton = form.querySelector('button[type="submit"]');

  // Se existir ID na URL, carregar produto para edição.
  if (productId) {
    if (title) title.textContent = "Editar produto";

    if (description) {
      description.textContent = "Atualize as informações do produto.";
    }

    if (submitButton) {
      submitButton.textContent = "Salvar alterações";
    }

    try {
      const response = await fetch(`${API_URL}/products/${productId}`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao buscar produto.");
      }

      const product = data.product || data;

      document.getElementById("product-name").value = product.name || "";

      document.getElementById("product-price").value = product.price ?? "";

      document.getElementById("product-stock").value = product.stock ?? "";

      document.getElementById("product-volume").value = product.volume || "";

      document.getElementById("product-description").value =
        product.description || "";

      document
        .querySelectorAll('input[name="sections"]')
        .forEach((checkbox) => {
          checkbox.checked = (product.sections || []).includes(checkbox.value);
        });
    } catch (error) {
      console.error("Erro ao carregar produto:", error);
      alert(error.message);
    }
  }

  // Enviar cadastro ou atualização.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentSession = getCurrentSession();

    if (!currentSession || !currentSession.token) {
      alert("Sua sessão expirou. Faça login novamente.");
      window.location.href = "../login.html";
      return;
    }

    const imageInput = document.getElementById("product-image");

    if (imageInput.files.length > 5) {
      alert("Você pode selecionar no máximo 5 imagens.");
      return;
    }

    if (imageInput.files.length > 5) {
      alert("Você pode selecionar no máximo 5 imagens.");
      return;
    }

    const formData = new FormData();

    formData.append(
      "name",
      document.getElementById("product-name").value.trim(),
    );

    formData.append("price", document.getElementById("product-price").value);

    formData.append("stock", document.getElementById("product-stock").value);

    formData.append("volume", document.getElementById("product-volume").value);

    formData.append(
      "description",
      document.getElementById("product-description").value.trim(),
    );

    const selectedSections = document.querySelectorAll(
      'input[name="sections"]:checked',
    );

    for (const section of selectedSections) {
      formData.append("sections", section.value);
    }

    for (const file of imageInput.files) {
      formData.append("image", file);
    }

    const isEditing = Boolean(productId);

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/products/${productId}` : `${API_URL}/products`,
        {
          method: isEditing ? "PUT" : "POST",

          headers: {
            Authorization: `Bearer ${currentSession.token}`,
          },

          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Não foi possível salvar o produto.");
      }

      sessionStorage.setItem(
        "admin-toast",
        isEditing
          ? "Produto atualizado com sucesso!"
          : "Produto cadastrado com sucesso!",
      );

      window.location.href = "produtos.html";

      window.location.href = "produtos.html";
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      alert(error.message);
    }
  });
}

// Inicializar o formulário quando a página carregar.
// Inicializar funcionalidades do painel.
document.addEventListener("DOMContentLoaded", () => {
  setupProductForm();

  const savedToast = sessionStorage.getItem("admin-toast");

  if (savedToast) {
    sessionStorage.removeItem("admin-toast");

    showToast(savedToast);
  }
});

// ========================================
// EXCLUIR PRODUTO
// ========================================

async function deleteAdminProduct(productId) {
  const currentSession = getCurrentSession();

  if (!currentSession || !currentSession.token) {
    alert("Sua sessão expirou. Faça login novamente.");
    window.location.href = "../login.html";
    return;
  }

  const confirmed = confirm("Tem certeza que deseja excluir este produto?");

  if (!confirmed) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: "DELETE",

      headers: {
        Authorization: `Bearer ${currentSession.token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Não foi possível excluir o produto.");
    }

    showToast("Produto excluído com sucesso!");

    loadAdminProducts();
  } catch (error) {
    console.error("Erro ao excluir produto:", error);

    alert(error.message);
  }
}

// ========================================
// LISTAR USUÁRIOS NO PAINEL
// ========================================

async function loadAdminUsers() {
  const usersTable = document.getElementById("users-table");

  if (!usersTable) {
    return;
  }

  const currentSession = getCurrentSession();

  if (!currentSession || !currentSession.token) {
    window.location.href = "../login.html";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/users`, {
      headers: {
        Authorization: `Bearer ${currentSession.token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar usuários:", data.message);

      usersTable.innerHTML = `
                <tr class="admin-table-empty">
                    <td colspan="5">
                        Não foi possível carregar os usuários.
                    </td>
                </tr>
            `;

      return;
    }

    if (data.users.length === 0) {
      usersTable.innerHTML = `
                <tr class="admin-table-empty">
                    <td colspan="5">
                        Nenhum usuário encontrado.
                    </td>
                </tr>
            `;

      return;
    }

    usersTable.innerHTML = "";

    data.users.forEach((user) => {
      const row = document.createElement("tr");

      const createdAt = new Date(user.created_at).toLocaleDateString("pt-BR");

      row.innerHTML = `
                <td>${user.id}</td>

                <td>
                    <strong>
                        ${user.name}
                    </strong>
                </td>

                <td>
                    ${user.email}
                </td>

                <td>
                    ${user.role}
                </td>

                <td>
                    ${createdAt}
                </td>
            `;

      usersTable.appendChild(row);
    });
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadAdminUsers();
  loadAdminProductsCount();
  loadAdminUsersCount();
  loadAdminOrdersCount();
  loadAdminSalesTotal();
  loadRecentOrders();
  loadAdminStock();
});

// ========================================
// ATUALIZAR TOTAL DE PRODUTOS NO DASHBOARD
// ========================================

async function loadAdminProductsCount() {
  const productsCount = document.getElementById("admin-products-count");

  if (!productsCount) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/products`);

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar quantidade de produtos:", data.message);
      return;
    }

    productsCount.textContent = data.products.length;
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

// ========================================
// ATUALIZAR TOTAL DE USUÁRIOS NO DASHBOARD
// ========================================

async function loadAdminUsersCount() {
  const usersCount = document.getElementById("admin-users-count");

  if (!usersCount) {
    return;
  }

  try {
    const currentSession = getCurrentSession();

    if (!currentSession || !currentSession.token) {
      return;
    }

    const response = await fetch(`${API_URL}/users`, {
      headers: {
        Authorization: `Bearer ${currentSession.token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar quantidade de usuários:", data.message);
      return;
    }

    usersCount.textContent = data.users.length;
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

// ========================================
// ATUALIZAR TOTAL DE PEDIDOS NO DASHBOARD
// ========================================

async function loadAdminOrdersCount() {
  const ordersCount = document.getElementById("admin-orders-count");

  if (!ordersCount) {
    return;
  }

  try {
    const currentSession = getCurrentSession();

    if (!currentSession || !currentSession.token) {
      return;
    }

    const response = await fetch(`${API_URL}/orders/admin`, {
      headers: {
        Authorization: `Bearer ${currentSession.token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar quantidade de pedidos:", data.message);
      return;
    }

    const orders = data.orders || [];

    const uniqueOrders = new Set(orders.map((order) => order.id));

    ordersCount.textContent = uniqueOrders.size;
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

// ========================================
// ATUALIZAR TOTAL DE VENDAS NO DASHBOARD
// ========================================

async function loadAdminSalesTotal() {
  const salesTotal = document.getElementById("admin-sales-total");

  if (!salesTotal) {
    return;
  }

  try {
    const currentSession = getCurrentSession();

    if (!currentSession || !currentSession.token) {
      return;
    }

    const response = await fetch(`${API_URL}/orders/admin`, {
      headers: {
        Authorization: `Bearer ${currentSession.token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar total de vendas:", data.message);
      return;
    }

    const orders = data.orders || [];

    const uniqueOrders = new Map();

    orders.forEach((order) => {
      if (!uniqueOrders.has(order.id)) {
        uniqueOrders.set(order.id, Number(order.total));
      }
    });

    const totalSales = Array.from(uniqueOrders.values()).reduce(
      (total, value) => total + value,
      0,
    );

    salesTotal.textContent = `R$ ${totalSales.toFixed(2).replace(".", ",")}`;
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

// ========================================
// CARREGAR PEDIDOS RECENTES
// ========================================

async function loadRecentOrders() {
  const ordersTable = document.getElementById("recent-orders");

  if (!ordersTable) {
    return;
  }

  try {
    const currentSession = getCurrentSession();

    if (!currentSession || !currentSession.token) {
      return;
    }

    const response = await fetch(`${API_URL}/orders/admin`, {
      headers: {
        Authorization: `Bearer ${currentSession.token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar pedidos recentes:", data.message);
      return;
    }

    const orders = data.orders || [];

    if (orders.length === 0) {
      ordersTable.innerHTML = `
        <tr class="admin-table-empty">
          <td colspan="5">Nenhum pedido encontrado.</td>
        </tr>
      `;
      return;
    }

    // Agrupar produtos pertencentes ao mesmo pedido
    const uniqueOrders = new Map();

    orders.forEach((order) => {
      if (!uniqueOrders.has(order.id)) {
        uniqueOrders.set(order.id, order);
      }
    });

    // Exibir somente os cinco pedidos mais recentes
    const recentOrders = Array.from(uniqueOrders.values()).slice(0, 5);

    ordersTable.innerHTML = "";

    recentOrders.forEach((order) => {
      const row = document.createElement("tr");

      const date = new Date(order.created_at).toLocaleDateString("pt-BR");

      const total = Number(order.total).toFixed(2).replace(".", ",");

      row.innerHTML = `
        <td>
          <strong>#${order.id}</strong>
        </td>

        <td>${order.customer_name}</td>

        <td>${date}</td>

        <td>R$ ${total}</td>

        <td>${order.status}</td>
      `;

      ordersTable.appendChild(row);
    });
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

// ========================================
// PRODUTOS EM ESTOQUE
// ========================================

async function loadAdminStock() {
  const stockAvailable = document.getElementById("admin-stock-available");

  if (!stockAvailable) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/products`);

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro ao buscar estoque:", data.message);
      return;
    }

    const products = data.products || data;

    const available = products.filter(
      (product) => Number(product.stock) > 0,
    ).length;

    stockAvailable.textContent = available;
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

// ========================================
// TOAST - NOTIFICAÇÕES ADMIN
// ========================================

function showToast(message, description = "Operação realizada com sucesso!") {
  const container = document.getElementById("toast-container");

  if (!container) {
    console.warn("Container de notificações não encontrado.");
    return;
  }

  const toast = document.createElement("div");
  toast.className = "toast";

  toast.innerHTML = `
    <div class="toast-icon">
      <i class="fa-solid fa-check"></i>
    </div>

    <div>
      <div class="toast-message">${message}</div>
      <span class="toast-description">${description}</span>
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toast-exit 0.3s ease forwards";

    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3500);
}

/* ========================================
   GERENCIAMENTO DE PEDIDOS
======================================== */

document.addEventListener("DOMContentLoaded", () => {
  const ordersTable = document.getElementById("orders-table");

  // Executa somente na página de pedidos
  if (!ordersTable) return;

  const ordersSearch = document.getElementById("orders-search");

  const ordersStatusButton = document.getElementById("orders-status-button");
  const ordersStatusLabel = document.getElementById("orders-status-label");
  const ordersStatusOptions = document.getElementById("orders-status-options");

  let selectedStatus = "ALL";

  const totalElement = document.getElementById("orders-total");
  const pendingElement = document.getElementById("orders-pending");
  const shippedElement = document.getElementById("orders-shipped");
  const deliveredElement = document.getElementById("orders-delivered");

  const detailsSection = document.getElementById("order-details");
  const detailsSubtitle = document.getElementById("order-details-subtitle");
  const detailsContent = document.getElementById("order-details-content");
  const closeDetailsButton = document.getElementById("close-order-details");

  const currentSession = getCurrentSession();

  if (!currentSession || !currentSession.token) {
    window.location.href = "../login.html";
    return;
  }

  let allOrders = [];

  const statusLabels = {
    PENDING: "Pendente",
    PAID: "Pago",
    SHIPPED: "Enviado",
    DELIVERED: "Entregue",
    CANCELLED: "Cancelado",
  };

  const escapeHTML = (value) => {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      };

      return entities[character];
    });
  };

  const formatCurrency = (value) => {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const formatDate = (value) => {
    if (!value) return "Data indisponível";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Data indisponível";

    return date.toLocaleDateString("pt-BR");
  };

  const getStatusClass = (status) => {
    return String(status || "").toLowerCase();
  };

  const getStatusLabel = (status) => {
    return statusLabels[status] || status;
  };

  // Agrupa as linhas do banco em pedidos únicos
  const groupOrders = (rows) => {
    const grouped = new Map();

    rows.forEach((row) => {
      if (!grouped.has(row.id)) {
        grouped.set(row.id, {
          id: row.id,
          user_id: row.user_id,
          customer_name: row.customer_name,
          customer_email: row.customer_email,
          total: row.total,
          status: row.status,
          created_at: row.created_at,
          items: [],
        });
      }

      grouped.get(row.id).items.push({
        product_id: row.product_id,
        product_name: row.product_name,
        quantity: row.quantity,
        price: row.price,
      });
    });

    return Array.from(grouped.values());
  };

  // Atualiza os indicadores
  const updateIndicators = () => {
    totalElement.textContent = allOrders.length;

    pendingElement.textContent = allOrders.filter(
      (order) => order.status === "PENDING",
    ).length;

    shippedElement.textContent = allOrders.filter(
      (order) => order.status === "SHIPPED",
    ).length;

    deliveredElement.textContent = allOrders.filter(
      (order) => order.status === "DELIVERED",
    ).length;
  };

  // Renderiza a tabela
  const renderOrders = () => {
    const search = ordersSearch.value.trim().toLowerCase();

    const filteredOrders = allOrders.filter((order) => {
      const matchesSearch =
        String(order.id).includes(search) ||
        String(order.customer_name || "")
          .toLowerCase()
          .includes(search) ||
        String(order.customer_email || "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        selectedStatus === "ALL" || order.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });

    if (filteredOrders.length === 0) {
      ordersTable.innerHTML = `
        <tr>
          <td colspan="6" class="order-empty">
            Nenhum pedido encontrado.
          </td>
        </tr>
      `;
      return;
    }

    ordersTable.innerHTML = filteredOrders
      .map(
        (order) => `
      <tr>
        <td>#${escapeHTML(order.id)}</td>

        <td>
          <strong>${escapeHTML(order.customer_name)}</strong>
          <br>
          <small>${escapeHTML(order.customer_email)}</small>
        </td>

        <td>${formatDate(order.created_at)}</td>

        <td>${formatCurrency(order.total)}</td>

        <td>
          <span class="order-status ${getStatusClass(order.status)}">
            ${escapeHTML(getStatusLabel(order.status))}
          </span>
        </td>

        <td>
          <button
            type="button"
            class="order-action-button"
            data-order-id="${escapeHTML(order.id)}"
          >
            Ver detalhes
          </button>
        </td>
      </tr>
    `,
      )
      .join("");
  };

  // Busca os pedidos na API
  const loadOrdersPage = async () => {
    try {
      ordersTable.innerHTML = `
        <tr>
          <td colspan="6" class="order-empty">
            Carregando pedidos...
          </td>
        </tr>
      `;

      const response = await fetch(`${API_URL}/orders/admin`, {
        headers: {
          Authorization: `Bearer ${currentSession.token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao carregar pedidos.");
      }

      allOrders = groupOrders(data.orders || []);

      updateIndicators();
      renderOrders();
    } catch (error) {
      console.error("Erro ao carregar pedidos:", error);

      ordersTable.innerHTML = `
        <tr>
          <td colspan="6" class="order-empty">
            Não foi possível carregar os pedidos.
          </td>
        </tr>
      `;

      showToast("Erro ao carregar pedidos", error.message);
    }
  };

  // Busca os detalhes de um pedido
  const showOrderDetails = async (orderId) => {
    try {
      const response = await fetch(`${API_URL}/orders/admin/${orderId}`, {
        headers: {
          Authorization: `Bearer ${currentSession.token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao buscar pedido.");
      }

      const rows = data.order || [];

      if (rows.length === 0) {
        throw new Error("Nenhum detalhe encontrado para este pedido.");
      }

      const order = rows[0];

      detailsSubtitle.textContent = `Pedido #${order.id}`;

      detailsContent.innerHTML = `
        <div>
          <strong>Cliente:</strong>
          ${escapeHTML(order.customer_name)}
        </div>

        <div>
          <strong>E-mail:</strong>
          ${escapeHTML(order.customer_email)}
        </div>

        <div>
          <strong>Data:</strong>
          ${formatDate(order.created_at)}
        </div>

        <div>
          <strong>Status:</strong>
          <span class="order-status ${getStatusClass(order.status)}">
            ${escapeHTML(getStatusLabel(order.status))}
          </span>
        </div>

        <h3>Produtos do pedido</h3>

        ${rows
          .map(
            (item) => `
          <div class="order-detail-item">
            <div>
              <strong>${escapeHTML(item.product_name)}</strong>
              <p>Quantidade: ${escapeHTML(item.quantity)}</p>
            </div>

            <strong>
              ${formatCurrency(Number(item.price) * Number(item.quantity))}
            </strong>
          </div>
        `,
          )
          .join("")}

        <div>
          <strong>Total do pedido:</strong>
          ${formatCurrency(order.total)}
        </div>

        <label for="order-status-update">
          Alterar status do pedido
        </label>

        <select id="order-status-update" class="orders-status-filter">
          ${Object.entries(statusLabels)
            .map(
              ([value, label]) => `
            <option
              value="${value}"
              ${order.status === value ? "selected" : ""}
            >
              ${label}
            </option>
          `,
            )
            .join("")}
        </select>

        <button
          type="button"
          class="order-action-button"
          id="save-order-status"
          data-order-id="${escapeHTML(order.id)}"
        >
          Salvar status
        </button>
      `;

      detailsSection.hidden = false;
      detailsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } catch (error) {
      console.error("Erro ao buscar detalhes:", error);
      showToast("Erro ao abrir pedido", error.message);
    }
  };

  // Atualiza o status do pedido
  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentSession.token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao atualizar status.");
      }

      showToast("Status atualizado", "O pedido foi atualizado com sucesso.");

      await loadOrdersPage();
      await showOrderDetails(orderId);
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      showToast("Erro ao atualizar status", error.message);
    }
  };

  // Eventos da página

  // Eventos da página
  ordersSearch.addEventListener("input", renderOrders);

  // Abrir e fechar o dropdown
  ordersStatusButton.addEventListener("click", () => {
    const isOpen = !ordersStatusOptions.hidden;

    ordersStatusOptions.hidden = isOpen;
    ordersStatusButton.setAttribute("aria-expanded", String(!isOpen));
  });

  // Selecionar um status
  ordersStatusOptions.addEventListener("click", (event) => {
    const option = event.target.closest("[data-status]");

    if (!option) return;

    selectedStatus = option.dataset.status;
    ordersStatusLabel.textContent = option.textContent.trim();

    ordersStatusOptions.hidden = true;
    ordersStatusButton.setAttribute("aria-expanded", "false");

    renderOrders();
  });

  // Fechar ao clicar fora do filtro
  document.addEventListener("click", (event) => {
    if (!event.target.closest("#custom-status-filter")) {
      ordersStatusOptions.hidden = true;
      ordersStatusButton.setAttribute("aria-expanded", "false");
    }
  });

  ordersTable.addEventListener("click", (event) => {
    const button = event.target.closest("[data-order-id]");

    if (!button) return;

    showOrderDetails(button.dataset.orderId);
  });

  detailsContent.addEventListener("click", (event) => {
    if (event.target.id !== "save-order-status") return;

    const orderId = event.target.dataset.orderId;
    const status = document.getElementById("order-status-update").value;

    updateOrderStatus(orderId, status);
  });

  closeDetailsButton.addEventListener("click", () => {
    detailsSection.hidden = true;
  });

  // Inicialização
  loadOrdersPage();
});
