import { Hono } from "hono";
import { userMiddleware } from "../middleware/user";
import prisma from "../db";

type Variables = {
    userId: string
}

const courseRouter = new Hono<{ Variables: Variables }>()

courseRouter.post("/purchase", userMiddleware, async (c) => {
    try {
        const userId = c.get("userId");
        const { courseId } = await c.req.json<{
            courseId: string
        }>();

        // Check if course exists
        const course = await prisma.course.findUnique({
            where: { id: courseId }
        });

        if (!course) {
            return c.json({ message: "Course not found" }, 404);
        }

        // Check if user already purchased this course
        const existingPurchase = await prisma.purchase.findFirst({
            where: {
                userId,
                courseId
            }
        });

        if (existingPurchase) {
            return c.json({ message: "You have already purchased this course" }, 400);
        }

        // Create purchase
        await prisma.purchase.create({
            data: {
                userId,
                courseId
            }
        });

        return c.json({
            message: "You have successfully bought the course"
        }, 201);
    } catch (err) {
        console.error("Purchase error:", err);
        return c.json({ message: "Failed to purchase course" }, 500);
    }
});

courseRouter.get("/preview", async (c) => {
    try {
        const courses = await prisma.course.findMany();

        return c.json({
            courses
        });
    } catch (err) {
        console.error("Error fetching courses:", err);
        return c.json({ message: "Failed to fetch courses" }, 500);
    }
});

courseRouter.get("/:courseId", async (c) => {
    try {
        const courseId = c.req.param("courseId");
        const course = await prisma.course.findUnique({
            where: { id: courseId },
        });

        if (!course) {
            return c.json({ message: "Course not found" }, 404);
        }

        return c.json({ course });
    } catch (err) {
        console.error("Error fetching course:", err);
        return c.json({ message: "Failed to fetch course" }, 500);
    }
});

export default courseRouter;