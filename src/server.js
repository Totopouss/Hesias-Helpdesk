import "dotenv/config";
import express from "express";
import path from "node:path";

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));

app.get("/", (req, res) => {
    res.render("home", {nom: "Thomas"});
});

app.listen(process.env.PORT, () => {
    console.log("Serveur lancé sur le port " + process.env.PORT);
});
