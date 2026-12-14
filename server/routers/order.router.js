import { Router } from "express";
import { addOrder, deleteOrder, getAllOrders, getOrderByCode, getOrderByNameCust, updateOrder } from "../controllers/orders.controller.js";
import {validateJoiSchema as validate} from "../middlewares/validate.middleware.js"
import Order, { validorders } from "../models/orders.model.js";
import { getCodeForOne } from "../middlewares/autoIncrement.middlleware.js";
import { setTable } from "../middlewares/autoIncrement.middlleware.js";

const router = Router();

router.get('/', getAllOrders);

// 🔧 תיקון - שינוי הסדר והוספת /search
router.get('/search', getOrderByNameCust); // 🆕 חיפוש לפי שם - צריך להיות לפני /:code

router.get('/:code', getOrderByCode); 

router.post('/',validate(validorders.add),setTable(Order),getCodeForOne, addOrder);

router.put('/:code',validate(validorders.add), updateOrder);

router.delete('/:code', deleteOrder);

export default router;