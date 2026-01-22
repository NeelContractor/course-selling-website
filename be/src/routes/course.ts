import { Hono } from "hono";
import { userMiddleware } from "../middleware/user";
import prisma from "../db";

type Variables = {
    userId: string
}

const courseRouter = new Hono<{ Variables: Variables }>()

courseRouter.post("/purchase", userMiddleware, async (c) => {
    const userId = c.get("userId");
    const { courseId } = await c.req.json<{
        courseId: string
    }>();

    await prisma.purchase.create({
        data: {
            userId,
            courseId
        }
    })

    c.json({
        message: "You have successfully bought the course"
    })
})

courseRouter.get("/preview", async (c) => {
    const courses = await prisma.course.findMany();

    c.json({
        courses
    })
})

export default courseRouter