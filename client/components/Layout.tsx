import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Search, Zap, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
  activeRoute?: string;
}

export function Layout({ children, activeRoute }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-fire rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">EchoRelief</h1>
              <p className="text-xs text-muted-foreground">AI Disaster Response</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              icon={<AlertCircle className="w-4 h-4" />}
              label="Intake"
              active={activeRoute === "intake"}
            />
            <NavLink
              to="/search"
              icon={<Search className="w-4 h-4" />}
              label="Search"
              active={activeRoute === "search"}
            />
            <NavLink
              to="/workflow"
              icon={<Zap className="w-4 h-4" />}
              label="Workflow"
              active={activeRoute === "workflow"}
            />
            <NavLink
              to="/output"
              icon={<Send className="w-4 h-4" />}
              label="Deliver"
              active={activeRoute === "output"}
            />
          </nav>

          {/* Status indicator */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-xs text-muted-foreground">System Ready</span>
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden flex items-center justify-around border-t border-border px-4 py-2">
          <NavLink
            to="/"
            icon={<AlertCircle className="w-4 h-4" />}
            label="Intake"
            active={activeRoute === "intake"}
            mobile
          />
          <NavLink
            to="/search"
            icon={<Search className="w-4 h-4" />}
            label="Search"
            active={activeRoute === "search"}
            mobile
          />
          <NavLink
            to="/workflow"
            icon={<Zap className="w-4 h-4" />}
            label="Workflow"
            active={activeRoute === "workflow"}
            mobile
          />
          <NavLink
            to="/output"
            icon={<Send className="w-4 h-4" />}
            label="Deliver"
            active={activeRoute === "output"}
            mobile
          />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 container max-w-7xl mx-auto px-4 py-6 w-full">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-12">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-3 text-primary">About</h3>
              <p className="text-sm text-muted-foreground">
                EchoRelief is an AI-powered multimodal agent for rapid disaster response coordination.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-primary">Features</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Multimodal Intake</li>
                <li>Vector Memory Search</li>
                <li>Smart Workflows</li>
                <li>Decentralized Funding</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-primary">Resources</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Documentation</li>
                <li>API Reference</li>
                <li>Community</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-primary">Status</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>✓ Intake: Online</li>
                <li>✓ Search: Online</li>
                <li>✓ Workflow: Online</li>
                <li>✓ Funding: Online</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 flex items-center justify-between text-sm text-muted-foreground">
            <p>&copy; 2025 EchoRelief. Disaster Response AI Platform.</p>
            <p>Built with ❤️ for rapid response.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface NavLinkProps {
  to: string;
  icon: ReactNode;
  label: string;
  active?: boolean;
  mobile?: boolean;
}

function NavLink({ to, icon, label, active, mobile }: NavLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
        mobile ? "flex-col gap-1 px-2 py-1" : "",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-card hover:text-foreground"
      )}
    >
      {icon}
      {!mobile && <span>{label}</span>}
      {mobile && <span className="text-xs">{label}</span>}
    </Link>
  );
}
