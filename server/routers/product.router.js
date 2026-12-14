import express from "express";
import multer from "multer";
import {
  getAllProducts,
  getProductsByName,
  getProductByCode,
  addProduct,
  updateProduct,
  deleteProduct,
  updateStock, // ✅ הוספנו את זה!
} from "../controllers/products.controller.js";
import { validateJoiSchema as validate } from "../middlewares/validate.middleware.js";
import Product, { validProducts } from "../models/products.model.js";
import { getCodeForOne, setTable } from "../middlewares/autoIncrement.middlleware.js";

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// GET all products
router.get("/", getAllProducts);

// GET products by name
router.get("/search/by-name", getProductsByName);

// GET product by code
router.get("/code/:code", (req, res) => {
  const code = parseInt(req.params.code);
  if (isNaN(code)) return res.status(400).json({ msg: "Invalid code" });
  getProductByCode(req, res);
});

// POST add product
router.post("/", upload.single("image"), setTable(Product), getCodeForOne, addProduct);

// PATCH update stock (לאחר הזמנה)
router.patch("/updateStock/:code", updateStock);

// PUT update product
router.put("/:id", upload.single("image"), updateProduct);

// DELETE product
router.delete("/:code", (req, res) => {
  const code = parseInt(req.params.code);
  if (isNaN(code)) return res.status(400).json({ msg: "Invalid code" });
  deleteProduct(req, res);
});

export default router;
