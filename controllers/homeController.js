
import { getAllProducts } from "../models/productModel.js";
import { getAllCategories } from "../models/categoryModel.js";

export async function showHome(req, res, next) {
    try {
        // Logged-in users go directly to their dashboard.
        if (req.session.user) {
            return res.redirect("/dashboard");
        }

        // Retrieve public catalog information.
        const [products, categories] = await Promise.all([
            getAllProducts(),
            getAllCategories()
        ]);

        // Display up to six products on the public homepage.
        return res.render("home", {
            products: products.slice(0, 6),
            categories
        });
    } catch (error) {
        return next(error);
    }
}
