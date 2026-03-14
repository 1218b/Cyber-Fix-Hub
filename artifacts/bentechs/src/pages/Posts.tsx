import { useSearch } from "wouter";
import { Database, Filter, Search } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PostCard } from "@/components/PostCard";
import { useListPosts, useListCategories } from "@workspace/api-client-react";

export default function Posts() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);

  // Sync state with URL if it changes from outside (e.g. navbar search)
  useEffect(() => {
    setSearchInput(initialSearch);
  }, [initialSearch]);

  const { data: postsData, isLoading: isLoadingPosts } = useListPosts({
    search: searchInput || undefined,
    category: activeCategory || undefined,
  });

  const { data: categoriesData } = useListCategories();

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="mb-12 border-b-2 border-primary/20 pb-6 flex items-end gap-4">
          <Database className="w-12 h-12 text-primary" />
          <div>
            <h1 className="text-4xl font-display font-black text-foreground uppercase tracking-widest text-shadow-neon">
              Central <span className="text-primary">Databanks</span>
            </h1>
            <p className="text-muted-foreground font-mono mt-2">Accessing all verified protocols and fixes.</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          {/* Sidebar / Filters */}
          <aside className="lg:w-1/4 flex-shrink-0 space-y-8">
            <div className="bg-card border border-primary/20 rounded-xl p-6 box-shadow-neon">
              <h2 className="text-xl font-display font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                <Search className="w-5 h-5 text-secondary" /> Search
              </h2>
              <div className="space-y-4">
                <Input 
                  placeholder="Keyword..." 
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
            </div>

            <div className="bg-card border border-primary/20 rounded-xl p-6 box-shadow-neon">
              <h2 className="text-xl font-display font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                <Filter className="w-5 h-5 text-secondary" /> Modules
              </h2>
              <div className="space-y-2 flex flex-col">
                <button
                  onClick={() => setActiveCategory("")}
                  className={`text-left px-4 py-3 rounded-lg font-display uppercase tracking-wider transition-all ${
                    activeCategory === "" 
                      ? "bg-secondary text-secondary-foreground font-bold box-shadow-neon-cyan" 
                      : "text-foreground hover:bg-primary/10 hover:text-primary"
                  }`}
                >
                  [ ALL_MODULES ]
                </button>
                {categoriesData?.categories.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => setActiveCategory(cat.slug)}
                    className={`text-left px-4 py-3 rounded-lg font-display uppercase tracking-wider transition-all flex justify-between items-center ${
                      activeCategory === cat.slug 
                        ? "bg-secondary text-secondary-foreground font-bold box-shadow-neon-cyan" 
                        : "text-foreground hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono text-xs opacity-60">({cat.postCount})</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Post Grid */}
          <main className="lg:w-3/4">
            {isLoadingPosts ? (
              <div className="flex flex-col items-center justify-center py-32 h-full border-2 border-dashed border-primary/20 rounded-xl">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-6"></div>
                <p className="font-mono text-xl text-primary animate-pulse tracking-widest uppercase">Querying Databanks...</p>
              </div>
            ) : postsData?.posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 bg-card/50 border border-destructive/30 rounded-xl text-center px-4">
                <Database className="w-20 h-20 text-destructive mb-6 opacity-50" />
                <h3 className="text-2xl font-display font-bold text-destructive uppercase tracking-widest mb-2">No Records Found</h3>
                <p className="text-muted-foreground font-mono">The requested data does not exist in the mainframe.</p>
                <Button 
                  variant="outline" 
                  className="mt-8"
                  onClick={() => { setSearchInput(""); setActiveCategory(""); }}
                >
                  Reset Parameters
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-6 font-mono text-sm text-secondary">
                  FOUND {postsData?.total || 0} RECORDS MATCHING PARAMETERS
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {postsData?.posts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
