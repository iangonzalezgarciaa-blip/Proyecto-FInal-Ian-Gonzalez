import { z } from "zod";
export const registroSchema = z.object({
  nombre: z.string().trim().min(2).max(80),
  correo: z.string().trim().email().max(254),
  contrasena: z.string().min(12).max(128),
}).strict();
export const accesoSchema = z.object({
  correo: z.string().trim().email().max(254),
  contrasena: z.string().min(1).max(128),
}).strict();
export const googleSchema = z.object({ idToken: z.string().min(100).max(8192) }).strict();
export const proveedorSchema = z.object({
  alias: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{3,60}$/),
  nombrePublico: z.string().trim().min(2).max(100),
  descripcion: z.string().trim().max(3000).optional().default(""),
}).strict();