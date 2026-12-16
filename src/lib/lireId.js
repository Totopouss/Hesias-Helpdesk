import { idSchema } from "../schemas/ticket.schema.js";
import { erreurHttp } from "./httpError.js";

export function lireId(param, message = "Ticket introuvable") {
  const result = idSchema.safeParse(param);
  if (!result.success) {
    throw erreurHttp(404, message);
  }
  return result.data;
}
