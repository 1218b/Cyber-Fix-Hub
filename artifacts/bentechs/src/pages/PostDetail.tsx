import { useRoute, Link } from "wouter";
import ReactMarkdown from "react-markdown";
import { format } from "date-fns";
import { Clock, Eye, Calendar, ChevronLeft, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { useListPosts, useIncrementPostView } from "@workspace/api-client-react";

export default function PostDetail() {
  const [, params] = useRoute("/posts/:slug");
  const slug = params?.slug;

  const { data, isLoading } = useListPosts({ limit: 100 });
  const post = data?.posts.find((p) => p.slug === slug);
  const incrementView = useIncrementPostView();

  // Track whether we've already counted this visit (per session, per post)
  const [liveViewCount, setLiveViewCount] = useState<number | null>(null);

  useEffect(() => {
    if (!post?.id) return;

    const storageKey = `viewed_post_${post.id}`;
    const alreadyViewed = sessionStorage.getItem(storageKey);

    if (!alreadyViewed) {
      sessionStorage.setItem(storageKey, "1");
      incrementView.mutate({ id: post.id });
      setLiveViewCount((post.viewCount ?? 0) + 1);
    } else {
      setLiveViewCount(post.viewCount ?? 0);
    }
  }, [post?.id]);

  const displayViewCount = liveViewCount ?? post?.viewCount ?? 0;

  const techImages = [
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&h=800&fit=crop",
    "https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=1600&h=800&fit=crop",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&h=800&fit=crop",
    "https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=1600&h=800&fit=crop",
    "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=1600&h=800&fit=crop",
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 flex justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center text-center px-4">
        <h1 className="text-3xl font-display font-bold text-foreground mb-4">Post not found</h1>
        <p className="text-muted-foreground mb-6">The article you are looking for does not exist.</p>
        <Link href="/tutorials" className="text-primary hover:underline text-sm font-medium">
          ← Back to Tutorials
        </Link>
      </div>
    );
  }

  const fallbackImage = techImages[(post.id ?? 0) % techImages.length];
  const tags = post.tags ? post.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="min-h-screen pt-24 pb-20">
      <article className="max-w-[800px] mx-auto px-4 sm:px-6">

        {/* Back link */}
        <Link href="/tutorials" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
          <ChevronLeft className="w-4 h-4" />
          Back to Tutorials
        </Link>

        {/* Category badge */}
        <div className="mb-4">
          <Link href={`/tutorials?category=${post.categorySlug}`}>
            <span className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/30 text-primary px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-primary/20 transition-colors">
              <Tag className="w-3 h-3" />
              {post.categoryName}
            </span>
          </Link>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-5 leading-tight">
          {post.title}
        </h1>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground mb-6">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {format(new Date(post.createdAt), "MMM d, yyyy")}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {post.readTime || 5} min read
          </span>
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            {displayViewCount.toLocaleString()} {displayViewCount === 1 ? "view" : "views"}
          </span>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {tags.map((tag, i) => (
              <span key={i} className="bg-muted/40 border border-border text-muted-foreground px-2.5 py-1 rounded text-xs">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Hero Image */}
        <div className="relative w-full aspect-[2/1] rounded-xl overflow-hidden mb-10 border border-border bg-muted">
          <img
            src={post.featuredImage || fallbackImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-lg text-foreground/80 leading-relaxed mb-8 font-medium border-l-4 border-primary/40 pl-4">
            {post.excerpt}
          </p>
        )}

        {/* Markdown content */}
        <div className="prose prose-invert max-w-none mx-auto">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

      </article>
    </div>
  );
}
