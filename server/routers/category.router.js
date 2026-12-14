import { Router } from "express";
import { addCategory, deleteCategory, getAllCategories, updateCategory } from "../controllers/category.controller.js";
import { validateJoiSchema as validate } from "../middlewares/validate.middleware.js";
import Category, { validcategories } from "../models/category.model.js";
import { getCodeForOne, setTable } from "../middlewares/autoIncrement.middlleware.js";

const router = Router();

router.get("/", getAllCategories);

router.post("/", validate(validcategories.add), setTable(Category), getCodeForOne, addCategory);

router.put("/:code", validate(validcategories.add), updateCategory);

router.delete("/:code", deleteCategory);

export default router;
