import { Link, useLocation } from "wouter";
import { Search, Menu, X, TerminalSquare } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/Button";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/posts?search=${encodeURIComponent(searchQuery)}`);
      setIsMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: "DATABANKS", path: "/posts" },
    { name: "SYSTEM_ADMIN", path: "/admin" },
  ];

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-lg border-b border-primary/30 box-shadow-neon transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-3 group">
              <img 
                src={`${import.meta.env.BASE_URL}bentechs-logo.png`} 
                alt="BenTechs Logo" 
                className="h-12 w-auto object-contain drop-shadow-[0_0_8px_hsl(var(--primary))]"
              />
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <nav className="flex space-x-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.path} 
                  href={link.path}
                  className={`text-sm font-display font-bold uppercase tracking-widest transition-colors ${
                    location === link.path 
                      ? "text-primary text-shadow-neon" 
                      : "text-foreground hover:text-secondary hover:text-shadow-neon-cyan"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Query Database..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 bg-card/50 border border-primary/30 rounded-full py-2 pl-10 pr-4 text-sm font-body focus:outline-none focus:border-secondary focus:box-shadow-neon-cyan transition-all placeholder:text-muted-foreground/50 text-foreground"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-primary" />
              <button type="submit" className="hidden">Search</button>
            </form>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-primary hover:text-secondary transition-colors"
            >
              {isMobileMenuOpen ? <X className="h-8 w-8" /> : <Menu className="h-8 w-8" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-card border-b border-primary/30 animate-in slide-in-from-top-2">
          <div className="px-4 pt-2 pb-6 space-y-4">
            <form onSubmit={handleSearch} className="relative mt-4">
              <input
                type="text"
                placeholder="Query Database..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-background border border-primary/30 rounded-lg py-3 pl-10 pr-4 text-sm font-body focus:outline-none focus:border-secondary"
              />
              <Search className="absolute left-3 top-3.5 h-5 w-5 text-primary" />
            </form>
            
            <nav className="flex flex-col space-y-2 mt-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.path} 
                  href={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-3 text-base font-display font-bold uppercase tracking-widest text-foreground hover:bg-primary/10 hover:text-primary rounded-md transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
