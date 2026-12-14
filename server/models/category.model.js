import{model,Schema}from "mongoose";
import Joi from "joi";

const categorySchema = new Schema({
    code: {type:Number,unique:true},
    name: {type: String}
});

export const validcategories = {
    add: Joi.object({
        name: Joi.string().required(),
    }),
}

const category = model('categories', categorySchema);
export default category;