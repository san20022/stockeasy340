import {
  getAllCategories,
  createCategory,
  deleteCategory
} from "../models/categoryModel.js";

export async function showCategories(req, res, next) {
  try {
    const categories = await getAllCategories();
    res.render("admin/categories", {
      user: req.session.user,
      categories,
      error: null
    });
  } catch (error) {
    next(error);
  }
}

export async function addCategory(req, res, next) {
  try {
    const { name, description } = req.body;

    if (!name?.trim()) {
      return res.status(400).send("Category name is required.");
    }

    await createCategory(name, description);
    res.redirect("/admin/categories");
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).send("Category already exists.");
    }
    next(error);
  }
}

export async function removeCategory(req, res, next) {
  try {
    await deleteCategory(req.params.id);
    res.redirect("/admin/categories");
  } catch (error) {
    next(error);
  }
}
