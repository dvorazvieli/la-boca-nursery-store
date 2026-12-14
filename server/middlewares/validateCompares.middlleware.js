import bcrypt  from "bcryptjs";// שינוי כל העמוד
import User from "../models/users.model.js";

export const passwordCompare = (req,res,next)=>
{   
    const {password} = req.body;
    const hashedPassword = req.user.password;
    bcrypt.compare(password, hashedPassword, (err, isMatch) => {
    if (err) 
    {
        console.error(err);
        next({ msg: err.message, status: 500, type: "server" });
    } 
    else if (isMatch) { console.log('סיסמאות תואמות!',password); next();} 
    else 
    {   console.log('סיסמאות אינן תואמות.'); 
        next({ msg: "password or user name is not correct", status: 400, type: "client error" });
    }
});
}

export const nameCompare = async(req,res,next)=>
{
    const {name} = req.body
    try 
    {   const user = await User.findOne({ name: new RegExp(name) });
        if (!user || user.length === 0) { return res.status(404).json({ msg: "User not found" });}
        req.user = user;
        next();
    }  
    catch (error) {next({ msg: error.message, status: 500, type: "server" });}
}
