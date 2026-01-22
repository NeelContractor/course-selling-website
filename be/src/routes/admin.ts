import { Hono } from "hono";
import prisma from "../db";
import { sign } from "hono/jwt";
import { JWT_ADMIN_PASSWORD } from "../config";
import { adminMiddleware } from "../middleware/admin";

type Variables = {
    adminId: string
}

const adminRouter = new Hono<{ Variables: Variables }>()

adminRouter.post('/signup', async (c) => {
    const { email, password, firstname, lastname } = await c.req.json<{
        email: string
        password: string
        firstname: string
        lastname: string
    }>();

    await prisma.admin.create({
        data: {
            email,
            password,
            firstname,
            lastname
        }
    });

    return c.json({
        message: "Signup succeeded"
    })
})

adminRouter.post('/signin', async (c) => {
    const { email, password } = await c.req.json<{
        email: string,
        password: string
    }>();

    const admin = await prisma.admin.findFirst({
        where: {
            email,
            password
        }
    });

    if (!admin) {
        return c.json({
            message: "Incorrect credentials"
        }, 403);
    }

    const token = await sign(
        { id: admin.id },
        JWT_ADMIN_PASSWORD || ""
    );

    return c.json({
        token
    });
})

adminRouter.post("/course", adminMiddleware, async (c) => {
    const adminId = c.get('adminId');

    const { title, description, imageUrl, price } = await c.req.json<{
        title: string,
        description: string,
        imageUrl: string,
        price: number,
    }>();

    const course = await prisma.course.create({
        data: {
            title,
            description,
            imageUrl,
            price,
            creatorId: adminId,
        }
    });

    c.json({
        message: "Course created",
        courseId: course.id
    })
})

adminRouter.put("/course", adminMiddleware, async (c) => {
    const adminId = c.get("adminId");

    const { title, description, imageUrl, price, courseId } = await c.req.json<{
        title: string
        description: string
        imageUrl: string
        price: number
        courseId: number
    }>();

    const course = await prisma.course.findUnique({ where: { id: courseId.toString() } });
    if (!course || course.creatorId !== adminId) return c.json({ message: 'Not allowed' }, 403);

    const updated = await prisma.course.update({
        where: { id: courseId.toString() },
        data: { title, description, imageUrl, price }
    });

    c.json({
        message: "Course Updated",
        courseId: updated.id
    });
})

adminRouter.get("/course/bulk", adminMiddleware, async (c) => {
    const adminId = c.get("adminId");

    const courses = await prisma.course.findMany({
        where: { creatorId: adminId },
    });

    c.json({
        message: "Course Updated",
        courses
    });
})

export default adminRouter