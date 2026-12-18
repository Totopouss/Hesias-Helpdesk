import { Server } from "socket.io";
import { parseCookie } from "cookie";
import { trouverUtilisateurParToken } from "./middleware/auth.js";
import { trouverTicket } from "./services/ticket.service.js";
import { idSchema } from "./schemas/ticket.schema.js";
import { definirIo } from "./lib/notifier.js";

export function initialiserSocket(serveurHttp) {
  const io = new Server(serveurHttp);
  definirIo(io);

  io.use(async (socket, next) => {
    const cookies = parseCookie(socket.handshake.headers.cookie ?? "");
    const user = await trouverUtilisateurParToken(cookies.token);

    if (!user) {
      return next(new Error("Authentification requise"));
    }

    socket.user = user;
    next();
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.user;

    socket.join(`user:${id}`);
    if (role === "TECH" || role === "ADMIN") {
      socket.join("techniciens");
    }

    socket.on("ticket:rejoindre", async (ticketId) => {
      const result = idSchema.safeParse(ticketId);
      if (!result.success) {
        return;
      }

      const ticket = await trouverTicket(result.data, socket.user);
      if (ticket) {
        socket.join(`ticket:${ticket.id}`);
      }
    });
  });

  return io;
}
