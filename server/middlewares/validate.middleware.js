export const validateJoiSchema = 
function (joiSchema)
{
    return (req, res, next) =>
    {
        console.log("=== VALIDATION START ===");
        console.log("req.body:", req.body);
        
        const { value, error } = joiSchema.validate(req.body);
        
        if(error) {
            console.log("❌ VALIDATION ERROR:", error.message);
            next({status: 400, type:'validate', msg: error.message}); 
        }
        else { 
            console.log("✅ VALIDATION PASSED");
            req.body = value;  
            next(); 
        }
    };   
};