import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Search, Wrench, Cpu, Terminal, Monitor, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PostCard } from "@/components/PostCard";
import { useListPosts } from "@workspace/api-client-react";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  
  const { data: postsData, isLoading } = useListPosts({ limit: 6 });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/posts?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const categories = [
    { name: "Windows Fixes", icon: <Monitor className="w-10 h-10 mb-4 text-secondary" />, slug: "windows-fixes" },
    { name: "Software Tutorials", icon: <Terminal className="w-10 h-10 mb-4 text-primary" />, slug: "software-tutorials" },
    { name: "System Tweaks", icon: <Cpu className="w-10 h-10 mb-4 text-accent" />, slug: "system-tweaks" },
    { name: "Troubleshooting", icon: <Wrench className="w-10 h-10 mb-4 text-destructive" />, slug: "troubleshooting" },
  ];

  const featuredPosts = postsData?.posts?.filter(p => p.featured).slice(0, 3) || [];
  const latestPosts = postsData?.posts?.filter(p => !p.featured).slice(0, 3) || [];

  return (
    <div className="min-h-screen pt-20">
      {/* HERO SECTION */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden border-b border-primary/20">
        {/* Background dark grid and glow */}
        <div className="absolute inset-0 bg-background z-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(320_100%_55%/0.15),transparent_70%)] z-0" />
        
        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          <img 
            src={`${import.meta.env.BASE_URL}bentechs-logo.png`} 
            alt="BenTechs Logo" 
            className="w-full max-w-2xl mx-auto mb-8 drop-shadow-[0_0_30px_hsl(var(--primary)/0.6)] animate-pulse"
            style={{ animationDuration: '3s' }}
          />
          
          <h1 className="text-4xl md:text-6xl font-display font-black text-foreground uppercase tracking-[0.2em] mb-6 text-shadow-neon">
            Override the <span className="text-secondary text-shadow-neon-cyan">System</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground font-mono max-w-3xl mx-auto mb-12">
            Solving computer anomalies. Bypassing software limits. Executing step-by-step tech guides for maximum optimization.
          </p>

          <form onSubmit={handleSearch} className="w-full max-w-2xl relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary via-secondary to-accent rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-background rounded-lg border-2 border-primary/50 overflow-hidden">
              <Search className="absolute left-4 h-6 w-6 text-primary" />
              <input
                type="text"
                placeholder="SEARCH_DATABANKS_FOR_FIXES..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent py-4 pl-14 pr-32 text-lg font-mono text-foreground focus:outline-none placeholder:text-muted-foreground/60"
              />
              <Button type="submit" className="absolute right-1 top-1 bottom-1 px-8 rounded-md bg-primary hover:bg-secondary text-primary-foreground">
                EXECUTE
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="py-20 bg-card/50 relative border-b border-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-10">
            <Zap className="w-8 h-8 text-secondary" />
            <h2 className="text-3xl font-display font-bold text-foreground text-shadow-neon-cyan uppercase tracking-widest">
              System Modules
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link key={cat.slug} href={`/posts?category=${cat.slug}`}>
                <div className="group bg-background border-2 border-muted rounded-xl p-8 flex flex-col items-center text-center cursor-pointer transition-all duration-300 hover:border-secondary box-shadow-neon-cyan-hover hover:-translate-y-2">
                  {cat.icon}
                  <h3 className="text-xl font-display font-bold text-foreground group-hover:text-secondary transition-colors uppercase tracking-wider">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED POSTS */}
      {featuredPosts.length > 0 && (
        <section className="py-20 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-display font-bold text-primary text-shadow-neon uppercase tracking-widest border-b-2 border-primary/30 pb-2 inline-block">
                Priority Directives
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LATEST POSTS */}
      <section className="py-20 bg-card/30 relative border-t border-primary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-display font-bold text-foreground uppercase tracking-widest">
              Latest Protocols
            </h2>
            <Link href="/posts">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          
          {isLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
              <p className="font-mono text-primary animate-pulse uppercase tracking-widest">Decrypting Files...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {latestPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
