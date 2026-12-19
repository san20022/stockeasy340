
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from "../models/categoryModel.js";

async function renderCategories(req, res, status = 200, error = null) {
  const categories = await getAllCategories();

  return res.status(status).render("admin/categories", {
    user: req.session.user,
    categories,
    error,
    success: req.query.success || null
  });
}

export async function showCategories(req, res, next) {
  try {
    const categories = await getAllCategories();

    return res.render("admin/categories", {
      user: req.session.user,
      categories,
      error: req.query.error || null,
      success: req.query.success || null
    });
  } catch (error) {
    return next(error);
  }
}

export async function addCategory(req, res, next) {
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || null;

    if (!name) {
      return await renderCategories(
        req,
        res,
        400,
        "Category name is required."
      );
    }

    await createCategory(name, description);

    return res.redirect(
      "/admin/categories?success=" +
      encodeURIComponent("Category created successfully.")
    );
  } catch (error) {
    if (error.code === "23505") {
      try {
        return await renderCategories(
          req,
          res,
          409,
          "A category with this name already exists."
        );
      } catch (renderError) {
        return next(renderError);
      }
    }

    return next(error);
  }
}

export async function editCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || null;

    if (!Number.isInteger(id) || id <= 0 || !name) {
      return res.redirect(
        "/admin/categories?error=" +
        encodeURIComponent("Please provide a valid category name.")
      );
    }

    const updatedCategory = await updateCategory(
      id,
      name,
      description
    );

    if (!updatedCategory) {
      return res.redirect(
        "/admin/categories?error=" +
        encodeURIComponent("Category not found.")
      );
    }

    return res.redirect(
      "/admin/categories?success=" +
      encodeURIComponent("Category updated successfully.")
    );
  } catch (error) {
    if (error.code === "23505") {
      return res.redirect(
        "/admin/categories?error=" +
        encodeURIComponent("A category with this name already exists.")
      );
    }

    return next(error);
  }
}

export async function removeCategory(req, res, next) {
  try {
    const deletedCategory = await deleteCategory(req.params.id);

    if (!deletedCategory) {
      return res.redirect(
        "/admin/categories?error=" +
        encodeURIComponent("Category not found.")
      );
    }

    return res.redirect(
      "/admin/categories?success=" +
      encodeURIComponent("Category deleted successfully.")
    );
  } catch (error) {
    console.error("CATEGORY DELETE ERROR:", {
      code: error.code,
      message: error.message,
      constraint: error.constraint
    });

    if (
      error.code === "23503" ||
      error.code === "23001"
    ) {
      return res.redirect(
        "/admin/categories?error=" +
        encodeURIComponent(
          "This category cannot be deleted because it is assigned to existing products."
        )
      );
    }

    return next(error);
  }
}
