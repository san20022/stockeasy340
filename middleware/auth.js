
import { getUserById } from "../models/userModel.js";

export async function requireAuth(req, res, next) {
  try {
    const sessionUser = req.session?.user;

    if (!sessionUser?.id) {
      return res.redirect("/login");
    }

    const currentUser = await getUserById(sessionUser.id);

    if (!currentUser) {
      return req.session.destroy((error) => {
        if (error) return next(error);

        res.clearCookie("stockeasy.sid");
        return res.redirect("/login");
      });
    }

    // Refresh session data from the database.
    req.session.user = {
      id: currentUser.id,
      full_name: currentUser.full_name,
      email: currentUser.email,
      role: currentUser.role
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireRole(...roles) {
  return async (req, res, next) => {
    try {
      const sessionUser = req.session?.user;

      if (!sessionUser?.id) {
        return res.redirect("/login");
      }

      const currentUser = await getUserById(sessionUser.id);

      if (!currentUser) {
        return req.session.destroy((error) => {
          if (error) return next(error);

          res.clearCookie("stockeasy.sid");
          return res.redirect("/login");
        });
      }

      req.session.user = {
        id: currentUser.id,
        full_name: currentUser.full_name,
        email: currentUser.email,
        role: currentUser.role
      };

      if (!roles.includes(currentUser.role)) {
        return res.status(403).send("Access denied.");
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
}
