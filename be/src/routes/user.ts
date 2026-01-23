import { Hono } from "hono"
import prisma from "../db"
import { sign } from "hono/jwt"
import { JWT_USER_PASSWORD } from "../config"

type Variables = {
    userId: string
}

const userRouter = new Hono<{ Variables: Variables }>()

userRouter.post("/signup", async (c) => {
    try {
        const body = await c.req.json<{
            email: string,
            password: string,
            firstname: string,
            lastname: string,
        }>();

        console.log("Received user signup request:", { 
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

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: body.email }
        });

        if (existingUser) {
            return c.json({
                message: "User with this email already exists"
            }, 400);
        }

        const user = await prisma.user.create({
            data: {
                email: body.email,
                password: body.password,
                firstname: body.firstname,
                lastname: body.lastname
            }
        });

        console.log("User created successfully:", user.id);

        if (!JWT_USER_PASSWORD) {
            throw new Error("JWT_USER_PASSWORD is missing");
        }

        // Generate token for immediate login
        const token = await sign(
            { id: user.id },
            JWT_USER_PASSWORD
        );

        return c.json({
            message: "Signup succeeded",
            token
        }, 201);
    } catch (err: any) {
        console.error("User signup error:", err);
        
        // Check for specific Prisma errors
        if (err.code === 'P2002') {
            return c.json({
                message: "A user with this email already exists"
            }, 400);
        }

        return c.json({
            message: err.message || "Signup failed"
        }, 400);
    }
})

userRouter.post("/signin", async (c) => {
    try {
        const body = await c.req.json<{
            email: string;
            password: string;
        }>();

        console.log("Received user signin request:", { email: body.email });

        if (!body.email || !body.password) {
            return c.json({
                message: "Email and password are required"
            }, 400);
        }

        const user = await prisma.user.findUnique({
            where: { email: body.email },
        });

        if (!user) {
            console.log("User not found");
            return c.json({ message: "Incorrect credentials" }, 404);
        }

        // TEMP (plaintext) — later replace with bcrypt
        if (user.password !== body.password) {
            console.log("Password mismatch");
            return c.json({ message: "Incorrect credentials" }, 401);
        }

        if (!JWT_USER_PASSWORD) {
            throw new Error("JWT_USER_PASSWORD is missing");
        }

        console.log("User signin successful:", user.id);

        const token = await sign(
            { id: user.id },
            JWT_USER_PASSWORD
        );

        return c.json({ token }, 200);
    } catch (err: any) {
        console.error("User signin error:", err);
        return c.json({ message: err.message || "Signin failed" }, 500);
    }
});
userRouter.get("/data", async (c) => {
    const userId = c.get("userId") as string;
    let user
    try {
        user = await prisma.user.findFirst({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                firstname: true,
                lastname: true
                // password is excluded by not including it
            }
        });
    } catch {
        return c.json({
            message: "User doesn't exist"
        }, 404)
    }

    if (!user) {
        return c.json({
            message: "User doesn't exist"
        }, 404)
    }

    return c.json({
        user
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

    return c.json({
        purchases,
        courseData
    })
})

export default userRouter