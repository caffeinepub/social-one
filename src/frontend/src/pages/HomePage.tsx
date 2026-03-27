import { Input } from "@/components/ui/input";
import { Search, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import PostCard from "../components/PostCard";
import { useSocialStore } from "../store/socialStore";

export default function HomePage() {
  const { getHomeFeed, toggleLike, addComment, getUserById, currentUser } =
    useSocialStore();
  const [search, setSearch] = useState("");

  const posts = getHomeFeed();
  const filtered = search
    ? posts.filter(
        (p) =>
          p.content.toLowerCase().includes(search.toLowerCase()) ||
          p.hashtags.some((h) =>
            h.toLowerCase().includes(search.toLowerCase()),
          ),
      )
    : posts;

  return (
    <div>
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-3xl font-display font-bold text-foreground">
              Home
            </h1>
            <Sparkles
              className="w-6 h-6"
              style={{ color: "oklch(0.82 0.18 75)" }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Your feed from people you follow
          </p>
        </div>
        <div className="relative w-full">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "oklch(0.63 0.22 28)" }}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts and hashtags…"
            data-ocid="home.search_input"
            className="pl-10 h-11 w-full rounded-full text-sm focus-visible:ring-2 border-border"
            style={{ background: "oklch(1 0 0)" }}
          />
        </div>
      </motion.div>

      {/* Feed */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="home.empty_state"
            className="bg-card rounded-2xl p-12 text-center"
            style={{ boxShadow: "0 2px 16px 0 rgba(150,60,20,0.07)" }}
          >
            <div className="text-4xl mb-3">🌟</div>
            <p className="text-muted-foreground text-sm font-medium">
              {search
                ? "No posts match your search."
                : "Follow people to see their posts here!"}
            </p>
          </motion.div>
        )}
        {filtered.map((post, i) => (
          <PostCard
            key={post.id}
            post={post}
            author={getUserById(post.authorId)}
            currentUserId={currentUser?.id ?? null}
            getUserById={getUserById}
            onLike={toggleLike}
            onComment={addComment}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
