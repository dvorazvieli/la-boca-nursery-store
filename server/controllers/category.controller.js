import Category from "../models/category.model.js";

// GET
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    next({ msg: error.message });
  }
};

// POST
export const addCategory = async (req, res, next) => {
  try {
    const newCategory = new Category(req.body);
    await newCategory.save();
    res.status(201).json(newCategory);
  } catch (error) {
    next({ msg: error.message });
  }
};

// PUT
export const updateCategory = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { name } = req.body; 

    const category = await Category.findOneAndUpdate(
      { code: Number(code) },
      { $set: { name } },  
      { new: true, runValidators: true }
    );

    if (!category) {
      next({ msg: "Category not found", status: 404, type: "Not found" });
    } else {
      res.json(category);
    }
  } catch (error) {
    next({ msg: error.message, status: 400, type: "validation" });
  }
};


// DELETE
export const deleteCategory = async (req, res, next) => {
  try {
    const { code } = req.params;
    const category = await Category.findOneAndDelete({ code: Number(code) });
    if (!category) {
      next({ msg: "Category not found", status: 404, type: "not found" });
    } else {
      res.status(204).end();
    }
  } catch (error) {
    next({ msg: error.message });
  }
};
