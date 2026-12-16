import { z } from "zod";

export const changerRoleSchema = z.object({
  role: z.enum(["USER", "TECH", "ADMIN"], "Rôle invalide"),
});
