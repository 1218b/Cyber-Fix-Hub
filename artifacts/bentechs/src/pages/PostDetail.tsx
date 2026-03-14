import { useRoute } from "wouter";
import ReactMarkdown from "react-markdown";
import { format } from "date-fns";
import { Clock, Eye, Calendar } from "lucide-react";
import { useEffect } from "react";
import { useListPosts, useIncrementPostView } from "@workspace/api-client-react";

export default function PostDetail() {
  const [, params] = useRoute("/posts/:slug");
  const slug = params?.slug;

  const { data, isLoading } = useListPosts({ limit: 100 });
  const post = data?.posts.find((p) => p.slug === slug);
  const incrementView = useIncrementPostView();

  useEffect(() => {
    if (post?.id) {
      incrementView.mutate({ id: post.id });
    }
  }, [post?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 flex justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center text-center px-4">
        <h1 className="text-3xl font-display font-bold text-foreground mb-4">Post not found</h1>
        <p className="text-muted-foreground">The article you are looking for does not exist.</p>
      </div>
    );
  }

  const fallbackImage = "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&h=800&fit=crop";
  const tags = post.tags ? post.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <div className="min-h-screen pt-24 pb-20">
      <article className="max-w-[800px] mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="inline-block mb-6 bg-primary/10 border border-primary/30 text-primary px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
            {post.categoryName}
          </div>
          
          <h1 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-6 leading-tight">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground font-medium">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {format(new Date(post.createdAt), "MMM d, yyyy")}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {post.readTime || 5} min read
            </span>
            <span className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              {post.viewCount || 0} views
            </span>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
              {tags.map((tag, i) => (
                <span key={i} className="bg-muted/50 border border-border text-foreground px-2.5 py-1 rounded text-xs">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Hero Image */}
        <div className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden mb-12 border border-border bg-muted">
          <img 
            src={post.featuredImage || fallbackImage} 
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div className="prose prose-invert max-w-none mx-auto">
          {post.excerpt && (
            <p className="text-xl text-foreground/90 leading-relaxed mb-10 font-medium">
              {post.excerpt}
            </p>
          )}
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

      </article>
    </div>
  );
}
