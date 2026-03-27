import { Input } from "@/components/ui/input";
import { Compass, Search, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import PostCard from "../components/PostCard";
import { TRENDING_TOPICS } from "../data/mockData";
import { useSocialStore } from "../store/socialStore";

interface ExplorePageProps {
  initialTag?: string | null;
  onTagChange?: (tag: string | null) => void;
}

// Vivid filter pill colors
const tagColors = [
  { active: "oklch(0.65 0.28 340)", glow: "oklch(0.65 0.28 340 / 0.45)" },
  { active: "oklch(0.66 0.20 185)", glow: "oklch(0.66 0.20 185 / 0.45)" },
  { active: "oklch(0.62 0.24 290)", glow: "oklch(0.62 0.24 290 / 0.45)" },
  { active: "oklch(0.68 0.22 50)", glow: "oklch(0.68 0.22 50 / 0.45)" },
  { active: "oklch(0.60 0.22 15)", glow: "oklch(0.60 0.22 15 / 0.45)" },
  { active: "oklch(0.58 0.18 145)", glow: "oklch(0.58 0.18 145 / 0.45)" },
];

export default function ExplorePage({
  initialTag,
  onTagChange,
}: ExplorePageProps) {
  const { getExplorePosts, toggleLike, addComment, getUserById, currentUser } =
    useSocialStore();
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(initialTag ?? null);

  useEffect(() => {
    if (initialTag !== undefined) {
      setActiveTag(initialTag);
    }
  }, [initialTag]);

  const handleTagClick = (tag: string | null) => {
    setActiveTag(tag);
    onTagChange?.(tag);
  };

  const posts = getExplorePosts();
  const filtered = posts.filter((p) => {
    const matchSearch =
      !search ||
      p.content.toLowerCase().includes(search.toLowerCase()) ||
      p.hashtags.some((h) => h.toLowerCase().includes(search.toLowerCase()));
    const matchTag = !activeTag || p.hashtags.includes(activeTag);
    return matchSearch && matchTag;
  });

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-display font-bold text-foreground">
            Explore
          </h1>
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.65 0.28 340), oklch(0.62 0.24 290))",
              boxShadow: "0 0 16px oklch(0.65 0.28 340 / 0.4)",
            }}
          >
            <Compass className="w-5 h-5 text-white" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Discover posts from across Social One
        </p>

        {/* Search bar */}
        <div className="relative w-full">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "oklch(0.65 0.28 340)" }}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts, hashtags, topics…"
            data-ocid="explore.search_input"
            className="pl-11 pr-10 h-12 w-full rounded-2xl text-sm border-2 transition-all"
            style={{
              background: "oklch(1 0 0)",
              borderColor: search
                ? "oklch(0.65 0.28 340)"
                : "oklch(0.90 0.02 280)",
              boxShadow: search
                ? "0 0 0 3px oklch(0.65 0.28 340 / 0.15)"
                : "none",
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Tag filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => handleTagClick(null)}
          data-ocid="explore.tab"
          className="px-4 py-1.5 rounded-full text-xs font-bold transition-all"
          style={
            activeTag === null
              ? {
                  background:
                    "linear-gradient(135deg, oklch(0.65 0.28 340), oklch(0.62 0.24 290))",
                  color: "white",
                  boxShadow: "0 3px 12px oklch(0.65 0.28 340 / 0.45)",
                }
              : {
                  background: "oklch(1 0 0)",
                  color: "oklch(0.45 0.06 280)",
                  border: "1.5px solid oklch(0.88 0.02 280)",
                }
          }
        >
          ✦ All
        </motion.button>
        {TRENDING_TOPICS.map((t, i) => {
          const scheme = tagColors[i % tagColors.length];
          const isActive = activeTag === t.tag;
          return (
            <motion.button
              type="button"
              key={t.tag}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleTagClick(isActive ? null : t.tag)}
              data-ocid="explore.tab"
              className="px-4 py-1.5 rounded-full text-xs font-bold transition-all"
              style={
                isActive
                  ? {
                      background: scheme.active,
                      color: "white",
                      boxShadow: `0 3px 12px ${scheme.glow}`,
                    }
                  : {
                      background: "oklch(1 0 0)",
                      color: "oklch(0.45 0.06 280)",
                      border: "1.5px solid oklch(0.88 0.02 280)",
                    }
              }
            >
              #{t.tag}
            </motion.button>
          );
        })}
      </div>

      {/* Results count */}
      {(search || activeTag) && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-muted-foreground mb-4 font-semibold"
        >
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          {activeTag ? ` for #${activeTag}` : ""}
          {search ? ` matching "${search}"` : ""}
        </motion.p>
      )}

      <div className="space-y-4">
        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="explore.empty_state"
            className="bg-card rounded-2xl p-12 text-center"
            style={{
              boxShadow: "0 2px 16px 0 oklch(0.65 0.28 340 / 0.06)",
            }}
          >
            <div className="text-5xl mb-3">🔍</div>
            <p className="font-display font-bold text-foreground mb-1">
              Nothing found
            </p>
            <p className="text-muted-foreground text-sm">
              Try a different search or tag filter.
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
