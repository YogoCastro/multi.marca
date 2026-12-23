const products = [];

/* =========================================================
    ELEMENTOS
========================================================= */

const productsContainer = document.getElementById("products-container");

const productSearch = document.getElementById("product-search");

const emptyProducts = document.getElementById("empty-products");

async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/products`);

    const data = await response.json();

    console.log("Resposta da API:", data);

    if (!response.ok) {
      console.error("Erro ao buscar produtos:", data.message);

      return;
    }

    setProducts(data.products);
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
  }
}

/* =========================================================
    ESTADO
========================================================= */

let displayedProducts = [...products];

let activePriceFilters = [];

let activeSearchTerm = "";

/* =========================================================
    INICIALIZAÇÃO
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  setupProductSearch();
  setupPriceFilters();
  setupClearFilters();
  setupProductSorting();
});
/* =========================================================
    RENDERIZAR PRODUTOS
========================================================= */

/* =========================================================
    LIMPAR FILTROS
========================================================= */

function setupClearFilters() {
  const clearButton = document.querySelector(".clear-filters-btn");

  if (!clearButton) {
    return;
  }

  clearButton.addEventListener("click", () => {
    // Desmarcar filtros de preço
    document.querySelectorAll('input[name="preco"]').forEach((checkbox) => {
      checkbox.checked = false;
    });

    // Limpar pesquisa
    if (productSearch) {
      productSearch.value = "";
    }

    // Restaurar estado dos filtros
    activePriceFilters = [];
    activeSearchTerm = "";

    // Atualizar produtos
    applyProductFilters();
  });
}

function renderProducts(productsToRender) {
  if (productsContainer) {
    productsContainer.innerHTML = "";

    const category = new URLSearchParams(window.location.search).get(
      "categoria",
    );

    if (category) {
      const categoryProducts = productsToRender.filter((product) =>
        (product.sections || []).includes(category),
      );

      categoryProducts.forEach((product) => {
        const card = createProductCard(product);
        productsContainer.appendChild(card);
      });

      console.log("Categoria selecionada:", category);
      console.log("Produtos encontrados:", categoryProducts.length);

      displayedProducts = [...categoryProducts];

      return;
    }

    if (!newProductsContainer) {
      productsToRender.forEach((product) => {
        const card = createProductCard(product);
        productsContainer.appendChild(card);
      });

      displayedProducts = [...productsToRender];

      return;
    }

    const desiredProducts = productsToRender.filter((product) => {
      const createdAt = new Date(product.created_at);
      const now = new Date();

      const daysSinceCreation = (now - createdAt) / (1000 * 60 * 60 * 24);

      return (
        (product.sections || []).includes("mais-desejados") &&
        daysSinceCreation > 7
      );
    });

    desiredProducts.forEach((product) => {
      const card = createProductCard(product);
      productsContainer.appendChild(card);
    });

    console.log(
      "Quantidade de produtos em Mais desejados:",
      productsContainer.children.length,
    );
  }

  if (newProductsContainer) {
    newProductsContainer.innerHTML = "";

    const newProducts = productsToRender.filter((product) => {
      const createdAt = new Date(product.created_at);
      const now = new Date();

      const daysSinceCreation = (now - createdAt) / (1000 * 60 * 60 * 24);

      return daysSinceCreation <= 7;
    });

    newProducts.forEach((product) => {
      const card = createProductCard(product);
      newProductsContainer.appendChild(card);
    });

    console.log(
      "Quantidade de produtos em Novidades:",
      newProductsContainer.children.length,
    );
  }

  if (!productsToRender || productsToRender.length === 0) {
    showEmptyProducts();
    return;
  }

  hideEmptyProducts();

  displayedProducts = [...productsToRender];
}

const newProductsContainer = document.getElementById("new-products-container");

/* =========================================================
    CRIAR CARD
========================================================= */

function createProductCard(product) {
  const article = document.createElement("article");

  article.className = "product-card";

  article.dataset.productId = product.id;

  const formattedPrice = formatCurrency(product.price);

  const hasStock = Number(product.stock) > 0;

  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [{ image: product.image }]
        : [];

  const imageHTML =
    productImages.length > 0
      ? `
        <div class="product-image-carousel">
          <button
            type="button"
            class="carousel-button carousel-prev"
            aria-label="Imagem anterior"
          >
            ‹
          </button>

          <div class="product-image-track">
            ${productImages
              .map(
                (item, index) => `
                  <img
                    class="product-carousel-image ${
                      index === 0 ? "active" : ""
                    }"
                    src="${API_URL.replace(/\/api\/?$/, "")}${escapeHTML(item.image)}"
                    alt="${escapeHTML(product.name)}"
                    data-image-index="${index}"
                  >
                `,
              )
              .join("")}
          </div>

          <button
            type="button"
            class="carousel-button carousel-next"
            aria-label="Próxima imagem"
          >
            ›
          </button>
        </div>
      `
      : `
        <div class="product-image-placeholder">
          <span>
            Produto
          </span>
        </div>
      `;

  article.innerHTML = `

        <div class="product-image">

            ${imageHTML}

        </div>


        <div class="product-info">

              <h3 class="product-name">
                  <a href="produto.html?id=${encodeURIComponent(product.id)}">
                    ${escapeHTML(product.name)}
                  </a>
              </h3>

              <p class="product-volume">
                  ${escapeHTML(product.volume || "")}
              </p>

              <p class="product-description">
                  ${escapeHTML(product.description || "")}
              </p>


            <div class="product-footer">

                <strong class="product-price">
                    ${formattedPrice}
                </strong>


              <div class="product-buttons">

                <button
                  type="button"
                  class="add-to-cart-button"
                  data-product-id="${escapeHTML(product.id)}"
                  ${!hasStock ? "disabled" : ""}
                >
                  ${hasStock ? "Adicionar ao carrinho" : "Sem estoque"}
                </button>


              </div>

            </div>

        </div>

    `;

  setupAddToCartButton(article);
  setupBuyNowButton(article);
  setupProductCarousel(article);

  return article;
}

/* =========================================================
    RENDERIZAR RESULTADOS DOS FILTROS
========================================================= */

function renderProductCards(productsToRender) {
  if (!productsContainer) {
    return;
  }

  productsContainer.innerHTML = "";

  displayedProducts = [...productsToRender];

  if (productsToRender.length === 0) {
    showEmptyProducts();
    return;
  }

  hideEmptyProducts();

  productsToRender.forEach((product) => {
    const card = createProductCard(product);
    productsContainer.appendChild(card);
  });
}

/* =========================================================
    ADICIONAR AO CARRINHO
========================================================= */

function setupAddToCartButton(card) {
  const button = card.querySelector(".add-to-cart-button");

  if (!button) {
    return;
  }

  button.addEventListener("click", () => {
    const productId = button.dataset.productId;

    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    if (!product) {
      console.error("Produto não encontrado:", productId);

      return;
    }

    if (Number(product.stock) <= 0) {
      return;
    }

    /*
            A função addToCart vem do carrinho.js.
        */

    if (typeof window.addToCart !== "function") {
      console.error(
        "A função addToCart não está disponível. " +
          "Verifique se carrinho.js foi carregado.",
      );

      return;
    }

    window.addToCart(product);

    showAddedFeedback(button);
  });
}

function setupBuyNowButton(card) {
  const button = card.querySelector(".buy-now-button");

  if (!button) {
    return;
  }

  button.addEventListener("click", () => {
    const productId = button.dataset.productId;

    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    if (!product) {
      console.error("Produto não encontrado:", productId);
      return;
    }

    if (Number(product.stock) <= 0) {
      return;
    }

    if (typeof window.addToCart !== "function") {
      console.error(
        "A função addToCart não está disponível. " +
          "Verifique se carrinho.js foi carregado.",
      );

      return;
    }

    window.addToCart(product);

    window.location.href = "carrinho.html";
  });
}

function setupProductCarousel(card) {
  const images = card.querySelectorAll(".product-carousel-image");

  const previousButton = card.querySelector(".carousel-prev");
  const nextButton = card.querySelector(".carousel-next");

  if (!previousButton || !nextButton) {
    return;
  }

  if (images.length <= 1) {
    previousButton.style.display = "none";
    nextButton.style.display = "none";
    return;
  }

  let currentIndex = 0;

  function showImage(index) {
    images.forEach((image, imageIndex) => {
      const isActive = imageIndex === index;

      image.classList.toggle("active", isActive);

      // Correção específica da página de produtos.
      if (window.location.pathname.endsWith("/produtos.html")) {
        image.style.setProperty(
          "display",
          isActive ? "block" : "none",
          "important",
        );
      }
    });
  }

  showImage(currentIndex);

  previousButton.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    showImage(currentIndex);
  });

  nextButton.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % images.length;
    showImage(currentIndex);
  });
}

/* =========================================================
    FEEDBACK DO BOTÃO
========================================================= */

function showAddedFeedback(button) {
  const originalText = button.textContent;

  button.textContent = "Adicionado ✓";

  button.disabled = true;

  setTimeout(() => {
    button.textContent = originalText;

    button.disabled = false;
  }, 1000);
}

/* =========================================================
    PESQUISA
========================================================= */

function setupProductSearch() {
  if (!productSearch) {
    return;
  }

  productSearch.addEventListener("input", handleProductSearch);
}

function handleProductSearch(event) {
  activeSearchTerm = event.target.value.trim().toLowerCase();

  applyProductFilters();
}

/* =========================================================
    PRODUTOS VAZIOS
========================================================= */

/* =========================================================
    FILTRO DE PREÇO
========================================================= */

function setupPriceFilters() {
  const priceCheckboxes = document.querySelectorAll('input[name="preco"]');

  priceCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      activePriceFilters = Array.from(priceCheckboxes)
        .filter((item) => item.checked)
        .map((item) => item.value);

      applyProductFilters();
    });
  });
}

/* =========================================================
    ORDENAÇÃO
========================================================= */

function setupProductSorting() {
  const sortSelect = document.getElementById("sort-select");

  if (!sortSelect) {
    return;
  }

  sortSelect.addEventListener("change", applyProductFilters);
}

function applyProductFilters() {
  let filteredProducts = [...products];

  const category = new URLSearchParams(window.location.search).get("categoria");

  if (category) {
    filteredProducts = filteredProducts.filter((product) =>
      (product.sections || []).includes(category),
    );
  }

  // FILTRO DE PESQUISA
  if (activeSearchTerm) {
    filteredProducts = filteredProducts.filter((product) =>
      product.name.toLowerCase().includes(activeSearchTerm),
    );
  }

  // FILTRO DE PREÇO
  if (activePriceFilters.length > 0) {
    filteredProducts = filteredProducts.filter((product) => {
      const price = Number(product.price);

      return activePriceFilters.some((range) => {
        const [min, max] = range.split("-").map(Number);

        if (min === 0) {
          return price <= max;
        }

        return price > min && price <= max;
      });
    });
  }

  // ORDENAÇÃO DOS PRODUTOS
  const sortSelect = document.getElementById("sort-select");
  const sortOption = sortSelect ? sortSelect.value : "";

  if (sortOption === "menor-preco") {
    filteredProducts.sort((a, b) => Number(a.price) - Number(b.price));
  }

  if (sortOption === "maior-preco") {
    filteredProducts.sort((a, b) => Number(b.price) - Number(a.price));
  }

  if (sortOption === "lancamentos" || sortOption === "novo") {
    filteredProducts.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at),
    );
  }

  renderProductCards(filteredProducts);
}

function showEmptyProducts() {
  if (!emptyProducts) {
    return;
  }

  emptyProducts.hidden = false;
}

function hideEmptyProducts() {
  if (!emptyProducts) {
    return;
  }

  emptyProducts.hidden = true;
}

/* =========================================================
    FORMATAÇÃO DE MOEDA
========================================================= */

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value) || 0);
}

/* =========================================================
    ESCAPAR HTML
========================================================= */

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* =========================================================
    FUNÇÕES PARA USO FUTURO
========================================================= */

/**
 * Retorna um produto pelo ID.
 */
function getProductById(productId) {
  return products.find((product) => String(product.id) === String(productId));
}

/**
 * Retorna todos os produtos.
 */
function getProducts() {
  return [...products];
}

/**
 * Atualiza a lista de produtos.
 *
 * Futuramente será útil quando os produtos
 * vierem da API.
 */
function setProducts(newProducts) {
  if (!Array.isArray(newProducts)) {
    console.error("A lista de produtos precisa ser um array.");

    return;
  }

  products.length = 0;

  products.push(...newProducts);

  console.log("Produtos recebidos para renderizar:", products);

  renderProducts(products);
}

function setupCategoryActiveLink() {
  const category = new URLSearchParams(window.location.search).get("categoria");

  const categoryLinks = document.querySelectorAll(
    '.sidebar-filters .filter-list a[href*="categoria="]',
  );

  categoryLinks.forEach((link) => {
    const linkCategory = new URL(link.href).searchParams.get("categoria");

    if (linkCategory === category) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

function setupCategoryHeader() {
  const category = new URLSearchParams(window.location.search).get("categoria");

  const categories = {
    floral: {
      title: "Categoria: Floral",
      description: "Produtos com fragrâncias suaves, marcantes e envolventes.",
      icon: "fa-spa",
    },
    citrico: {
      title: "Categoria: Cítrico",
      description: "Produtos com fragrâncias cítricas, frescas e revigorantes.",
      icon: "fa-lemon",
    },
    amadeirado: {
      title: "Categoria: Amadeirado",
      description:
        "Produtos com fragrâncias amadeiradas, intensas e sofisticadas.",
      icon: "fa-tree",
    },
    ervas: {
      title: "Categoria: Ervas",
      description: "Produtos com fragrâncias herbais, naturais e refrescantes.",
      icon: "fa-leaf",
    },
  };

  const selectedCategory = categories[category];

  const title = document.getElementById("category-title");
  const description = document.getElementById("category-description");
  const icon = document.getElementById("category-icon");

  if (selectedCategory && title && description && icon) {
    title.textContent = selectedCategory.title;
    description.textContent = selectedCategory.description;
    icon.className = `fa-solid ${selectedCategory.icon}`;
  }
}

setupCategoryHeader();

setupCategoryActiveLink();

/* =========================================================
    EXPORTAÇÕES GLOBAIS
========================================================= */

window.getProductById = getProductById;

window.getProducts = getProducts;

window.setProducts = setProducts;

/* =========================================================
    DEBUG
========================================================= */

console.log("Produtos Multicheiros carregados:", products);
