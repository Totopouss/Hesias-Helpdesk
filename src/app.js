import express from "express";
import path from "node:path";
import indexRoutes from "./routes/index.routes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));
app.use("/", indexRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
