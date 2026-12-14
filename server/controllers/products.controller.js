import Product from "../models/products.model.js";

// GET all
export const getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    next({ msg: error.message, status: 500 });
  }
};

// GET by name
export const getProductsByName = async (req, res, next) => {
  const { name = "" } = req.query;
  try {
    const productsByName = await Product.find({ name: new RegExp(name, "i") });
    if (productsByName.length === 0) {
      return next({ msg: "No products found", status: 404, type: "Not found" });
    }
    res.json(productsByName);
  } catch (error) {
    next({ msg: error.message, status: 500 });
  }
};

// GET by code
export const getProductByCode = async (req, res, next) => {
  try {
    const code = Number(req.params.code);
    if (isNaN(code)) {
      return next({ msg: "Code must be a number", status: 400 });
    }

    const product = await Product.findOne({ code });
    if (!product) {
      return next({ msg: "Product not found", status: 404, type: "Not found" });
    }
    res.json(product);
  } catch (error) {
    next({ msg: error.message, status: 500 });
  }
};

// POST add
export const addProduct = async (req, res, next) => {
    console.log("=== DEBUG addProduct ===");
    console.log("req.body:", req.body);
    console.log("req.file:", req.file);
    
    try {
      const { name, category, cost, stock, code } = req.body;
      const image = req.file ? `http://localhost:5000/uploads/${req.file.filename}` : "";
  
      console.log("Creating product with:", { name, category, cost, stock, code, image });
  
      const newProduct = new Product({code,name,category,cost,stock,image,});
  
      console.log("About to save:", newProduct);
      await newProduct.save();
      console.log("Product saved successfully!");
      
      res.status(201).json(newProduct);
    } catch (error) {
      console.log("ERROR in addProduct:", error.message);
      next({ msg: error.message, status: 500 });
    }
  };

// PUT update
export const updateProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return next({ msg: "ID must be a number", status: 400 });
    }

    // אם יש תמונה חדשה, הוסף אותה ל-body
    if (req.file) {
      req.body.image = req.file.filename;
    }

    const product = await Product.findOneAndUpdate(
      { code: id },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!product) {
      return next({ msg: "Product not found", status: 404, type: "Not found" });
    }
    res.json(product);
  } catch (error) {
    next({ msg: error.message, status: 500 });
  }
};

// DELETE
export const deleteProduct = async (req, res, next) => {
  try {
    const code = Number(req.params.code);
    if (isNaN(code)) {
      return next({ msg: "Code must be a number", status: 400 });
    }

    const product = await Product.findOneAndDelete({ code });
    if (!product) {
      return next({ msg: "Product not found", status: 404, type: "Not found" });
    }
    res.status(204).end();
  } catch (error) {
    next({ msg: error.message, status: 500 });
  }
};

// עדכון מלאי אחרי הזמנה
export const updateStock = async (req, res, next) => {
  try {
    const code = Number(req.params.code);
    const { quantity } = req.body; // זה מה שנשלח מהלקוח

    if (!code || !quantity) {
      return next({ msg: "Missing code or quantity", status: 400 });
    }

    const product = await Product.findOne({ code });
    if (!product) {
      return next({ msg: "Product not found", status: 404 });
    }

    // אם אין מספיק במלאי
    if (product.stock < quantity) {
      return next({ msg: "Not enough stock", status: 400 });
    }

    // הפחתת מלאי
    product.stock -= quantity;

    // אם אזל מהמלאי
    if (product.stock <= 0) {
      product.inStock = false;
    }

    await product.save();

    res.json({ msg: "Stock updated", code: product.code, newStock: product.stock });
  } catch (err) {
    next(err);
  }
};

