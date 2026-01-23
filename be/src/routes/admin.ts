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
    try {
        const body = await c.req.json<{
            email: string
            password: string
            firstname: string
            lastname: string
        }>();

        console.log("Received signup request:", { 
            email: body.email, 
            firstname: body.firstname,
            lastname: body.lastname,
            hasPassword: !!body.password 
        });

        // Validate required fields
        if (!body.email || !body.password || !body.firstname || !body.lastname) {
            return c.json({
                message: "All fields are required"
            }, 400);
        }

        // Check if admin already exists
        const existingAdmin = await prisma.admin.findFirst({
            where: { email: body.email }
        });

        if (existingAdmin) {
            return c.json({
                message: "Admin with this email already exists"
            }, 400);
        }

        const admin = await prisma.admin.create({
            data: {
                email: body.email,
                password: body.password,
                firstname: body.firstname,
                lastname: body.lastname
            }
        });

        console.log("Admin created successfully:", admin.id);

        if (!JWT_ADMIN_PASSWORD) {
            throw new Error("JWT_ADMIN_PASSWORD is missing");
        }

        // Generate token for immediate login
        const token = await sign(
            { id: admin.id },
            JWT_ADMIN_PASSWORD
        );

        return c.json({
            message: "Signup succeeded",
            token
        }, 201);
    } catch (err: any) {
        console.error("Admin signup error:", err);
        
        // Check for specific Prisma errors
        if (err.code === 'P2002') {
            return c.json({
                message: "An admin with this email already exists"
            }, 400);
        }

        return c.json({
            message: err.message || "Signup failed"
        }, 400);
    }
})

adminRouter.post('/signin', async (c) => {
    try {
        const body = await c.req.json<{
            email: string,
            password: string
        }>();

        console.log("Received signin request:", { email: body.email });

        if (!body.email || !body.password) {
            return c.json({
                message: "Email and password are required"
            }, 400);
        }

        const admin = await prisma.admin.findUnique({
            where: { email: body.email }
        });

        if (!admin) {
            console.log("Admin not found");
            return c.json({
                message: "Incorrect credentials"
            }, 404);
        }

        // TODO: ideally password should be hashed, and hence you cant compare the user provided password and the database password
        if (admin.password !== body.password) {
            console.log("Password mismatch");
            return c.json({
                message: "Incorrect credentials"
            }, 401);
        }

        if (!JWT_ADMIN_PASSWORD) {
            throw new Error("JWT_ADMIN_PASSWORD is missing");
        }
        
        console.log("Admin signin successful:", admin.id);

        const token = await sign(
            { id: admin.id },
            JWT_ADMIN_PASSWORD
        );

        return c.json({
            token
        }, 200);
    } catch (err: any) {
        console.error("Admin signin error:", err);
        return c.json({
            message: err.message || "Signin failed"
        }, 500);
    }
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

    return c.json({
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

    return c.json({
        message: "Course Updated",
        courseId: updated.id
    });
})

adminRouter.delete("/course/:courseId", adminMiddleware, async (c) => {
    const adminId = c.get("adminId");
    const courseId = c.req.param("courseId");

    const course = await prisma.course.findUnique({
        where: { id: courseId }
      });
    
      if (!course || course.creatorId !== adminId) {
        return c.json({ message: "Not allowed" }, 403);
      }
    
      await prisma.course.delete({
        where: { id: courseId }
      });
    
      return c.json({ message: "Course deleted" });
})

adminRouter.get("/course/bulk", adminMiddleware, async (c) => {
    const adminId = c.get("adminId");

    const courses = await prisma.course.findMany({
        where: { creatorId: adminId },
    });

    return c.json({
        message: "Course Updated",
        courses
    });
})

export default adminRouter