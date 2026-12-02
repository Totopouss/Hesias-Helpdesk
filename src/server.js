import "dotenv/config";
import express from "express";

const app = express();

app.get("/", (req, res) => {
    res.send("Hesias Helpdesk");
});

app.listen(process.env.PORT, () => {
    console.log("Serveur lancé sur le port " + process.env.PORT);
});
