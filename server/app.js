import express, {json, urlencoded} from 'express';
import {urlNotFound,errorHandler} from './middlewares/errors.middlleware.js'
import cors from "cors";
import {config} from "dotenv"
import productRouter from './routers/product.router.js';
import userRouter from './routers/user.router.js';
import wishCardRouter from './routers/wishCard.router.js';
import categoryRouter from './routers/category.router.js';
import ordersRouter from './routers/order.router.js';
import { connectDB } from './config/db.js';
import {auth} from './middlewares/auth.middlleware.js';
import { tokenBack } from './middlewares/token.middlleware.js';
import { passwordCompare,nameCompare } from './middlewares/validateCompares.middlleware.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

config();
const app = express();
connectDB();

app.use(json());
app.use(urlencoded({ extended: true }));
app.use(cors());

// הגש את תיקיית uploads כקבצים סטטיים
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get("/test", (req, res) => { res.send("Server is working!")});  
app.post("/login",nameCompare,passwordCompare,tokenBack);//שינוי
app.post("/auth",auth);//שינוי

app.use('/products', productRouter);
app.use('/users', userRouter);
app.use('/wishCards', wishCardRouter);
app.use('/categories', categoryRouter);
app.use('/orders', ordersRouter);

app.use(urlNotFound);
app.use(errorHandler);

const port = 5000;
app.listen(port ,() => {console.log(`La Boca listening http://localhost:${port}`);});