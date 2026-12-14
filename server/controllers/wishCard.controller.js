import WishCard from "../models/wishCard.model.js";

//GET
export const getAllwishCards = async (req, res, next) => 
{   try { const wishCards = await WishCard.find(); res.json(wishCards); } 
    catch (error) { next({ msg: error.message });}
};

//POST מה עם המספור?????????????
export const addwishCard = async (req, res, next) => 
{   try
    {   const newwishCard = new WishCard(req.body);
        await newwishCard.save();
        res.status(201).json(newwishCard);
    } 
    catch (error) { next({ msg: error.message }); }
};

//PUT
export const updatewishCard = async (req, res, next) => 
{   try 
    {   const { code } = req.params; //if (typeof code !== 'number'){ next({msg: "Code not correct", status:404}); }
        const wishCard1 = await WishCard.findOneAndUpdate({ code: Number(code) }, {$set: req.body,}, { new: true, runValidators: true });
        if (!wishCard1) { next({msg: "wishCard not found", status:404, type:'Not found'}); }
        else { res.json(wishCard1); }
    } 
    catch (error) { next({ msg: error.message, status: 400, type: 'validation' }); }
};

//DELETE
export const deletewishCard = async (req, res, next) => 
{   try
    {   const { code } = req.params; if (typeof code !== 'number'){ next({msg: "Code not correct", status:404}); }
        const wishCard1 = await WishCard.findByIdAndDelete(id);
        if (!wishCard1) { next({ msg: 'wishCard not found', status: 404, type: 'not found' }); }
        else { res.status(204).end(); }
    } 
    catch (error) { next({msg: error.message}); }
};