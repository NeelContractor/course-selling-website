import { Hono } from "hono"
import prisma from "../db"
import { sign } from "hono/jwt"
import { JWT_USER_PASSWORD } from "../config"

type Variables = {
    userId: string
}

const userRouter = new Hono<{ Variables: Variables }>()

userRouter.post("/signup", async (c) => {
    const { email, password, firstname, lastname } = await c.req.json<{
        email: string,
        password: string,
        firstname: string,
        lastname: string,
    }>();

    await prisma.user.create({
        data: {
            email,
            password,
            firstname,
            lastname
        }
    });

    c.json({
        message: "Signup succeeded"
    })
})

userRouter.post("/signin", async (c) => {
    const { email, password } = await c.req.json<{
        email: string,
        password: string,
    }>();

    const user = await prisma.user.findFirst({
        where: { email, password }
    });

    if (!user) {
        return c.json(
            { message: 'Incorrect credentials' },
            403
        )
    }

    const token = await sign(
        { id: user.id },
        JWT_USER_PASSWORD || ""
    )

    return c.json({
        token,
    })
})

userRouter.get("/purchases", async (c) => {
    const userId = c.get("userId") as string;

    const purchases = await prisma.purchase.findMany({
        where: { userId }
    });

    const purchasedCourseIds = purchases.map(p => p.courseId);

    const courseData = await prisma.course.findMany({
        where: { 
            id: {
                in: purchasedCourseIds
            } 
        }
    })

    c.json({
        purchases,
        courseData
    })
})

export default userRouter