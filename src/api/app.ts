import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import helmet from "helmet"
import morgan from "morgan"
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware"
import { jsonApiResponseMiddleware } from "./middlewares/json-response.middleware"
import { authRouter } from "./routes/auth.routes"
import { categoryRouter } from "./routes/category.routes"
import { eventRouter } from "./routes/event.routes"
import { venueRouter } from "./routes/venue.routes"

const app = express();

app.use(morgan("dev"));
app.use(helmet());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(cookieParser());
app.use(jsonApiResponseMiddleware);
app.use(express.json());
app.use(express.urlencoded({extended: true}))

app.use("/auth", authRouter);
app.use("/events", eventRouter);
app.use("/categories", categoryRouter);
app.use("/venues", venueRouter);

app.use((req, res) => res.jsonError("Not found", 404));
app.use(errorHandlerMiddleware);

export default app;
