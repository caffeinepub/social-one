import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Image, Loader2, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { User } from "../data/types";

interface CreatePostModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (content: string, imageUrl?: string) => void;
  currentUser: User | null;
}

export default function CreatePostModal({
  open,
  onClose,
  onSubmit,
  currentUser,
}: CreatePostModalProps) {
  const [content, setContent] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));
    onSubmit(content.trim(), imagePreview ?? undefined);
    setContent("");
    setImagePreview(null);
    setIsSubmitting(false);
    onClose();
  };

  const handleClose = () => {
    setContent("");
    setImagePreview(null);
    onClose();
  };

  if (!currentUser) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        data-ocid="post.dialog"
        className="sm:max-w-lg rounded-2xl p-0 overflow-hidden gap-0"
      >
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-border">
          <DialogTitle className="text-base font-bold">Create Post</DialogTitle>
        </DialogHeader>

        <div className="p-5">
          <div className="flex gap-3">
            <Avatar className="w-10 h-10 flex-shrink-0">
              <AvatarFallback
                style={{ background: currentUser.avatarColor, color: "white" }}
                className="text-sm font-bold"
              >
                {currentUser.avatarInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground mb-2">
                {currentUser.displayName}
              </p>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                data-ocid="post.textarea"
                className="min-h-[120px] resize-none border-0 bg-secondary rounded-xl text-sm focus-visible:ring-1 p-3"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
                    handleSubmit();
                }}
              />
            </div>
          </div>

          {imagePreview && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative mt-4"
            >
              <img
                src={imagePreview}
                alt="Selected preview"
                className="w-full rounded-xl object-cover max-h-48"
              />
              <button
                type="button"
                onClick={() => setImagePreview(null)}
                data-ocid="post.close_button"
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </div>

        <div className="flex items-center justify-between px-5 pb-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              data-ocid="post.upload_button"
              className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            >
              <Image className="w-5 h-5" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {content.length}/500
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClose}
              data-ocid="post.cancel_button"
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!content.trim() || isSubmitting}
              data-ocid="post.submit_button"
              className="rounded-xl px-5"
              style={{ background: "oklch(0.76 0.2 152)", color: "white" }}
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Post"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
