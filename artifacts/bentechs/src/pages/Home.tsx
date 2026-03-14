import { Link } from "wouter";
import { Folder, Layers, MonitorPlay, TerminalSquare } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { useListPosts, useListCategories } from "@workspace/api-client-react";

export default function Home() {
  const { data: postsData, isLoading: isLoadingPosts } = useListPosts({ limit: 10 });
  const { data: categoriesData, isLoading: isLoadingCategories } = useListCategories();

  const featuredPosts = postsData?.posts?.filter(p => p.featured).slice(0, 3) || [];
  const latestPosts = postsData?.posts?.filter(p => !p.featured).slice(0, 6) || [];

  const icons = [TerminalSquare, MonitorPlay, Layers, Folder];

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Intro */}
        <section className="mb-16">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
            Fix it with <span className="text-primary">BenTechs</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Step-by-step guides for fixing computer errors, troubleshooting software, and mastering your system. Clear tutorials for every skill level.
          </p>
        </section>

        {/* Featured Posts */}
        {featuredPosts.length > 0 && (
          <section className="mb-20">
            <div className="flex items-center justify-between mb-8 border-b border-border pb-4">
              <h2 className="text-2xl font-display font-bold text-foreground">
                Featured
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        )}

        {/* Latest Tutorials */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8 border-b border-border pb-4">
            <h2 className="text-2xl font-display font-bold text-foreground">
              Latest Tutorials
            </h2>
            <Link href="/posts" className="text-primary hover:text-primary/80 font-medium text-sm transition-colors">
              View all →
            </Link>
          </div>
          
          {isLoadingPosts ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 bg-muted/20 animate-pulse rounded-xl border border-border"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>

        {/* Categories */}
        <section>
          <div className="flex items-center justify-between mb-8 border-b border-border pb-4">
            <h2 className="text-2xl font-display font-bold text-foreground">
              Explore Topics
            </h2>
          </div>
          
          {isLoadingCategories ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-muted/20 animate-pulse rounded-xl border border-border"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categoriesData?.categories.slice(0, 4).map((cat, idx) => {
                const Icon = icons[idx % icons.length];
                return (
                  <Link key={cat.slug} href={`/posts?category=${cat.slug}`}>
                    <div className="group bg-card border border-border rounded-xl p-6 flex items-center gap-4 cursor-pointer transition-all duration-300 hover:neon-border-cyan hover:-translate-y-1">
                      <div className="bg-secondary/10 p-3 rounded-lg text-secondary group-hover:bg-secondary group-hover:text-secondary-foreground transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-foreground group-hover:text-secondary transition-colors">
                          {cat.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">{cat.postCount} Posts</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
