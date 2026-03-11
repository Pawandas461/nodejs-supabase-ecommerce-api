import  express  from "express";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import categoryRoute from "./routes/category.routes"
import productRoute from "./routes/product.routes"
import swaggerUi from "swagger-ui-express";
import swaggerFile from "./swagger-output.json";

const app = express();
app.use(express.json());

const logger = (req: any, res: any, next: any) => {
    console.log(`${req.method} ${req.url}`);
    // console.log(req.body);
    // console.log(req.headers);
    
    next();     
};

app.use(logger); 

app.get('/hello', (req, res) => {
    res.send('Hello!');
});

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/categories', categoryRoute);
app.use('/api/products', productRoute);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));

export default app;