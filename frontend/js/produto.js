/* =========================================================
   MULTICHEIROS — PÁGINA INDIVIDUAL DO PRODUTO
========================================================= */

let currentProduct = null;
let currentQuantity = 1;

const productElements = {
  name: document.getElementById("product-name"),
  breadcrumb: document.getElementById("breadcrumb-product"),
  category: document.getElementById("product-category"),
  image: document.getElementById("product-image"),
  thumbnails: document.getElementById("product-thumbnails"),
  description: document.getElementById("product-description"),
  volume: document.getElementById("product-volume"),
  price: document.getElementById("product-price"),
  stock: document.getElementById("product-stock"),
  quantity: document.getElementById("product-quantity"),
  decrease: document.getElementById("decrease-quantity"),
  increase: document.getElementById("increase-quantity"),
  addButton: document.getElementById("add-to-cart"),
  buyButton: document.getElementById("buy-now"),
  related: document.getElementById("related-products-container"),
  error: document.getElementById("product-error"),
};

/* =========================================================
   UTILITÁRIOS
========================================================= */

function formatProductPrice(price) {
  return Number(price).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function getProductImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("https://") || image.startsWith("http://")) {
    return image;
  }

  return `${API_URL.replace(/\/api\/?$/, "")}${image}`;
}

function getProductImages(product) {
  if (product.images && product.images.length > 0) {
    return product.images.map((item) => item.image).filter(Boolean);
  }

  return product.image ? [product.image] : [];
}

function getProductCategory(product) {
  const sections = product.sections || [];

  const categories = {
    floral: "Floral",
    citrico: "Cítrico",
    amadeirado: "Amadeirado",
    ervas: "Ervas",
    "mais-desejados": "Mais desejados",
    novidades: "Novidades",
  };

  const category = sections.find((section) => categories[section]);

  return category ? categories[category] : "";
}

/* =========================================================
   CARREGAR PRODUTO
========================================================= */

