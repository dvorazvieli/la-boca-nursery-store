import mongoose, { model, Schema } from "mongoose";
import Joi from "joi";

const orderSchema = new Schema({
    code: { type: Number, unique: true },
    pay: { type: Number },
    address: { type: String },
    status: { type: String, default: 'ממתינה' }, // 🔧 שינוי מBoolean לString
    productsInOrder: [{ 
        code: { type: Number }, 
        amount: { type: Number } 
    }],
    wishCard: { type: mongoose.Schema.Types.ObjectId, ref: 'wishCards' },
    text: { type: String },
    customerId: { type: Number },
    custName: { type: String },
    phone: { type: String }, // ✨ חדש
    email: { type: String }  // ✨ חדש
}, {
    timestamps: true // ✨ מוסיף createdAt ו-updatedAt אוטומטית
});

export const validorders = {
    add: Joi.object({
        pay: Joi.number().min(0), // ✨ הוספה
        address: Joi.string().required(), // ✨ חובה
        status: Joi.string().valid('ממתינה', 'בטיפול', 'נשלחה', 'הושלמה', 'בוטלה'), // ✨ הוספה
        productsInOrder: Joi.array().items(
            Joi.object({
                code: Joi.number().required(),
                amount: Joi.number().min(1).required()
            })
        ).min(1).required(), // ✨ לפחות מוצר אחד
        text: Joi.string().allow('').default('ללא הערות'), // ✨ שיפור
        customerId: Joi.number().min(0), // ✨ אפשר 0 למשתמש אורח
        custName: Joi.string().required(),
        phone: Joi.string().required(), // ✨ חדש
        email: Joi.string().email().allow('') // ✨ חדש - אימייל אופציונלי
    })
};

const Order = model('orders', orderSchema);
export default Order;