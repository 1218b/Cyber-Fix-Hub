import { useRoute } from "wouter";
import ReactMarkdown from "react-markdown";
import { format } from "date-fns";
import { Calendar, Tag, ChevronLeft, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { useListPosts } from "@workspace/api-client-react";

export default function PostDetail() {
  const [, params] = useRoute("/posts/:slug");
  const slug = params?.slug;

  // We fetch all posts and find by slug, matching requested logic without changing backend
  const { data, isLoading } = useListPosts({ limit: 100 });
  
  const post = data?.posts.find((p) => p.slug === slug);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-secondary border-t-transparent rounded-full animate-spin mb-6"></div>
        <p className="font-mono text-xl text-secondary animate-pulse tracking-widest uppercase">Decrypting File...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex flex-col items-center justify-center text-center px-4">
        <AlertTriangle className="w-24 h-24 text-destructive mb-6" />
        <h1 className="text-4xl font-display font-black text-destructive uppercase tracking-widest mb-4 text-shadow-neon">File Not Found</h1>
        <p className="text-xl text-muted-foreground font-mono mb-8">Error 404: The requested protocol has been redacted or does not exist.</p>
        <Link href="/posts" className="inline-flex items-center gap-2 text-primary hover:text-secondary font-display font-bold uppercase tracking-widest transition-colors">
          <ChevronLeft className="w-5 h-5" /> Return to Databanks
        </Link>
      </div>
    );
  }

  /* landing page hero scenic mountain landscape - using this as a placeholder fallback */
  const fallbackImage = "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1920&h=1080&fit=crop";

  return (
    <div className="min-h-screen pt-20 pb-20 bg-background">
      {/* Hero Header */}
      <header className="relative w-full h-[50vh] min-h-[400px] border-b border-primary/30 flex items-end">
        <div className="absolute inset-0 z-0">
          <img 
            src={post.featuredImage || fallbackImage} 
            alt={post.title}
            className="w-full h-full object-cover opacity-40 grayscale-[30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12">
          <Link href="/posts" className="inline-flex items-center gap-2 text-secondary hover:text-primary font-display font-bold uppercase tracking-widest transition-colors mb-8">
            <ChevronLeft className="w-5 h-5" /> Back to Databanks
          </Link>
          
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <span className="bg-primary/20 border border-primary text-primary px-3 py-1 rounded text-sm font-display font-bold uppercase tracking-wider box-shadow-neon flex items-center gap-2">
              <Tag className="w-4 h-4" />
              {post.categoryName}
            </span>
            <span className="flex items-center gap-2 text-muted-foreground font-mono text-sm">
              <Calendar className="w-4 h-4 text-secondary" />
              <time dateTime={post.createdAt}>
                {format(new Date(post.createdAt), "MMMM dd, yyyy HH:mm:ss")}
              </time>
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-black text-foreground uppercase tracking-wider text-shadow-neon leading-tight">
            {post.title}
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Excerpt emphasis */}
        <div className="text-xl md:text-2xl font-body text-secondary/90 border-l-4 border-secondary pl-6 mb-12 italic leading-relaxed">
          {post.excerpt}
        </div>

        {/* Markdown Body */}
        <article className="prose prose-invert max-w-none">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </article>
      </main>
    </div>
  );
}