async function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  if (!productId || !/^\d+$/.test(productId)) {
    showProductError();
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/products/${encodeURIComponent(productId)}`,
    );
    const data = await response.json();

    if (!response.ok || !data.product) {
      throw new Error(data.message || "Produto não encontrado.");
    }

    currentProduct = data.product;

    renderProduct();
    loadRelatedProducts();
  } catch (error) {
    console.error("Erro ao carregar produto:", error);
    showProductError();
  }
}

/* =========================================================
   RENDERIZAR INFORMAÇÕES
========================================================= */

function renderProduct() {
  const product = currentProduct;

  document.title = `${product.name} | MULTICHEIROS`;

  productElements.name.textContent = product.name;
  productElements.breadcrumb.textContent = product.name;

  productElements.description.textContent =
    product.description || "Descrição não disponível.";

  productElements.price.textContent = formatProductPrice(product.price);

  const volume = product.volume || "";

  productElements.volume.textContent = volume;
  productElements.volume.hidden = !volume;

  const category = getProductCategory(product);

  productElements.category.textContent = category;
  productElements.category.hidden = !category;

  const stock = Number(product.stock) || 0;

  productElements.stock.textContent =
    stock > 0 ? `${stock} unidades disponíveis` : "Produto sem estoque";

  productElements.quantity.max = Math.max(stock, 1);

  productElements.addButton.disabled = stock <= 0;
  productElements.buyButton.disabled = stock <= 0;

  if (stock <= 0) {
    productElements.addButton.textContent = "Sem estoque";
    productElements.buyButton.disabled = true;
  }

  renderProductGallery();
}

/* =========================================================
   GALERIA DE IMAGENS
========================================================= */

function renderProductGallery() {
  const images = getProductImages(currentProduct);

  productElements.thumbnails.innerHTML = "";

  if (images.length === 0) {
    productElements.image.hidden = true;
    return;
  }

  productElements.image.hidden = false;

  function selectImage(index) {
    const imageUrl = getProductImageUrl(images[index]);

    productElements.image.src = imageUrl;
    productElements.image.alt = currentProduct.name;

    productElements.thumbnails
      .querySelectorAll(".product-thumbnail")
      .forEach((thumbnail, thumbnailIndex) => {
        thumbnail.classList.toggle("active", thumbnailIndex === index);
      });
  }

  images.forEach((image, index) => {
    const thumbnail = document.createElement("button");

    thumbnail.type = "button";
    thumbnail.className = "product-thumbnail";
    thumbnail.setAttribute("aria-label", `Ver imagem ${index + 1}`);

    const img = document.createElement("img");

    img.src = getProductImageUrl(image);
    img.alt = `${currentProduct.name} - imagem ${index + 1}`;

    thumbnail.appendChild(img);

    thumbnail.addEventListener("click", () => {
      selectImage(index);
    });

    productElements.thumbnails.appendChild(thumbnail);
  });

  selectImage(0);
}

/* =========================================================
   QUANTIDADE
========================================================= */

function setupQuantityControls() {
  productElements.decrease.addEventListener("click", () => {
    currentQuantity = Math.max(1, currentQuantity - 1);
    productElements.quantity.value = currentQuantity;
  });

  productElements.increase.addEventListener("click", () => {
    const stock = Number(currentProduct?.stock) || 0;

    currentQuantity = Math.min(stock, currentQuantity + 1);
    productElements.quantity.value = currentQuantity;
  });

  productElements.quantity.addEventListener("change", () => {
    const stock = Number(currentProduct?.stock) || 0;

    currentQuantity = Math.max(
      1,
      Math.min(stock, Number(productElements.quantity.value) || 1),
    );

    productElements.quantity.value = currentQuantity;
  });
}

/* =========================================================
   ADICIONAR AO CARRINHO
========================================================= */

async function addProductToCart() {
  if (!currentProduct || typeof window.addToCart !== "function") {
    console.error("Produto ou função do carrinho indisponível.");
    return;
  }

  const stock = Number(currentProduct.stock) || 0;

  if (currentQuantity < 1 || currentQuantity > stock) {
    alert("Quantidade indisponível em estoque.");
    return;
  }

  productElements.addButton.disabled = true;
  productElements.addButton.textContent = "Adicionando...";

  try {
    const added = await window.addToCart(currentProduct, currentQuantity);

    if (!added) return;

    productElements.addButton.textContent = "Adicionado!";
  } finally {
    productElements.addButton.disabled = stock <= 0;

    if (stock > 0) {
      setTimeout(() => {
        productElements.addButton.textContent = "Adicionar ao carrinho";
      }, 1800);
    }
  }
}

/* =========================================================
   COMPRAR AGORA
========================================================= */

async function buyProductNow() {
  if (!currentProduct || typeof window.addToCart !== "function") {
    console.error("Produto ou função do carrinho indisponível.");
    return;
  }

  const stock = Number(currentProduct.stock) || 0;

  if (currentQuantity < 1 || currentQuantity > stock) {
    alert("Quantidade indisponível em estoque.");
    return;
  }

  productElements.buyButton.disabled = true;
  productElements.buyButton.textContent = "Processando...";

  try {
    const added = await window.addToCart(currentProduct, currentQuantity);

    if (!added) return;

    window.location.href = "carrinho.html";
  } finally {
    productElements.buyButton.disabled = stock <= 0;
    productElements.buyButton.textContent = "Comprar agora";
  }
}

/* =========================================================
   PRODUTOS RELACIONADOS
========================================================= */

async function loadRelatedProducts() {
  try {
    const response = await fetch(`${API_URL}/products`);
    const data = await response.json();

    if (!response.ok || !Array.isArray(data.products)) {
      return;
    }

    const currentSections = currentProduct.sections || [];

    const otherProducts = data.products.filter(
      (product) => String(product.id) !== String(currentProduct.id),
    );

    otherProducts.sort((a, b) => {
      const aMatch = (a.sections || []).some((section) =>
        currentSections.includes(section),
      );

      const bMatch = (b.sections || []).some((section) =>
        currentSections.includes(section),
      );

      return Number(bMatch) - Number(aMatch);
    });

    renderRelatedProducts(otherProducts.slice(0, 4));
  } catch (error) {
    console.error("Erro ao carregar produtos relacionados:", error);
  }
}

function renderRelatedProducts(products) {
  productElements.related.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "related-product-card";

    const link = document.createElement("a");
    link.href = `produto.html?id=${encodeURIComponent(product.id)}`;

    const images = getProductImages(product);

    if (images.length > 0) {
      const image = document.createElement("img");

      image.src = getProductImageUrl(images[0]);
      image.alt = product.name;

      link.appendChild(image);
    }

    const info = document.createElement("div");
    info.className = "related-product-info";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = formatProductPrice(product.price);

    info.append(name, price);
    card.append(link, info);

    productElements.related.appendChild(card);
  });
}

/* =========================================================
   ERRO
========================================================= */

function showProductError() {
  document.getElementById("product-details").hidden = true;
  productElements.error.hidden = false;
}

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  setupQuantityControls();

  productElements.addButton.addEventListener("click", addProductToCart);
  productElements.buyButton.addEventListener("click", buyProductNow);

  loadProduct();
});
