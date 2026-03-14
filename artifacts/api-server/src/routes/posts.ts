import { Router, type IRouter } from "express";
import { db, postsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, or, desc, count, sql } from "drizzle-orm";
import {
  CreatePostBody,
  UpdatePostBody,
  ListPostsQueryParams,
  GetPostParams,
  UpdatePostParams,
  DeletePostParams,
  IncrementPostViewParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function calcReadTime(content: string, steps: string): number {
  let words = content.trim().split(/\s+/).length;
  try {
    const parsed = JSON.parse(steps);
    if (Array.isArray(parsed)) {
      for (const step of parsed) {
        words += (step.title || "").split(/\s+/).length;
        words += (step.explanation || "").split(/\s+/).length;
      }
    }
  } catch {}
  return Math.max(1, Math.ceil(words / 200));
}

function mapPost(p: any) {
  return {
    ...p,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
    updatedAt: p.updatedAt instanceof Date ? p.updatedAt.toISOString() : p.updatedAt,
    featuredImage: p.featuredImage ?? null,
    tags: p.tags ?? "",
    viewCount: p.viewCount ?? 0,
    readTime: p.readTime ?? 0,
    steps: p.steps ?? "[]",
  };
}

const POST_SELECT = {
  id: postsTable.id,
  title: postsTable.title,
  slug: postsTable.slug,
  excerpt: postsTable.excerpt,
  content: postsTable.content,
  steps: postsTable.steps,
  categoryId: postsTable.categoryId,
  categoryName: categoriesTable.name,
  categorySlug: categoriesTable.slug,
  featuredImage: postsTable.featuredImage,
  featured: postsTable.featured,
  published: postsTable.published,
  viewCount: postsTable.viewCount,
  readTime: postsTable.readTime,
  tags: postsTable.tags,
  createdAt: postsTable.createdAt,
  updatedAt: postsTable.updatedAt,
};

router.get("/posts", async (req, res) => {
  try {
    const query = ListPostsQueryParams.parse(req.query);
    const limit = query.limit ?? 20;
    const offset = query.offset ?? 0;

    const conditions: any[] = [];
    if (query.category) {
      const cat = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.slug, query.category))
        .limit(1);
      if (cat.length > 0) {
        conditions.push(eq(postsTable.categoryId, cat[0].id));
      }
    }
    if (query.search) {
      conditions.push(
        or(
          ilike(postsTable.title, `%${query.search}%`),
          ilike(postsTable.excerpt, `%${query.search}%`),
          ilike(postsTable.content, `%${query.search}%`)
        )
      );
    }
    if (query.featured !== undefined) {
      conditions.push(eq(postsTable.featured, query.featured));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [posts, totalResult] = await Promise.all([
      db
        .select(POST_SELECT)
        .from(postsTable)
        .innerJoin(categoriesTable, eq(postsTable.categoryId, categoriesTable.id))
        .where(whereClause)
        .orderBy(desc(postsTable.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: count() })
        .from(postsTable)
        .innerJoin(categoriesTable, eq(postsTable.categoryId, categoriesTable.id))
        .where(whereClause),
    ]);

    res.json({ posts: posts.map(mapPost), total: totalResult[0].count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/posts", async (req, res) => {
  try {
    const body = CreatePostBody.parse(req.body);
    const slug = slugify(body.title) + "-" + Date.now();
    const steps = body.steps ?? "[]";
    const readTime = body.readTime ?? calcReadTime(body.content, steps);

    const [post] = await db
      .insert(postsTable)
      .values({
        title: body.title,
        slug,
        excerpt: body.excerpt,
        content: body.content,
        steps,
        categoryId: body.categoryId,
        featuredImage: body.featuredImage ?? null,
        featured: body.featured ?? false,
        published: body.published ?? true,
        readTime,
        tags: body.tags ?? "",
      })
      .returning();

    const cat = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, post.categoryId))
      .limit(1);

    res.status(201).json(mapPost({ ...post, categoryName: cat[0]?.name ?? "", categorySlug: cat[0]?.slug ?? "" }));
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.get("/posts/:id", async (req, res) => {
  try {
    const { id } = GetPostParams.parse(req.params);
    const posts = await db
      .select(POST_SELECT)
      .from(postsTable)
      .innerJoin(categoriesTable, eq(postsTable.categoryId, categoriesTable.id))
      .where(eq(postsTable.id, id))
      .limit(1);

    if (posts.length === 0) {
      res.status(404).json({ error: "Post not found" });
      return;
    }
    res.json(mapPost(posts[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/posts/:id/view", async (req, res) => {
  try {
    const { id } = IncrementPostViewParams.parse(req.params);
    await db
      .update(postsTable)
      .set({ viewCount: sql`${postsTable.viewCount} + 1` })
      .where(eq(postsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/posts/:id", async (req, res) => {
  try {
    const { id } = UpdatePostParams.parse(req.params);
    const body = UpdatePostBody.parse(req.body);

    const updates: any = { updatedAt: new Date() };
    if (body.title !== undefined) updates.title = body.title;
    if (body.excerpt !== undefined) updates.excerpt = body.excerpt;
    if (body.content !== undefined) updates.content = body.content;
    if (body.steps !== undefined) updates.steps = body.steps;
    if (body.categoryId !== undefined) updates.categoryId = body.categoryId;
    if (body.featuredImage !== undefined) updates.featuredImage = body.featuredImage;
    if (body.featured !== undefined) updates.featured = body.featured;
    if (body.published !== undefined) updates.published = body.published;
    if (body.tags !== undefined) updates.tags = body.tags;

    const currentContent = updates.content;
    const currentSteps = updates.steps;
    if (!body.readTime && (currentContent !== undefined || currentSteps !== undefined)) {
      const existingPosts = await db.select().from(postsTable).where(eq(postsTable.id, id)).limit(1);
      if (existingPosts.length > 0) {
        updates.readTime = calcReadTime(
          currentContent ?? existingPosts[0].content,
          currentSteps ?? existingPosts[0].steps
        );
      }
    }
    if (body.readTime !== undefined) updates.readTime = body.readTime;

    const [updated] = await db
      .update(postsTable)
      .set(updates)
      .where(eq(postsTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const cat = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, updated.categoryId))
      .limit(1);

    res.json(mapPost({ ...updated, categoryName: cat[0]?.name ?? "", categorySlug: cat[0]?.slug ?? "" }));
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.delete("/posts/:id", async (req, res) => {
  try {
    const { id } = DeletePostParams.parse(req.params);
    await db.delete(postsTable).where(eq(postsTable.id, id));
    res.json({ success: true, message: "Post deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
