import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDb from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import adminRouter from "./routes/adminRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js"; // ✅ New Order Route Import
import cookieParser from 'cookie-parser'; 

const app = express();
const port = process.env.PORT || 4000;
app.use(cookieParser());
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/cart", cartRouter);

app.use("/api/admin", adminRouter);

app.use("/api/user", userRouter);
app.use("/api/product/", productRouter);

app.use('/api/v1/order', orderRouter); // ✅ New Order Route Usage

app.get("/", (req, res) => {
  res.send("API Working ✅");
});

const startServer = async () => {
  try {
    await connectDb();
    connectCloudinary();

    app.listen(port, () =>
      console.log(`🚀 Server started on PORT: ${port}`)
    );
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
};

startServer();