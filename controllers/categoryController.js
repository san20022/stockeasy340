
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

function validCategory(name, description) {
  return (
    typeof name === "string" &&
    name.trim().length >= 2 &&
    name.trim().length <= 100 &&
    (description === null ||
      (typeof description === "string" && description.length <= 500))
  );
}

function validId(id) {
  const parsedId = Number(id);
  return Number.isSafeInteger(parsedId) && parsedId > 0;
}

function redirectWithMessage(res, type, message) {
  return res.redirect(
    `/admin/categories?${type}=${encodeURIComponent(message)}`
  );
}

export async function showCategories(req, res, next) {
  try {
    return await renderCategories(
      req,
      res,
      200,
      req.query.error || null
    );
  } catch (error) {
    return next(error);
  }
}

export async function addCategory(req, res, next) {
  try {
    const name =
      typeof req.body?.name === "string" ? req.body.name.trim() : "";

    const description =
      typeof req.body?.description === "string"
        ? req.body.description.trim() || null
        : null;

    if (!validCategory(name, description)) {
      return await renderCategories(
        req,
        res,
        400,
        "Category name must be between 2 and 100 characters. Description cannot exceed 500 characters."
      );
    }

    await createCategory(name, description);

    return redirectWithMessage(
      res,
      "success",
      "Category created successfully."
    );
  } catch (error) {
    if (error.code === "23505") {
      return redirectWithMessage(
        res,
        "error",
        "A category with this name already exists."
      );
    }

    return next(error);
  }
}

export async function editCategory(req, res, next) {
  try {
    const id = req.params.id;

    const name =
      typeof req.body?.name === "string" ? req.body.name.trim() : "";

    const description =
      typeof req.body?.description === "string"
        ? req.body.description.trim() || null
        : null;

    if (!validId(id) || !validCategory(name, description)) {
      return redirectWithMessage(
        res,
        "error",
        "Please provide valid category information."
      );
    }

    const updatedCategory = await updateCategory(
      Number(id),
      name,
      description
    );

    if (!updatedCategory) {
      return redirectWithMessage(res, "error", "Category not found.");
    }

    return redirectWithMessage(
      res,
      "success",
      "Category updated successfully."
    );
  } catch (error) {
    if (error.code === "23505") {
      return redirectWithMessage(
        res,
        "error",
        "A category with this name already exists."
      );
    }

    return next(error);
  }
}

export async function removeCategory(req, res, next) {
  try {
    const id = req.params.id;

    if (!validId(id)) {
      return redirectWithMessage(
        res,
        "error",
        "Invalid category identifier."
      );
    }

    const deletedCategory = await deleteCategory(Number(id));

    if (!deletedCategory) {
      return redirectWithMessage(res, "error", "Category not found.");
    }

    return redirectWithMessage(
      res,
      "success",
      "Category deleted successfully."
    );
  } catch (error) {
    if (error.code === "23503" || error.code === "23001") {
      return redirectWithMessage(
        res,
        "error",
        "This category cannot be deleted because it is assigned to existing products."
      );
    }

    return next(error);
  }
}
