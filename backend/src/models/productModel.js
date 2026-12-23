const pool = require("../config/database");

const createProduct = async ({
  name,
  description,
  price,
  stock,
  volume,
  image,
  images,
  sections,
}) => {
  const [result] = await pool.query(
    `INSERT INTO products
      (name, description, price, stock, volume, image)
      VALUES (?, ?, ?, ?, ?, ?)`,
    [name, description, price, stock, volume, image],
  );

  const productId = result.insertId;

  if (images && images.length > 0) {
    for (const imagePath of images) {
      await pool.query(
        `INSERT INTO product_images
          (product_id, image)
          VALUES (?, ?)`,
        [productId, imagePath],
      );
    }
  }

  if (sections && sections.length > 0) {
    for (const sectionSlug of sections) {
      const [sectionRows] = await pool.query(
        `SELECT id
       FROM store_sections
       WHERE slug = ? AND active = TRUE`,
        [sectionSlug],
      );

      if (sectionRows.length > 0) {
        await pool.query(
          `INSERT INTO product_sections
          (product_id, section_id)
          VALUES (?, ?)`,
          [productId, sectionRows[0].id],
        );
      }
    }
  }

  return {
    id: productId,
    name,
    description,
    price,
    stock,
    volume,
    image,
    images,
  };
};

const getAllProducts = async () => {
  // 1. Buscar todos os produtos ativos
  const [products] = await pool.query(
    `SELECT
        id,
        name,
        description,
        price,
        stock,
        volume,
        image,
        created_at
      FROM products
      WHERE active = TRUE
      ORDER BY id DESC`,
  );

  if (products.length === 0) {
    return [];
  }

  // IDs dos produtos encontrados
  const productIds = products.map((product) => product.id);
  const placeholders = productIds.map(() => "?").join(", ");

  // 2. Buscar todas as imagens de uma vez
  const [images] = await pool.query(
    `SELECT id, product_id, image
     FROM product_images
     WHERE product_id IN (${placeholders})
     ORDER BY id ASC`,
    productIds,
  );

  // 3. Buscar todas as categorias de uma vez
  const [sections] = await pool.query(
    `SELECT
        product_sections.product_id,
        store_sections.slug
     FROM product_sections
     INNER JOIN store_sections
       ON product_sections.section_id = store_sections.id
     WHERE product_sections.product_id IN (${placeholders})`,
    productIds,
  );

  // Associar imagens e categorias aos respectivos produtos
  // Organizar imagens por produto
  const imagesByProduct = new Map();

  for (const item of images) {
    const key = String(item.product_id);

    if (!imagesByProduct.has(key)) {
      imagesByProduct.set(key, []);
    }

    imagesByProduct.get(key).push({
      id: item.id,
      image: item.image,
    });
  }

  // Organizar categorias por produto
  const sectionsByProduct = new Map();

  for (const item of sections) {
    const key = String(item.product_id);

    if (!sectionsByProduct.has(key)) {
      sectionsByProduct.set(key, []);
    }

    sectionsByProduct.get(key).push(item.slug);
  }

  // Associar imagens e categorias aos respectivos produtos
  for (const product of products) {
    const key = String(product.id);

    product.images = imagesByProduct.get(key) || [];
    product.sections = sectionsByProduct.get(key) || [];
  }

  return products;
};

const getProductById = async (id) => {
  const [products] = await pool.query(
    `SELECT
        id,
        name,
        description,
        price,
        stock,
        volume,
        image,
        created_at
     FROM products
     WHERE id = ? AND active = TRUE`,
    [id],
  );

  if (products.length === 0) {
    return null;
  }

  // Buscar todas as imagens adicionais do produto
  const [images] = await pool.query(
    `SELECT id, product_id, image
     FROM product_images
     WHERE product_id = ?
     ORDER BY id ASC`,
    [id],
  );

  // Buscar categorias do produto
  const [sections] = await pool.query(
    `SELECT store_sections.slug
     FROM product_sections
     INNER JOIN store_sections
       ON product_sections.section_id = store_sections.id
     WHERE product_sections.product_id = ?`,
    [id],
  );

  products[0].images = images;
  products[0].sections = sections.map((section) => section.slug);

  return products[0];
};

const updateProduct = async (
  id,
  { name, description, price, stock, volume, image, sections },
) => {
  let query;
  let values;

  if (image !== undefined) {
    query = `UPDATE products
        SET
            name = ?,
            description = ?,
            price = ?,
            stock = ?,
            volume = ?,
            image =?
        WHERE id = ?`;

    values = [name, description, price, stock, volume, image, id];
  } else {
    query = `UPDATE products
        SET
            name = ?,
            description =?,
            price = ?,
            stock = ?,
            volume = ?
        WHERE id = ?`;
    values = [name, description, price, stock, volume, id];
  }

  const [result] = await pool.query(query, values);

  if (result.affectedRows === 0) {
    return null;
  }

  await pool.query(
    `DELETE FROM product_sections
   WHERE product_id = ?`,
    [id],
  );

  if (sections && sections.length > 0) {
    for (const sectionSlug of sections) {
      const [sectionRows] = await pool.query(
        `SELECT id
       FROM store_sections
       WHERE slug = ? AND active = TRUE`,
        [sectionSlug],
      );

      if (sectionRows.length > 0) {
        await pool.query(
          `INSERT INTO product_sections
          (product_id, section_id)
          VALUES (?, ?)`,
          [id, sectionRows[0].id],
        );
      }
    }
  }

  return await getProductById(id);
};

const deleteProduct = async (id) => {
  try {
    const [result] = await pool.query(
      `DELETE FROM products
       WHERE id = ?`,
      [id],
    );

    if (result.affectedRows > 0) {
      return true;
    }

    return null;
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      const [result] = await pool.query(
        `UPDATE products
         SET active = FALSE
         WHERE id = ?`,
        [id],
      );

      if (result.affectedRows === 0) {
        return null;
      }

      return "inactive";
    }

    throw error;
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
