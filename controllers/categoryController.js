
import {
  getAllCategories,
  createCategory,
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

    res.render("admin/categories", {
      user: req.session.user,
      categories,
      error: req.query.error || null,
      success: req.query.success || null
    });
  } catch (error) {
    next(error);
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

    res.redirect(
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

    next(error);
  }
}

export async function removeCategory(req, res, next) {
  try {
    await deleteCategory(req.params.id);

    res.redirect(
      "/admin/categories?success=" +
      encodeURIComponent("Category deleted successfully.")
    );
  } catch (error) {
    if (error.code === "23503") {
      return res.redirect(
        "/admin/categories?error=" +
        encodeURIComponent(
          "This category cannot be deleted because it is assigned to existing products."
        )
      );
    }

    next(error);
  }
}
