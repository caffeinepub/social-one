import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Edit3, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import PostCard from "../components/PostCard";
import { useSocialStore } from "../store/socialStore";

interface ProfilePageProps {
  profileUserId?: string;
}

export default function ProfilePage({ profileUserId }: ProfilePageProps) {
  const {
    currentUser,
    getUserById,
    getUserPosts,
    followUser,
    updateProfile,
    toggleLike,
    addComment,
  } = useSocialStore();

  const targetId = profileUserId ?? currentUser?.id;
  const profileUser = targetId ? getUserById(targetId) : null;
  const isOwnProfile = currentUser?.id === targetId;
  const isFollowing = currentUser?.following.includes(targetId ?? "") ?? false;

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profileUser?.displayName ?? "");
  const [editBio, setEditBio] = useState(profileUser?.bio ?? "");

  const posts = targetId ? getUserPosts(targetId) : [];

  const handleSave = () => {
    updateProfile({ displayName: editName, bio: editBio });
    setEditing(false);
  };

  if (!profileUser) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">User not found.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Profile card with gradient banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl overflow-hidden mb-6"
        data-ocid="profile.card"
        style={{ boxShadow: "0 2px 16px 0 rgba(150,60,20,0.08)" }}
      >
        {/* Banner */}
        <div
          className="h-24 w-full"
          style={{
            background: `linear-gradient(135deg, ${profileUser.avatarColor}, oklch(0.63 0.22 28), oklch(0.82 0.18 75))`,
            opacity: 0.85,
          }}
        />
        <div className="px-6 pb-6">
          {/* Avatar overlapping banner */}
          <div className="-mt-8 mb-4">
            <Avatar
              className="w-16 h-16 ring-4 ring-white"
              style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.12)" }}
            >
              <AvatarFallback
                style={{ background: profileUser.avatarColor, color: "white" }}
                className="text-xl font-bold"
              >
                {profileUser.avatarInitials}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="space-y-2">
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    data-ocid="profile.input"
                    className="h-9 text-sm"
                    placeholder="Display name"
                  />
                  <Textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    data-ocid="profile.textarea"
                    className="text-sm resize-none min-h-[72px]"
                    placeholder="Bio"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleSave}
                      data-ocid="profile.save_button"
                      className="rounded-xl gap-1 border-0 text-white"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.63 0.22 28), oklch(0.68 0.20 5))",
                        boxShadow: "0 2px 8px oklch(0.63 0.22 28 / 0.35)",
                      }}
                    >
                      <Check className="w-3.5 h-3.5" /> Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditing(false)}
                      data-ocid="profile.cancel_button"
                      className="rounded-xl gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h2 className="text-xl font-display font-bold text-foreground">
                      {profileUser.displayName}
                    </h2>
                    {profileUser.isVerified && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold"
                        style={{
                          background:
                            "linear-gradient(135deg, oklch(0.63 0.22 28), oklch(0.68 0.20 5))",
                          fontSize: "10px",
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    @{profileUser.username}
                  </p>
                  {profileUser.bio && (
                    <p className="text-sm text-foreground mb-4">
                      {profileUser.bio}
                    </p>
                  )}
                  <div className="flex items-center gap-5 text-sm">
                    <div className="text-center">
                      <p className="font-bold text-foreground text-base">
                        {profileUser.following.length}
                      </p>
                      <p className="text-xs text-muted-foreground">Following</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-foreground text-base">
                        {profileUser.followers.length}
                      </p>
                      <p className="text-xs text-muted-foreground">Followers</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-foreground text-base">
                        {posts.length}
                      </p>
                      <p className="text-xs text-muted-foreground">Posts</p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {!editing && (
              <div className="flex-shrink-0">
                {isOwnProfile ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditName(profileUser.displayName);
                      setEditBio(profileUser.bio);
                      setEditing(true);
                    }}
                    data-ocid="profile.edit_button"
                    className="rounded-xl gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                  </Button>
                ) : (
                  currentUser && (
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Button
                        size="sm"
                        onClick={() => followUser(profileUser.id)}
                        data-ocid="profile.primary_button"
                        className="rounded-xl border-0"
                        style={
                          isFollowing
                            ? {
                                background: "oklch(0.94 0.025 50)",
                                color: "oklch(0.45 0.08 30)",
                                border: "1.5px solid oklch(0.88 0.04 50)",
                              }
                            : {
                                background:
                                  "linear-gradient(135deg, oklch(0.63 0.22 28), oklch(0.68 0.20 5))",
                                color: "white",
                                boxShadow:
                                  "0 2px 10px oklch(0.63 0.22 28 / 0.4)",
                              }
                        }
                      >
                        {isFollowing ? "Following" : "Follow"}
                      </Button>
                    </motion.div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Posts */}
      <div className="mb-4">
        <h3 className="font-display font-bold text-foreground text-xl">
          Posts
        </h3>
      </div>
      <div className="space-y-4">
        {posts.length === 0 && (
          <div
            data-ocid="profile.empty_state"
            className="bg-card rounded-2xl p-12 text-center"
            style={{ boxShadow: "0 2px 16px 0 rgba(150,60,20,0.07)" }}
          >
            <div className="text-4xl mb-3">📝</div>
            <p className="text-muted-foreground text-sm font-medium">
              No posts yet.
            </p>
          </div>
        )}
        {posts.map((post, i) => (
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
