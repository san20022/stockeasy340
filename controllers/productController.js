
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from "../models/productModel.js";

import { getAllCategories } from "../models/categoryModel.js";

function isValidId(id) {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0;
}

function validProduct(data) {
  if (!data || typeof data !== "object") {
    return false;
  }

  const name =
    typeof data.name === "string" ? data.name.trim() : "";

  const sku =
    typeof data.sku === "string" ? data.sku.trim() : "";

  const quantityText = String(data.quantity ?? "").trim();
  const priceText = String(data.price ?? "").trim();
  const thresholdText = String(data.low_stock_threshold ?? "").trim();

  if (!quantityText || !priceText || !thresholdText) {
    return false;
  }

  const quantity = Number(quantityText);
  const price = Number(priceText);
  const lowStockThreshold = Number(thresholdText);

  const categoryId =
    data.category_id === "" || data.category_id == null
      ? null
      : Number(data.category_id);

  return (
    name.length >= 2 &&
    name.length <= 100 &&
    sku.length <= 50 &&
    Number.isSafeInteger(quantity) &&
    quantity >= 0 &&
    Number.isFinite(price) &&
    price >= 0 &&
    Number.isInteger(lowStockThreshold) &&
    lowStockThreshold >= 0 &&
    (categoryId === null ||
      (Number.isSafeInteger(categoryId) && categoryId > 0))
  );
}

function calculateProductStats(products) {
  return {
    total: products.length,
    lowStock: products.filter(
      product =>
        Number(product.quantity) > 0 &&
        Number(product.quantity) <= Number(product.low_stock_threshold)
    ).length,
    outOfStock: products.filter(
      product => Number(product.quantity) === 0
    ).length
  };
}

async function renderProductForm(req, res, product, status, error) {
  const categories = await getAllCategories();

  return res.status(status).render("products/form", {
    user: req.session.user,
    product,
    categories,
    error
  });
}

function normalizeProductData(body) {
  return {
    ...body,
    name: body.name.trim(),
    sku: body.sku?.trim() || null,
    quantity: Number(body.quantity),
    price: Number(body.price),
    low_stock_threshold: Number(body.low_stock_threshold),
    category_id: body.category_id
      ? Number(body.category_id)
      : null
  };
}

export async function showProducts(req, res, next) {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const categoryId =
      typeof req.query.category === "string"
        ? req.query.category
        : "";

    const sort =
      typeof req.query.sort === "string"
        ? req.query.sort
        : "newest";

    const [products, categories] = await Promise.all([
      getAllProducts({
        search,
        categoryId,
        sort
      }),
      getAllCategories()
    ]);

    return res.render("products/index", {
      user: req.session.user,
      products,
      categories,
      search,
      selectedCategory: categoryId,
      selectedSort: sort,
      stats: calculateProductStats(products),
      error: null
    });
  } catch (error) {
    return next(error);
  }
}

// Show individual product details
export async function showProductDetail(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const product = await getProductById(req.params.id);

    if (!product) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    let stockStatus;

    if (Number(product.quantity) === 0) {
      stockStatus = "Out of Stock";
    } else if (
      Number(product.quantity) <=
      Number(product.low_stock_threshold)
    ) {
      stockStatus = "Low Stock";
    } else {
      stockStatus = "In Stock";
    }

    return res.render("products/detail", {
      user: req.session.user,
      product,
      stockStatus
    });
  } catch (error) {
    return next(error);
  }
}

export async function showNewProduct(req, res, next) {
  try {
    const categories = await getAllCategories();

    return res.render("products/form", {
      user: req.session.user,
      product: null,
      categories,
      error: null
    });
  } catch (error) {
    return next(error);
  }
}

export async function addProduct(req, res, next) {
  try {
    if (!validProduct(req.body)) {
      return await renderProductForm(
        req,
        res,
        req.body,
        400,
        "Enter valid product information. Check the name, quantity, price, category, and stock threshold."
      );
    }

    const productData = normalizeProductData(req.body);

    await createProduct(productData, req.session.user.id);

    return res.redirect("/products");
  } catch (error) {
    if (error.code === "23505") {
      return await renderProductForm(
        req,
        res,
        req.body,
        409,
        "That SKU is already in use."
      );
    }

    if (error.code === "23503") {
      return await renderProductForm(
        req,
        res,
        req.body,
        400,
        "The selected category is no longer available. Please select another category."
      );
    }

    return next(error);
  }
}

export async function showEditProduct(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const product = await getProductById(req.params.id);

    if (!product) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const categories = await getAllCategories();

    return res.render("products/form", {
      user: req.session.user,
      product,
      categories,
      error: null
    });
  } catch (error) {
    return next(error);
  }
}

export async function editProduct(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    if (!validProduct(req.body)) {
      return await renderProductForm(
        req,
        res,
        { ...req.body, id: req.params.id },
        400,
        "Enter valid product information. Check the name, quantity, price, category, and stock threshold."
      );
    }

    const productData = normalizeProductData(req.body);

    const product = await updateProduct(
      req.params.id,
      productData
    );

    if (!product) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    return res.redirect("/products");
  } catch (error) {
    if (error.code === "23505") {
      return await renderProductForm(
        req,
        res,
        { ...req.body, id: req.params.id },
        409,
        "That SKU is already in use."
      );
    }

    if (error.code === "23503") {
      return await renderProductForm(
        req,
        res,
        { ...req.body, id: req.params.id },
        400,
        "The selected category is no longer available. Please select another category."
      );
    }

    return next(error);
  }
}

export async function removeProduct(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const product = await deleteProduct(req.params.id);

    if (!product) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    return res.redirect("/products");
  } catch (error) {
    if (error.code === "23503" || error.code === "23001") {
      try {
        const products = await getAllProducts();

        return res.status(409).render("products/index", {
          user: req.session.user,
          products,
          categories: await getAllCategories(),
          search: "",
          selectedCategory: "",
          selectedSort: "newest",
          stats: calculateProductStats(products),
          error:
            "This product cannot be deleted because it is associated with an existing request."
        });
      } catch (renderError) {
        return next(renderError);
      }
    }

    return next(error);
  }
}
