import User, { validUser } from "../models/users.model.js";

// ======================= GET all =======================
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    next({ msg: error.message, status: 500, type: "server" });
  }
};

// ======================= GET by name =======================
export const getUsersByName = async (req, res, next) => {
    const name = req.params.name;
    try {
    const users = await User.find({ name: new RegExp(name, "i") });
    if (!users || users.length === 0) {
      return res.status(404).json({ msg: "User not found" });
    }
    res.json(users);
  } catch (error) {
    next({ msg: error.message, status: 500, type: "server" });
  }
};

// ======================= GET by code =======================
export const getUserByCode = async (req, res, next) => {
  try {
    const code = Number(req.params.code);
    if (isNaN(code)) {
      return res.status(400).json({ msg: "Code not correct" });
    }

    const user = await User.findOne({ code });
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(user);
  } catch (error) {
    next({ msg: error.message, status: 500, type: "server" });
  }
};

// ======================= POST =======================
export const addUser = async (req, res, next) => {
    try {
      console.log("📥 Received body:", req.body); // לבדוק מה הגיע מהלקוח
  
      const newUser = new User(req.body);
  
      console.log("🛠 Before save (password raw):", newUser.password);
  
      await newUser.save();
  
      console.log("✅ After save (password hashed):", newUser.password);
  
      res.status(201).json(newUser);
    } catch (error) {
      console.log("🔥 Error in addUser:", error.message);
      next({ msg: error.message, status: 400, type: "validation" });
    }
  };
  

// ======================= PUT =======================
export const updateUser = async (req, res, next) => {
  try {
    const code = Number(req.params.code);
    if (isNaN(code)) {
      return res.status(400).json({ msg: "Code not correct" });
    }

    const { error } = validUser.validate(req.body);
    if (error) {
      return res
        .status(400)
        .json({ msg: error.details[0].message, type: "validation" });
    }

    const user = await User.findOneAndUpdate(
      { code },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(user);
  } catch (error) {
    next({ msg: error.message, status: 400, type: "validation" });
  }
};

// ======================= DELETE =======================
export const deleteUser = async (req, res, next) => {
  try {
    const code = Number(req.params.code);
    if (isNaN(code)) {
      return res.status(400).json({ msg: "Code not correct" });
    }

    const user = await User.findOneAndDelete({ code });
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(204).end();
  } catch (error) {
    next({ msg: error.message, status: 500, type: "server" });
  }
};
