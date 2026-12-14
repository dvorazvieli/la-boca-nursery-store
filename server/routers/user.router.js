import { Router } from "express";
import { addUser, deleteUser, getAllUsers, getUserByCode,getUsersByName, updateUser} from "../controllers/users.controller.js";
import {validateJoiSchema as validate} from "../middlewares/validate.middleware.js"
import User, { validUser } from "../models/users.model.js";
import { getCodeForOne, setTable } from "../middlewares/autoIncrement.middlleware.js";



const router=Router();


router.get('/', getAllUsers);

router.get('/byName/:name', getUsersByName);

router.get('/byCode/:code', getUserByCode);

router.post('/', validate(validUser),setTable(User),getCodeForOne, addUser);//שינוי

router.put('/:code',validate(validUser), updateUser);

router.delete('/:code', deleteUser);

export default router;