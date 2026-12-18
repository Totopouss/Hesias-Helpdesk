import "dotenv/config";
import http from "node:http";
import app from "./app.js";
import { initialiserSocket } from "./socket.js";

const serveur = http.createServer(app);
initialiserSocket(serveur);

serveur.listen(process.env.PORT, () => {
    console.log("Serveur lancé sur le port " + process.env.PORT);
});
