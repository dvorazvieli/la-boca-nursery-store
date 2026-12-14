import multer from "multer";
import path from "path";

// הגדרת איפה לשמור את הקבצים
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // התיקייה שבה יישמרו הקבצים
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname)); 
  }
});

export const upload = multer({ storage });
