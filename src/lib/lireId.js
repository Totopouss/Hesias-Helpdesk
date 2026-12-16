import { idSchema } from "../schemas/ticket.schema.js";
import { erreurHttp } from "./httpError.js";

export function lireId(param) {
  const result = idSchema.safeParse(param);
  if (!result.success) {
    throw erreurHttp(404, "Ticket introuvable");
  }
  return result.data;
}
