import express from 'express';

/**
 * @param {express.Request} req 
 * @param {*} res 
 * @param {*} next 
 */
export const urlNotFound = (req, res, next) => 
{ next({ status: 404, type:'not found', msg: `url not found (${req.url}, method: ${req.method})` }); };

/**
 * @param {{ status?:number, type?:string, msg:string }} err 
 * @param {express.Request} req 
 * @param {*} res 
 * @param {*} next 
 */
export const errorHandler = (err, req, res, next) => {
    console.log("=== ERROR HANDLER ===");
    console.log("Error object:", err);
    console.log("Status:", err.status);
    console.log("Message:", err.msg);
    
    const error = { message: err.msg, type: err.type || 'Server Error'};
    const { status = 500 } = err;
    res.status(status).json({ error: error });
};