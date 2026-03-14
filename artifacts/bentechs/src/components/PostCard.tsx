import { Link } from "wouter";
import { format } from "date-fns";
import { Clock, Eye } from "lucide-react";
import type { Post } from "@workspace/api-client-react";

interface PostCardProps {
  post: Post;
}

const placeholderImages = [
  "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop",
  "https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=800&h=400&fit=crop",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=400&fit=crop",
  "https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=800&h=400&fit=crop",
  "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&h=400&fit=crop"
];

export function PostCard({ post }: PostCardProps) {
  const fallbackImage = placeholderImages[post.id % placeholderImages.length];

  return (
    <Link href={`/posts/${post.slug}`} className="group block h-full">
      <article className="relative h-full flex flex-col bg-card border border-border rounded-xl overflow-hidden hover:neon-border transition-all duration-300 hover:-translate-y-1">
        <div className="relative h-48 overflow-hidden bg-muted">
          <img 
            src={post.featuredImage || fallbackImage} 
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute top-4 left-4 bg-primary/20 backdrop-blur-md border border-primary text-primary-foreground px-2.5 py-1 text-xs font-semibold rounded-md shadow-[0_0_8px_rgba(168,85,247,0.4)]">
            {post.categoryName}
          </div>
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <h3 className="text-xl font-display font-bold text-foreground mb-2 leading-tight group-hover:text-primary transition-colors">
            {post.title}
          </h3>

          <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-grow">
            {post.excerpt}
          </p>

          <div className="mt-auto flex items-center justify-between text-muted-foreground text-xs font-medium">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <time dateTime={post.createdAt}>
                  {format(new Date(post.createdAt), "MMM d, yyyy")}
                </time>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime || 5} min read
              </span>
            </div>
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              {post.viewCount || 0}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
