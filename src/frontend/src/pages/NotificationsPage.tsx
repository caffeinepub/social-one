import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, MessageCircle, Share2, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useSocialStore } from "../store/socialStore";

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

const typeConfig = {
  like: {
    icon: Heart,
    bg: "oklch(0.96 0.05 10)",
    iconColor: "oklch(0.55 0.22 15)",
    dot: "oklch(0.60 0.22 15)",
    label: "liked your post",
  },
  comment: {
    icon: MessageCircle,
    bg: "oklch(0.95 0.05 188)",
    iconColor: "oklch(0.42 0.14 188)",
    dot: "oklch(0.50 0.16 188)",
    label: "commented on your post",
  },
  follow: {
    icon: UserPlus,
    bg: "oklch(0.95 0.05 295)",
    iconColor: "oklch(0.45 0.16 295)",
    dot: "oklch(0.52 0.18 295)",
    label: "started following you",
  },
  share: {
    icon: Share2,
    bg: "oklch(0.96 0.05 75)",
    iconColor: "oklch(0.45 0.16 75)",
    dot: "oklch(0.65 0.16 75)",
    label: "shared your post",
  },
};

export default function NotificationsPage() {
  const { notifications, getUserById, markNotificationsRead } =
    useSocialStore();

  useEffect(() => {
    const timer = setTimeout(markNotificationsRead, 1000);
    return () => clearTimeout(timer);
  }, [markNotificationsRead]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-3xl font-display font-bold text-foreground">
            Notifications
          </h1>
          {unreadCount > 0 && (
            <span
              className="px-2 py-0.5 rounded-full text-xs font-bold text-white"
              style={{
                background: "oklch(0.63 0.22 28)",
                boxShadow: "0 2px 8px oklch(0.63 0.22 28 / 0.4)",
              }}
            >
              {unreadCount} new
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Stay up to date with your activity
        </p>
      </motion.div>

      <div className="space-y-2">
        {notifications.length === 0 && (
          <div
            data-ocid="notifications.empty_state"
            className="bg-card rounded-2xl p-12 text-center"
            style={{ boxShadow: "0 2px 16px 0 rgba(150,60,20,0.07)" }}
          >
            <div className="text-4xl mb-3">🔔</div>
            <p className="text-muted-foreground text-sm font-medium">
              No notifications yet.
            </p>
          </div>
        )}
        {notifications.map((notif, i) => {
          const fromUser = getUserById(notif.fromUserId);
          if (!fromUser) return null;
          const config = typeConfig[notif.type];
          const Icon = config.icon;
          const n = i + 1;
          return (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              data-ocid={`notifications.item.${n}`}
              className={`flex items-center gap-4 p-4 rounded-2xl bg-card transition-all ${
                !notif.read ? "ring-2" : ""
              }`}
              style={{
                boxShadow: "0 2px 12px 0 rgba(150,60,20,0.06)",
                ...(!notif.read
                  ? { ringColor: "oklch(0.63 0.22 28 / 0.2)" }
                  : {}),
              }}
            >
              <div className="relative">
                <Avatar className="w-11 h-11">
                  <AvatarFallback
                    style={{ background: fromUser.avatarColor, color: "white" }}
                    className="text-sm font-bold"
                  >
                    {fromUser.avatarInitials}
                  </AvatarFallback>
                </Avatar>
                <div
                  className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: config.bg, border: "2px solid white" }}
                >
                  <Icon
                    className="w-2.5 h-2.5"
                    style={{ color: config.iconColor }}
                  />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">
                  <span className="font-bold">{fromUser.displayName}</span>{" "}
                  {config.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {timeAgo(notif.createdAt)}
                </p>
              </div>
              {!notif.read && (
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: config.dot }}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
