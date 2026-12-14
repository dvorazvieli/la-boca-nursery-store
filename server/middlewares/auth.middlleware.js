import jwt from "jsonwebtoken";
import User from "../models/users.model.js";

export const auth = async (req, res, next) => {
    const { authorization } = req.headers;
    
    if (!authorization) {
        return res.status(401).json({ msg: 'No token provided' });
    }
    
    const [, token] = authorization.split(' ');
    
    try {
        // אימות ה-token
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        console.log("Token payload:", payload);
        
        // הסרתי את הבדיקה של payload.status - לא צריך אותה!
        
        // שליפת המשתמש מהדאטהבייס לפי ה-code
        const user = await User.findOne({ code: payload.code });
        
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        
        // החזרת פרטי המשתמש (בלי הסיסמה!)
        res.json({
            name: user.name,
            email: user.email, 
            phone: user.phone,
            code: user.code,
            status: user.status // אם צריך גם את זה
        });
        
    } catch (error) {
        console.error("Auth error:", error);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ msg: 'Token has expired' });
        } else if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Invalid token' });
        }
        return res.status(401).json({ msg: 'Authentication failed', error: error.message });
    }
};