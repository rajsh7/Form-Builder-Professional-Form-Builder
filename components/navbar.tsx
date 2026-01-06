// components/navbar.tsx
"use client";

import { UserButton } from "@clerk/nextjs";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { MobileNav } from "@/components/mobile-nav";
import { useUser } from "@clerk/nextjs";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Settings,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", param: "overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard", param: "forms", label: "Forms", icon: FileText },
  { href: "/dashboard", param: "analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard", param: "settings", label: "Settings", icon: Settings },
];

export function Navbar() {
  const { user } = useUser();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "overview";
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (param: string) => {
    if (pathname !== "/dashboard") return false;
    if (param === "overview" && !searchParams.get("tab")) return true;
    return currentTab === param;
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isScrolled
          ? "bg-background/80 backdrop-blur-xl border-b shadow-sm"
          : "bg-background/50 backdrop-blur-sm"
      )}
    >
      {/* Animated gradient line at top */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: isScrolled ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Left Section - Logo & Mobile Nav */}
          <div className="flex items-center gap-4">
            <MobileNav
              user={{
                email: user?.primaryEmailAddress?.emailAddress,
                name: user?.fullName,
              }}
            />

            {/* Animated Logo */}
            <Link href="/dashboard" className="flex items-center gap-2 group">
              <motion.div
                className="relative"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-primary to-violet-600 flex items-center justify-center shadow-lg shadow-primary/25"
                  whileHover={{
                    boxShadow: "0 8px 30px rgba(var(--primary), 0.4)",
                  }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-xl opacity-50"
                    style={{
                      background:
                        "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3) 0%, transparent 50%)",
                    }}
                  />
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Zap className="h-5 w-5 text-white" />
                  </motion.div>
                  <motion.div
                    className="absolute -top-1 -right-1"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Sparkles className="h-3 w-3 text-yellow-400" />
                  </motion.div>
                </motion.div>
              </motion.div>

              <motion.div
                className="hidden sm:flex flex-col"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <motion.span
                  className="font-bold text-lg bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text"
                  whileHover={{ scale: 1.02 }}
                >
                  Form
                  <span className="text-primary">Builder</span>
                </motion.span>
                <motion.span
                  className="text-[10px] text-muted-foreground -mt-1 tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  Build • Collect • Analyze
                </motion.span>
              </motion.div>
            </Link>
          </div>

          {/* Center Section - Navigation Links (Desktop) */}
          <div className="hidden lg:flex items-center">
            <motion.div
              className="flex items-center gap-1 p-1.5 rounded-2xl bg-muted/50"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {navItems.map((item, index) => {
                const active = isActive(item.param);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.param}
                    href={item.param === "overview" ? "/dashboard" : `/dashboard?tab=${item.param}`}
                  >
                    <motion.div
                      className={cn(
                        "relative px-4 py-2 rounded-xl text-sm font-medium transition-colors",
                        active
                          ? "text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      onHoverStart={() => setHoveredItem(item.param)}
                      onHoverEnd={() => setHoveredItem(null)}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index + 0.3 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {/* Hover Background */}
                      <AnimatePresence>
                        {hoveredItem === item.param && !active && (
                          <motion.div
                            className="absolute inset-0 bg-muted rounded-xl"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.15 }}
                            layoutId="navHover"
                          />
                        )}
                      </AnimatePresence>

                      {/* Active Background */}
                      {active && (
                        <motion.div
                          className="absolute inset-0 bg-primary/10 rounded-xl"
                          layoutId="navActive"
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 35,
                          }}
                        />
                      )}

                      {/* Content */}
                      <span className="relative z-10 flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>

                      {/* Active Indicator Dot */}
                      {active && (
                        <motion.div
                          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.1 }}
                        />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </motion.div>
          </div>

          {/* Right Section - Actions */}
          <motion.div
            className="flex items-center gap-2 md:gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative"
            >
              <ThemeSwitcher />
            </motion.div>

            <div className="hidden md:flex items-center gap-3">
              <motion.div
                className="h-8 w-px bg-border"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.5 }}
              />

              <motion.div
                className="flex items-center gap-3"
                whileHover={{ scale: 1.02 }}
              >
                {user && (
                  <motion.div
                    className="hidden xl:flex flex-col items-end"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                  >
                    <span className="text-sm font-medium truncate max-w-[150px]">
                      {user.fullName || "User"}
                    </span>
                    <span className="text-xs text-muted-foreground truncate max-w-[150px]">
                      {user.primaryEmailAddress?.emailAddress}
                    </span>
                  </motion.div>
                )}

                <motion.div
                  className="relative"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/30 to-violet-500/30 blur-md"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <UserButton
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        avatarBox:
                          "h-9 w-9 ring-2 ring-primary/20 ring-offset-2 ring-offset-background",
                      },
                    }}
                  />
                </motion.div>
              </motion.div>
            </div>

            <motion.div
              className="md:hidden"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <UserButton afterSignOutUrl="/" />
            </motion.div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isScrolled && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0, scaleX: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>
    </motion.nav>
  );
}