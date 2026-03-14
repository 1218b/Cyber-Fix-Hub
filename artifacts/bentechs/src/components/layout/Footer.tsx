import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">

          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-3 mb-3">
              <img
                src={`${import.meta.env.BASE_URL}bentechs-logo.png`}
                alt="BenTechs"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Your go-to resource for fixing computer problems, software guides, and system tweaks — written in plain language.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/tutorials" className="hover:text-primary transition-colors">Tutorials</Link></li>
              <li><Link href="/tutorials?category=windows-fixes" className="hover:text-primary transition-colors">Windows Fixes</Link></li>
              <li><Link href="/tutorials?category=software-tutorials" className="hover:text-primary transition-colors">Software Tutorials</Link></li>
              <li><Link href="/tutorials?category=system-tweaks" className="hover:text-primary transition-colors">System Tweaks</Link></li>
              <li><Link href="/tutorials?category=troubleshooting" className="hover:text-primary transition-colors">Troubleshooting</Link></li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">About</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/admin" className="hover:text-primary transition-colors">Admin Panel</Link></li>
            </ul>
            <p className="text-xs text-muted-foreground/60 mt-6">
              Tutorials are written to be beginner-friendly. Always back up your system before making changes.
            </p>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} BenTechs. All rights reserved.</span>
          <span className="text-xs text-muted-foreground/50">Built for curious minds who fix things.</span>
        </div>
      </div>
    </footer>
  );
}
