import { Link } from "wouter";
import { Terminal } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t border-primary/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <Terminal className="w-8 h-8 text-primary" />
            <span className="text-2xl font-display font-bold text-foreground tracking-widest uppercase text-shadow-neon">
              BenTechs
            </span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 font-display text-sm tracking-wider text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">ROOT_DIR</Link>
            <Link href="/posts" className="hover:text-secondary transition-colors">ARCHIVES</Link>
            <Link href="/admin" className="hover:text-destructive transition-colors">SYS_ADMIN</Link>
          </div>
          
          <div className="text-muted-foreground font-mono text-sm">
            © {new Date().getFullYear()} BenTechs. SECURE_CONNECTION.
          </div>
        </div>
      </div>
    </footer>
  );
}
