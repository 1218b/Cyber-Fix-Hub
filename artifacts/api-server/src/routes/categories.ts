import { Router, type IRouter } from "express";
import { db, categoriesTable, postsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/categories", async (_req, res) => {
  try {
    const results = await db
      .select({
        id: categoriesTable.id,
        name: categoriesTable.name,
        slug: categoriesTable.slug,
        description: categoriesTable.description,
        postCount: count(postsTable.id),
      })
      .from(categoriesTable)
      .leftJoin(postsTable, eq(postsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.id);

    res.json({
      categories: results.map((c) => ({
        ...c,
        description: c.description ?? null,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
