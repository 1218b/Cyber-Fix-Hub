import { Link } from "wouter";
import { format } from "date-fns";
import { Calendar, Tag } from "lucide-react";
import type { Post } from "@workspace/api-client-react";

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  // Use a fallback cyberpunk aesthetic image if none is provided
  const placeholderImages = [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop", // Microchip
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&h=600&fit=crop", // Retro PC
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=600&fit=crop", // Matrix code
  ];
  const fallbackImage = placeholderImages[post.id % placeholderImages.length];

  return (
    <Link href={`/posts/${post.slug}`} className="group block h-full">
      <article className="relative h-full flex flex-col bg-card border border-primary/20 rounded-xl overflow-hidden hover:border-secondary transition-all duration-500 box-shadow-neon-hover hover:-translate-y-2">
        
        {/* Glow effect element behind card */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        <div className="relative h-48 sm:h-56 overflow-hidden border-b border-primary/20">
          <img 
            src={post.featuredImage || fallbackImage} 
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
          />
          <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md border border-secondary text-secondary px-3 py-1 text-xs font-display font-bold uppercase tracking-wider rounded-sm box-shadow-neon-cyan flex items-center gap-1">
            <Tag className="w-3 h-3" />
            {post.categoryName}
          </div>
        </div>

        <div className="p-6 flex flex-col flex-grow relative z-10">
          <div className="flex items-center gap-2 text-muted-foreground font-mono text-xs mb-3">
            <Calendar className="w-4 h-4 text-primary" />
            <time dateTime={post.createdAt}>
              {format(new Date(post.createdAt), "MMM dd, yyyy")}
            </time>
          </div>

          <h3 className="text-xl font-display font-bold text-foreground mb-3 leading-tight group-hover:text-secondary group-hover:text-shadow-neon-cyan transition-all">
            {post.title}
          </h3>

          <p className="text-muted-foreground font-body text-base line-clamp-3 mb-6 flex-grow">
            {post.excerpt}
          </p>

          <div className="mt-auto flex items-center text-primary font-display font-bold text-sm tracking-widest uppercase">
            <span className="group-hover:mr-2 transition-all">Access File</span>
            <span className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300">
              →
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
