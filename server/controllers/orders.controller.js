import Orders from "../models/orders.model.js";

//GET
export const getAllOrders = async (req, res, next) =>
{   try{ const orders = await Orders.find();   res.json(orders); }
    catch(error) { next({ msg: error.message }); }
}

export const getOrderByCode = async (req, res, next) =>
{   try
    {   const { code } = req.params;
        const order = await Orders.findOne({ code: Number(code) });
        if (!order) { next({msg: "Order not found", status:404, type:'Not found'}); }
        res.json(order);
    }
    catch(error){ next({msg: error.message}); }
}

export const getOrderByNameCust = async (req, res, next) =>
{   const { custName } = req.query;
    try
    {
        const ordersByName = await Orders.find({ custName: new RegExp(custName, 'i') }).sort({pay: -1});
        if (!ordersByName) { next({msg: "Order not found", status:404, type:'Not found'}); }
        res.json(ordersByName);
    }
    catch(error)
    { next({msg: error.message}); }
}

//POST
export const addOrder = async (req, res, next) => 
{   try 
    {
        const newOrder = new Orders(req.body);
        await newOrder.save();
        res.status(201).json(newOrder);
    } 
    catch (error) { next({ msg: error.message, status: 400, type: 'validation' }); }
};

//PUT
export const updateOrder = async (req, res, next) => {
    try 
    {
        const { code } = req.params;
        const order = await Orders.findOneAndUpdate(
            { code: Number(code) }, 
            {$set: req.body}, 
            { new: true, runValidators: true }
        );
        if (!order) { next({msg: "Order not found", status: 404, type:'Not found'}); }
        else { res.json(order); } // 🔧 תיקון - היה כתוב product
    }   
    catch (error) { next({msg: error.message}); }
};

//DELETE
export const deleteOrder = async (req, res, next) => {
    try 
    {
        const { code } = req.params;
        const order = await Orders.findOneAndDelete({ code: Number(code) }); // 🔧 תיקון - היה Product
        if (!order) { next({ msg: 'Order not found', status: 404, type: 'not found' });}
        else { res.status(204).end();}
    } 
    catch (error) { next({ msg: error.message }); }
};