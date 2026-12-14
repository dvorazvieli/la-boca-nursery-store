import { model, Schema } from "mongoose";
import Joi from "joi";
import bcrypt from "bcryptjs";

const usersSchema = new Schema({
  code: { type: Number, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  status: { type: Boolean, default: false }
});

usersSchema.pre("save", async function (next) {
  // if (!this.code) //שינוי
  //   const last = await this.constructor.findOne().sort("-code");
  //   this.code = last ? last.code + 1 : 1;
  // }
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
  }

  next();
});

// ולידציה עם Joi
export const validUser = Joi.object({
  name: Joi.string().required().max(20),
  password: Joi.string().min(8).trim().required(),
  email: Joi.string().email(),
  phone: Joi.string().min(9).max(10),
  status: Joi.boolean().default(false)
});
//גזרתי את הפונקציה של הטוקן!!!!!!!!!!!
const User = model("users", usersSchema);
export default User;
