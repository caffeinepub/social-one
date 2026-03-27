import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  Share2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Post, User } from "../data/types";

interface PostCardProps {
  post: Post;
  author: User | undefined;
  currentUserId: string | null;
  getUserById: (id: string) => User | undefined;
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  index: number;
}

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

// Vivid hashtag pill colors — rotated per tag
const tagPillColors = [
  { bg: "oklch(0.65 0.28 340)", text: "white" },
  { bg: "oklch(0.62 0.24 290)", text: "white" },
  { bg: "oklch(0.68 0.20 220)", text: "white" },
  { bg: "oklch(0.70 0.22 50)", text: "white" },
  { bg: "oklch(0.66 0.20 185)", text: "white" },
];

export default function PostCard({
  post,
  author,
  currentUserId,
  getUserById,
  onLike,
  onComment,
  index,
}: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [shareClicked, setShareClicked] = useState(false);
  const [likeAnim, setLikeAnim] = useState(false);

  const isLiked = currentUserId ? post.likes.includes(currentUserId) : false;

  const handleShare = () => {
    setShareClicked(true);
    setTimeout(() => setShareClicked(false), 1500);
  };

  const handleLike = () => {
    setLikeAnim(true);
    setTimeout(() => setLikeAnim(false), 350);
    onLike(post.id);
  };

  const handleComment = () => {
    if (!commentText.trim()) return;
    onComment(post.id, commentText.trim());
    setCommentText("");
  };

  if (!author) return null;

  const n = index + 1;
  const mediaAlt =
    post.hashtags.length > 0
      ? `#${post.hashtags[0]}`
      : `by ${author.displayName}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{
        y: -3,
        boxShadow:
          "0 12px 40px 0 oklch(0.65 0.28 340 / 0.18), 0 2px 8px 0 oklch(0.65 0.28 340 / 0.08)",
      }}
      data-ocid={`feed.item.${n}`}
      className="bg-card rounded-2xl overflow-hidden transition-shadow relative"
      style={{
        boxShadow:
          "0 2px 16px 0 oklch(0.65 0.28 340 / 0.07), 0 1px 4px 0 oklch(0.65 0.28 340 / 0.04)",
      }}
    >
      {/* Colorful left border accent */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.65 0.28 340), oklch(0.62 0.24 290))",
        }}
      />

      {/* Header */}
      <div className="flex items-start justify-between p-5 pb-3 pl-6">
        <div className="flex items-center gap-3">
          <Avatar
            className="w-11 h-11"
            style={{
              boxShadow:
                "0 0 0 2.5px oklch(0.65 0.28 340), 0 0 0 4px oklch(0.65 0.28 340 / 0.2)",
            }}
          >
            <AvatarFallback
              style={{ background: author.avatarColor, color: "white" }}
              className="text-sm font-bold"
            >
              {author.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-bold text-foreground">
                {author.displayName}
              </p>
              {author.isVerified && (
                <span
                  className="w-4 h-4 rounded-full flex items-center justify-center text-white font-bold"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.65 0.28 340), oklch(0.62 0.24 290))",
                    fontSize: "8px",
                    boxShadow: "0 0 6px oklch(0.65 0.28 340 / 0.5)",
                  }}
                >
                  ✓
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              @{author.username} · {timeAgo(post.createdAt)}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-ocid={`feed.item.${n}.dropdown_menu`}
              className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Copy link</DropdownMenuItem>
            <DropdownMenuItem>Report post</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Content */}
      <div className="px-6 pb-3 pl-6">
        <p className="text-sm text-foreground leading-relaxed">
          {post.content}
        </p>
        {post.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {post.hashtags.map((tag, ti) => {
              const pill = tagPillColors[ti % tagPillColors.length];
              return (
                <span
                  key={tag}
                  className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: pill.bg,
                    color: pill.text,
                    boxShadow: `0 2px 8px ${pill.bg} / 0.35)`,
                  }}
                >
                  #{tag}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Media */}
      {post.imageUrl && (
        <div className="px-5 pb-3">
          <img
            src={post.imageUrl}
            alt={mediaAlt}
            className="w-full rounded-xl object-cover"
            style={{ maxHeight: "340px" }}
            loading="lazy"
          />
        </div>
      )}

      {/* Metrics */}
      <div className="px-6 pb-2">
        <p className="text-xs text-muted-foreground">
          {post.likes.length} Likes · {post.comments.length} Comments ·{" "}
          {post.shares} Shares
        </p>
      </div>

      {/* Divider */}
      <div className="mx-5 border-t border-border" />

      {/* Actions */}
      <div className="flex items-center px-3 py-2 gap-1">
        <motion.button
          type="button"
          onClick={handleLike}
          whileTap={{ scale: 0.88 }}
          data-ocid={`feed.item.${n}.toggle`}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
            isLiked ? "" : "text-muted-foreground hover:text-foreground"
          }`}
          style={
            isLiked
              ? {
                  background: "oklch(0.96 0.06 10)",
                  color: "oklch(0.55 0.26 15)",
                  boxShadow: "0 0 12px oklch(0.65 0.28 10 / 0.25)",
                }
              : { background: "transparent" }
          }
        >
          <Heart
            className={`w-4 h-4 transition-all ${
              likeAnim ? "animate-heart-pop" : ""
            } ${isLiked ? "fill-current" : ""}`}
          />
          Like
        </motion.button>
        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          data-ocid={`feed.item.${n}.button`}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
            showComments ? "" : "text-muted-foreground hover:text-foreground"
          }`}
          style={
            showComments
              ? {
                  background: "oklch(0.94 0.06 220)",
                  color: "oklch(0.40 0.18 220)",
                }
              : {}
          }
        >
          <MessageCircle className="w-4 h-4" />
          Comment
        </button>
        <button
          type="button"
          onClick={handleShare}
          data-ocid={`feed.item.${n}.secondary_button`}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
            shareClicked ? "" : "text-muted-foreground hover:text-foreground"
          }`}
          style={
            shareClicked
              ? {
                  background: "oklch(0.94 0.07 145)",
                  color: "oklch(0.38 0.16 145)",
                }
              : {}
          }
        >
          <Share2 className="w-4 h-4" />
          {shareClicked ? "Shared!" : "Share"}
        </button>
      </div>

      {/* Comments section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mx-5 border-t border-border" />
            <div className="px-5 py-3 space-y-3">
              {post.comments.map((comment) => {
                const commentAuthor = getUserById(comment.authorId);
                if (!commentAuthor) return null;
                return (
                  <div key={comment.id} className="flex items-start gap-2">
                    <Avatar className="w-7 h-7 flex-shrink-0">
                      <AvatarFallback
                        style={{
                          background: commentAuthor.avatarColor,
                          color: "white",
                        }}
                        className="text-xs font-bold"
                      >
                        {commentAuthor.avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className="flex-1 rounded-xl px-3 py-2"
                      style={{ background: "oklch(0.96 0.015 280)" }}
                    >
                      <p className="text-xs font-bold text-foreground">
                        {commentAuthor.displayName}
                      </p>
                      <p className="text-xs text-foreground mt-0.5">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                );
              })}

              {currentUserId && (
                <div className="flex items-center gap-2">
                  <Input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleComment()}
                    placeholder="Write a comment…"
                    data-ocid={`feed.item.${n}.input`}
                    className="flex-1 h-9 text-sm rounded-xl border-border focus-visible:ring-2"
                    style={{ background: "oklch(0.97 0.015 280)" }}
                  />
                  <Button
                    onClick={handleComment}
                    size="sm"
                    data-ocid={`feed.item.${n}.submit_button`}
                    className="h-9 w-9 p-0 rounded-xl border-0 text-white"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.65 0.28 340), oklch(0.62 0.24 290))",
                      boxShadow: "0 2px 10px oklch(0.65 0.28 340 / 0.45)",
                    }}
                  >
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
