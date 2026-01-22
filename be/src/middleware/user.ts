import type { Context, Next } from "hono";
import { verify } from "hono/jwt";
import { JWT_USER_PASSWORD } from "../config";

export const userMiddleware = async (c: Context, next: Next) => {
    const authHeader = c.req.header("authorization");
    if (!authHeader) {
      return c.json({ message: "Unauthorized" }, 401);
    }
    const token = authHeader.split(' ')[1];
    try {
      const payload = await verify(token, JWT_USER_PASSWORD || "", 'HS256');
      c.set('userId', payload.id);
      await next()
    } catch {
      return c.json({ message: 'Invalid token' }, 401)
    }
  }