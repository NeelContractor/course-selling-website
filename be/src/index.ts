import { Hono } from 'hono'
import { cors } from "hono/cors";
import userRouter from './routes/user';
import adminRouter from './routes/admin';
import courseRouter from './routes/course';

const app = new Hono()
app.use('/api/v1/*', cors())

app.route("/api/v1/user", userRouter);
app.route("/api/v1/admin", adminRouter);
app.route("/api/v1/course", courseRouter);

app.get('/test', (c) => {
  return c.text('Hello Hono!')
})

export default app