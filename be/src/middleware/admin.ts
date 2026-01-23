import type { Context, Next } from "hono";
import { verify } from "hono/jwt";
import { JWT_ADMIN_PASSWORD } from "../config";

export const adminMiddleware = async (c: Context, next: Next) => {
    const authHeader = c.req.header("Authorization");
    if (!authHeader) {
      return c.json({ message: "Unauthorized" }, 401);
    }
    const token = authHeader.split(' ')[1];
    try {
      if (!JWT_ADMIN_PASSWORD) {
        throw new Error("JWT_ADMIN_PASSWORD is missing");
      }
      const payload = await verify(token, JWT_ADMIN_PASSWORD, 'HS256');
      c.set('adminId', payload.id);
      await next()
    } catch {
      return c.json({ message: 'Invalid token' }, 401)
    }
  }