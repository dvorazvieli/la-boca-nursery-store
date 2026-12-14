import { Router } from "express";
import { addwishCard, deletewishCard, getAllwishCards, updatewishCard } from "../controllers/wishCard.controller.js";
import {validateJoiSchema as validate} from "../middlewares/validate.middleware.js"
import wishCard, { validwishCards } from "../models/wishCard.model.js";
import { getCodeForOne } from "../middlewares/autoIncrement.middlleware.js";
import { setTable } from "../middlewares/autoIncrement.middlleware.js";

const router=Router();


router.get('/', getAllwishCards);

router.post('/',validate(validwishCards.add),setTable(wishCard),getCodeForOne, addwishCard);

router.put('/:code',validate(validwishCards.add), updatewishCard);

router.delete('/:code', deletewishCard);

export default router;