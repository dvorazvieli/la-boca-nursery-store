import jwt from "jsonwebtoken";// שינוי כל העמוד

export const tokenBack=(req, res, next)=> 
{   try
    {   const payload = { code: req.user.code, status: req.user.status};
        const token = jwt.sign(payload, process.env.JWT_SECRET,{expiresIn: '1d'});
        res.json({ message: 'Login successful', token: token });
    }
        catch(err) { next({ msg: err.message, status: 500, type: "server" }); }
};