import express from "express";
import path from "node:path";
import cookieParser from "cookie-parser";
import indexRoutes from "./routes/index.routes.js";
import { notFound, errorHandler } from "./middleware/error.js";
import { loadUser } from "./middleware/auth.js";
import authroutes from "./routes/auth.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));
app.use(express.urlencoded({ extended: false}));
app.use(cookieParser());
app.use(loadUser);
app.use("/", indexRoutes);
app.use("/", authroutes);
app.use("/tickets", ticketRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
