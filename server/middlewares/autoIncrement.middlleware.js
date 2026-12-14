export const setTable = (tableModel) => {
  return (req, res, next) => {
    console.log("setTable: setting table to:", tableModel.modelName);
    req.table = tableModel;
    next();
  };
};

export const getCodeForOne = async (req, res, next) => {   
  try {  
    console.log("getCodeForOne: req.table is:", req.table);
    const { table } = req; 
    
    if (!table) {
      console.log("ERROR: table is undefined!");
      return next({ status: 500, msg: "Table not found" });
    }
    
    const lastOne = await table.findOne().sort({ code: -1 });
    console.log("getCodeForOne: lastOne:", lastOne);
    req.body.code = lastOne ? lastOne.code + 1 : 1;
    console.log("getCodeForOne: new code:", req.body.code);
    next();
  } catch (error) { 
    console.log("getCodeForOne ERROR:", error.message);
    next({ status: 500, msg: error.message }); 
  }
};