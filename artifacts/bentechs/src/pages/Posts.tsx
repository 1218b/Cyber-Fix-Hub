import { useSearch } from "wouter";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";
import { PostCard } from "@/components/PostCard";
import { useListPosts, useListCategories } from "@workspace/api-client-react";

export default function Posts() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);

  useEffect(() => {
    setSearchInput(initialSearch);
  }, [initialSearch]);

  const { data: postsData, isLoading: isLoadingPosts } = useListPosts({
    search: searchInput || undefined,
    category: activeCategory || undefined,
  });

  const { data: categoriesData } = useListCategories();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-10">
          <h1 className="text-4xl font-display font-bold text-foreground mb-4">
            Tutorials & Articles
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Browse our complete collection of technical guides and system architecture breakdowns.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 flex-shrink-0 space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Search
              </h2>
              <div className="relative">
                <input 
                  type="text"
                  placeholder="Keyword..." 
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full bg-card border border-border rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Categories
              </h2>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveCategory("")}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-all flex justify-between items-center ${
                    activeCategory === "" 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  <span>All Categories</span>
                </button>
                {categoriesData?.categories.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => setActiveCategory(cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-all flex justify-between items-center ${
                      activeCategory === cat.slug 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="bg-background px-2 py-0.5 rounded text-xs border border-border">{cat.postCount}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {isLoadingPosts ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-80 bg-muted/20 animate-pulse rounded-xl border border-border"></div>
                ))}
              </div>
            ) : postsData?.posts.length === 0 ? (
              <div className="py-20 text-center border border-border rounded-xl bg-card/50">
                <h3 className="text-xl font-display font-bold text-foreground mb-2">No results found</h3>
                <p className="text-muted-foreground">Try adjusting your search or category filters.</p>
                <button 
                  className="mt-6 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                  onClick={() => { setSearchInput(""); setActiveCategory(""); }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {postsData?.posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </main>
        </div>

      </div>
    </div>
  );
}
