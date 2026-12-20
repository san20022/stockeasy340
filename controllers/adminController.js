
import {
  getAllUsers,
  updateUserRole as changeUserRole,
  deleteUser as removeUser
} from "../models/userModel.js";

const ALLOWED_ROLES = ["admin", "employee", "customer"];

function validUserId(id) {
  const userId = Number(id);
  return Number.isInteger(userId) && userId > 0;
}

function redirectError(res, message) {
  return res.redirect(
    "/admin/users?error=" + encodeURIComponent(message)
  );
}

function redirectSuccess(res, message) {
  return res.redirect(
    "/admin/users?success=" + encodeURIComponent(message)
  );
}

export async function showUsers(req, res, next) {
  try {
    const users = await getAllUsers();

    return res.render("admin/users", {
      user: req.session.user,
      users,
      error: req.query.error || null,
      success: req.query.success || null
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateUserRole(req, res, next) {
  const userId = Number(req.params.id);
  const role = req.body?.role;

  if (!validUserId(userId) || !ALLOWED_ROLES.includes(role)) {
    return redirectError(res, "Invalid user or role.");
  }

  if (userId === Number(req.session.user.id)) {
    return redirectError(res, "You cannot change your own role.");
  }

  try {
    const result = await changeUserRole(userId, role);

    if (!result.success && result.reason === "not_found") {
      return redirectError(res, "User not found.");
    }

    if (!result.success && result.reason === "last_admin") {
      return redirectError(
        res,
        "Cannot remove the last administrator."
      );
    }

    if (result.unchanged) {
      return redirectSuccess(res, "User role is already assigned.");
    }

    return redirectSuccess(
      res,
      "User role updated successfully."
    );
  } catch (error) {
    console.error("UPDATE USER ROLE ERROR:", error.message);
    return next(error);
  }
}

export async function deleteUser(req, res, next) {
  const userId = Number(req.params.id);

  if (!validUserId(userId)) {
    return redirectError(res, "Invalid user ID.");
  }

  if (userId === Number(req.session.user.id)) {
    return redirectError(res, "You cannot delete your own account.");
  }

  try {
    const result = await removeUser(userId);

    if (!result.success && result.reason === "not_found") {
      return redirectError(res, "User not found.");
    }

    if (!result.success && result.reason === "last_admin") {
      return redirectError(
        res,
        "Cannot delete the last administrator."
      );
    }

    return redirectSuccess(res, "User deleted successfully.");
  } catch (error) {
    if (error.code === "23503") {
      return redirectError(
        res,
        "This user cannot be deleted because their account is associated with existing records."
      );
    }

    console.error("DELETE USER ERROR:", error.message);
    return next(error);
  }
}
