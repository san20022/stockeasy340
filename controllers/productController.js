
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from "../models/productModel.js";

import { getAllCategories } from "../models/categoryModel.js";

function validProduct(data) {
  return (
    typeof data.name === "string" &&
    data.name.trim().length > 0 &&
    Number.isInteger(Number(data.quantity)) &&
    Number(data.quantity) >= 0 &&
    Number.isFinite(Number(data.price)) &&
    Number(data.price) >= 0 &&
    Number.isInteger(Number(data.low_stock_threshold)) &&
    Number(data.low_stock_threshold) >= 0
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

export async function showProducts(req, res, next) {
  try {
    const products = await getAllProducts();
    const stats = calculateProductStats(products);

    res.render("products/index", {
      user: req.session.user,
      products,
      stats,
      error: null
    });
  } catch (error) {
    next(error);
  }
}

export async function showNewProduct(req, res, next) {
  try {
    const categories = await getAllCategories();

    res.render("products/form", {
      user: req.session.user,
      product: null,
      categories,
      error: null
    });
  } catch (error) {
    next(error);
  }
}

export async function addProduct(req, res, next) {
  try {
    if (!validProduct(req.body)) {
      const categories = await getAllCategories();

      return res.status(400).render("products/form", {
        user: req.session.user,
        product: req.body,
        categories,
        error: "Enter valid product information."
      });
    }

    await createProduct(req.body, req.session.user.id);

    res.redirect("/products");
  } catch (error) {
    if (error.code === "23505") {
      const categories = await getAllCategories();

      return res.status(409).render("products/form", {
        user: req.session.user,
        product: req.body,
        categories,
        error: "That SKU is already in use."
      });
    }

    next(error);
  }
}

export async function showEditProduct(req, res, next) {
  try {
    const product = await getProductById(req.params.id);

    if (!product) {
      return res.status(404).send("Product not found.");
    }

    const categories = await getAllCategories();

    res.render("products/form", {
      user: req.session.user,
      product,
      categories,
      error: null
    });
  } catch (error) {
    next(error);
  }
}

export async function editProduct(req, res, next) {
  try {
    if (!validProduct(req.body)) {
      const categories = await getAllCategories();

      return res.status(400).render("products/form", {
        user: req.session.user,
        product: { ...req.body, id: req.params.id },
        categories,
        error: "Enter valid product information."
      });
    }

    const product = await updateProduct(req.params.id, req.body);

    if (!product) {
      return res.status(404).send("Product not found.");
    }

    res.redirect("/products");
  } catch (error) {
    if (error.code === "23505") {
      const categories = await getAllCategories();

      return res.status(409).render("products/form", {
        user: req.session.user,
        product: { ...req.body, id: req.params.id },
        categories,
        error: "That SKU is already in use."
      });
    }

    next(error);
  }
}

export async function removeProduct(req, res, next) {
  try {
    const product = await deleteProduct(req.params.id);

    if (!product) {
      return res.status(404).send("Product not found.");
    }

    res.redirect("/products");
  } catch (error) {
    if (error.code === "23503" || error.code === "23001") {
      try {
        const products = await getAllProducts();
        const stats = calculateProductStats(products);

        return res.status(409).render("products/index", {
          user: req.session.user,
          products,
          stats,
          error:
            "This product cannot be deleted because it is associated with an existing request."
        });
      } catch (renderError) {
        return next(renderError);
      }
    }

    next(error);
  }
}
