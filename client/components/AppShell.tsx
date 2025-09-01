import { NavLink, Outlet, useInRouterContext } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, PieChart, Settings } from "lucide-react";

export default function AppShell() {
  return (
    <div className="min-h-screen w-full bg-[radial-gradient(1000px_500px_at_50%_-200px,theme(colors.primary.DEFAULT)/18%,transparent_65%)]">
      <div className="w-full">
        <Header />
        <main
          className="px-4 pt-2"
          style={{ paddingBottom: "calc(72px + env(safe-area-inset-bottom))" }}
        >
          <Outlet />
        </main>
        <TabBar />
      </div>
    </div>
  );
}

function Header() {
  return (
    <header
      className="sticky top-0 z-30 border-b border-white/10 bg-background/70 backdrop-blur-xl"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src="https://cdn.builder.io/api/v1/image/assets%2Fd075bf360db64ebd89eaa0413d999d8a%2F7794774a50984201afc3301d1b2f02cf?format=webp&width=800"
            alt="App logo"
            className="h-9 w-9 rounded-2xl object-cover shadow-sm"
          />
          <div>
            <div className="text-[11px] text-muted-foreground leading-none">Personal Wallet</div>
            <div className="text-[15px] font-semibold leading-none tracking-tight">Wallet</div>
          </div>
        </div>
        <div className="text-[11px] text-muted-foreground">iOS-style</div>
      </div>
    </header>
  );
}

function TabBar() {
  const inRouter = useInRouterContext();
  const linkBase =
    "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] text-muted-foreground transition-colors";
  const active = "text-primary";
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/70 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex w-full items-center px-4">
        {inRouter ? (
          <>
            <NavLink to="/" end className={({ isActive }) => cn(linkBase, isActive && active)}>
              <Home className="h-5 w-5" />
              <span>Home</span>
            </NavLink>
            <NavLink to="/analytics" className={({ isActive }) => cn(linkBase, isActive && active)}>
              <PieChart className="h-5 w-5" />
              <span>Analytics</span>
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => cn(linkBase, isActive && active)}>
              <Settings className="h-5 w-5" />
              <span>Settings</span>
            </NavLink>
          </>
        ) : (
          <>
            <a className={linkBase} href="/"><Home className="h-5 w-5" /><span>Home</span></a>
            <a className={linkBase} href="/analytics"><PieChart className="h-5 w-5" /><span>Analytics</span></a>
            <a className={linkBase} href="/settings"><Settings className="h-5 w-5" /><span>Settings</span></a>
          </>
        )}
      </div>
    </nav>
  );
}
