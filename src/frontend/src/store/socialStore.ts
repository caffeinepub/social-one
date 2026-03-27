import { useCallback, useEffect, useState } from "react";
import { MOCK_NOTIFICATIONS, MOCK_POSTS, MOCK_USERS } from "../data/mockData";
import type { Comment, Notification, Post, User } from "../data/types";

const STORAGE_KEY = "social_buzz_data";

interface SocialData {
  users: User[];
  posts: Post[];
  notifications: Notification[];
  currentUserId: string | null;
}

function loadFromStorage(): SocialData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SocialData;
  } catch {}
  return {
    users: MOCK_USERS,
    posts: MOCK_POSTS,
    notifications: MOCK_NOTIFICATIONS,
    currentUserId: null,
  };
}

function saveToStorage(data: SocialData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

let globalData: SocialData = loadFromStorage();
let listeners: Array<() => void> = [];

function notify(): void {
  for (const l of listeners) l();
}

function setData(updater: (prev: SocialData) => SocialData): void {
  globalData = updater(globalData);
  saveToStorage(globalData);
  notify();
}

export function useSocialStore() {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const listener = () => forceUpdate((n) => n + 1);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  const currentUser = globalData.currentUserId
    ? (globalData.users.find((u) => u.id === globalData.currentUserId) ?? null)
    : null;

  const setCurrentUser = useCallback((userId: string | null) => {
    setData((prev) => ({ ...prev, currentUserId: userId }));
  }, []);

  const createPost = useCallback((content: string, imageUrl?: string) => {
    if (!globalData.currentUserId) return;
    const hashtags = (content.match(/#(\w+)/g) ?? []).map((h) => h.slice(1));
    const newPost: Post = {
      id: `post_${Date.now()}`,
      authorId: globalData.currentUserId,
      content,
      imageUrl,
      hashtags,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
      shares: 0,
    };
    setData((prev) => ({ ...prev, posts: [newPost, ...prev.posts] }));
  }, []);

  const toggleLike = useCallback((postId: string) => {
    if (!globalData.currentUserId) return;
    const uid = globalData.currentUserId;
    setData((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const liked = p.likes.includes(uid);
        return {
          ...p,
          likes: liked ? p.likes.filter((l) => l !== uid) : [...p.likes, uid],
        };
      }),
    }));
  }, []);

  const addComment = useCallback((postId: string, content: string) => {
    if (!globalData.currentUserId) return;
    const comment: Comment = {
      id: `c_${Date.now()}`,
      authorId: globalData.currentUserId,
      content,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, comment] } : p,
      ),
    }));
  }, []);

  const followUser = useCallback((targetId: string) => {
    if (!globalData.currentUserId || globalData.currentUserId === targetId)
      return;
    const uid = globalData.currentUserId;
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id === uid)
          return {
            ...u,
            following: u.following.includes(targetId)
              ? u.following.filter((f) => f !== targetId)
              : [...u.following, targetId],
          };
        if (u.id === targetId)
          return {
            ...u,
            followers: u.followers.includes(uid)
              ? u.followers.filter((f) => f !== uid)
              : [...u.followers, uid],
          };
        return u;
      }),
    }));
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, "displayName" | "bio">>) => {
      if (!globalData.currentUserId) return;
      const uid = globalData.currentUserId;
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === uid ? { ...u, ...updates } : u)),
      }));
    },
    [],
  );

  const markNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const getUserById = useCallback(
    (id: string) => globalData.users.find((u) => u.id === id),
    [],
  );

  const getHomeFeed = useCallback(() => {
    if (!currentUser) return [...globalData.posts];
    return globalData.posts
      .filter(
        (p) =>
          p.authorId === currentUser.id ||
          currentUser.following.includes(p.authorId),
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [currentUser]);

  const getExplorePosts = useCallback(
    () =>
      [...globalData.posts].sort(
        (a, b) => b.likes.length + b.shares - (a.likes.length + a.shares),
      ),
    [],
  );

  const getUserPosts = useCallback(
    (userId: string) =>
      globalData.posts
        .filter((p) => p.authorId === userId)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [],
  );

  const unreadCount = globalData.notifications.filter((n) => !n.read).length;

  return {
    users: globalData.users,
    posts: globalData.posts,
    notifications: globalData.notifications,
    currentUser,
    setCurrentUser,
    createPost,
    toggleLike,
    addComment,
    followUser,
    updateProfile,
    markNotificationsRead,
    getUserById,
    getHomeFeed,
    getExplorePosts,
    getUserPosts,
    unreadCount,
  };
}
