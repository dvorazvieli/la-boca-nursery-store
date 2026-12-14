import{model,Schema}from "mongoose";
import Joi from "joi";

const wishCardSchema = new Schema
({
    code: {type: Number,unique: true},
    name: {type: String},
    image:{type: String}
});

export const validwishCards = {
    add: Joi.object({
        name: Joi.string().required(),
        image: Joi.string().required()
    }),
}

const wishCard = model('wishCards', wishCardSchema);
export default wishCard;