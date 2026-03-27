import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bell,
  Compass,
  Home,
  LogOut,
  Plus,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import type { User as UserType } from "../data/types";

type Page = "home" | "explore" | "notifications" | "profile";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  currentUser: UserType | null;
  unreadCount: number;
  onPostClick: () => void;
  onLogout: () => void;
}

const navItems: Array<{ id: Page; label: string; icon: LucideIcon }> = [
  { id: "home", label: "Home", icon: Home },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Profile", icon: User },
];

export default function Sidebar({
  currentPage,
  onNavigate,
  currentUser,
  unreadCount,
  onPostClick,
  onLogout,
}: SidebarProps) {
  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 flex flex-col py-6 px-4 z-20"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.20 0.14 290) 0%, oklch(0.17 0.12 275) 50%, oklch(0.18 0.10 265) 100%)",
        boxShadow: "4px 0 32px 0 oklch(0.20 0.14 290 / 0.4)",
      }}
    >
      {/* Branding */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.65 0.28 340), oklch(0.62 0.24 290))",
            boxShadow: "0 0 20px oklch(0.65 0.28 340 / 0.55)",
          }}
        >
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <span
          className="font-display font-bold text-xl tracking-tight"
          style={{
            background:
              "linear-gradient(90deg, oklch(0.92 0.06 340), oklch(0.88 0.08 270))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Social One
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <motion.button
              type="button"
              key={item.id}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate(item.id)}
              data-ocid={`nav.${item.id}.link`}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative overflow-hidden ${
                isActive ? "text-white" : "text-white/60 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl"
                  style={{
                    background:
                      "linear-gradient(90deg, oklch(0.65 0.28 340), oklch(0.62 0.24 290 / 0.8))",
                    boxShadow:
                      "0 0 16px oklch(0.65 0.28 340 / 0.5), inset 0 1px 0 oklch(1 0 0 / 0.15)",
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              {!isActive && (
                <div
                  className="absolute inset-0 rounded-xl opacity-0 hover:opacity-100 transition-opacity"
                  style={{ background: "oklch(1 0 0 / 0.08)" }}
                />
              )}
              <span className="relative z-10 flex items-center gap-3 w-full">
                <Icon
                  className="w-5 h-5 flex-shrink-0"
                  style={
                    isActive
                      ? { filter: "drop-shadow(0 0 8px oklch(1 0 0 / 0.6))" }
                      : {}
                  }
                />
                {item.label}
                {item.id === "notifications" && unreadCount > 0 && (
                  <Badge
                    className="ml-auto text-white text-xs px-1.5 py-0 h-5 font-bold border-0"
                    style={{
                      background: "oklch(0.72 0.22 50)",
                      color: "white",
                      boxShadow: "0 0 10px oklch(0.72 0.22 50 / 0.7)",
                    }}
                  >
                    {unreadCount}
                  </Badge>
                )}
              </span>
            </motion.button>
          );
        })}
      </nav>

      {/* Post button */}
      <motion.div
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="mb-6"
      >
        <Button
          onClick={onPostClick}
          data-ocid="post.open_modal_button"
          className="w-full py-3 rounded-xl font-bold text-sm gap-2 text-white border-0"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.65 0.28 340), oklch(0.60 0.26 310))",
            boxShadow: "0 4px 20px oklch(0.65 0.28 340 / 0.55)",
          }}
        >
          <Plus className="w-4 h-4" />
          New Post
        </Button>
      </motion.div>

      {/* User block */}
      {currentUser && (
        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1"
          style={{ background: "oklch(1 0 0 / 0.08)" }}
        >
          <Avatar
            className="w-9 h-9 flex-shrink-0"
            style={{
              boxShadow: "0 0 0 2px oklch(0.65 0.28 340)",
            }}
          >
            <AvatarFallback
              style={{ background: currentUser.avatarColor, color: "white" }}
              className="text-xs font-bold"
            >
              {currentUser.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate text-white">
              {currentUser.displayName}
            </p>
            <p
              className="text-xs truncate"
              style={{ color: "oklch(0.70 0.08 290)" }}
            >
              @{currentUser.username}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            data-ocid="nav.logout.button"
            className="p-1.5 rounded-lg transition-colors hover:text-white"
            style={{ color: "oklch(0.60 0.08 290)" }}
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Settings */}
      <button
        type="button"
        onClick={() => {}}
        data-ocid="nav.settings.link"
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium mt-1 transition-colors hover:text-white"
        style={{ color: "oklch(0.55 0.06 290)" }}
      >
        <Settings className="w-4 h-4" />
        Settings
      </button>

      {/* Made by */}
      <p
        className="text-center text-xs mt-3 px-2 font-semibold"
        style={{ color: "oklch(0.50 0.08 290)" }}
      >
        Made by KUNAL MOTWANI
      </p>
    </aside>
  );
}
