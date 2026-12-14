import{model,Schema}from "mongoose";
import Joi from "joi";

const productSchema = new Schema
({
    code: {type:Number,unique:true},
    name: {type: String},
    image: {type: String},
    cost: {type: Number},
    category: {type: String},
    stock: {type: Number}
});

export const validProducts = {
    add: Joi.object({
        name: Joi.string().required(),
        cost: Joi.number().required(),
        category: Joi.string().required(),
        stock: Joi.number().required()
    }),
    update: Joi.object({
        name: Joi.string().optional(),
        cost: Joi.number().optional(),
        category: Joi.string().optional(),
        stock: Joi.number().optional()
    })
}

const Product = model('products', productSchema);
export default Product;