import type { Notification, Post, User } from "./types";

export const MOCK_USERS: User[] = [
  {
    id: "user_alex",
    username: "alex.rivers",
    displayName: "Alex Rivers",
    bio: "Photographer & traveler exploring the world one frame at a time 📸✈️",
    avatarColor: "#6366f1",
    avatarInitials: "AR",
    followers: ["user_sarah", "user_maya", "user_james"],
    following: ["user_sarah", "user_maya"],
    isVerified: true,
  },
  {
    id: "user_sarah",
    username: "sarah.chen",
    displayName: "Sarah Chen",
    bio: "Product designer & coffee enthusiast ☕ Building beautiful things",
    avatarColor: "#ec4899",
    avatarInitials: "SC",
    followers: ["user_alex", "user_james"],
    following: ["user_alex", "user_maya", "user_james"],
  },
  {
    id: "user_maya",
    username: "maya.patel",
    displayName: "Maya Patel",
    bio: "Software engineer | Open source contributor | Rust enthusiast 🦀",
    avatarColor: "#f59e0b",
    avatarInitials: "MP",
    followers: ["user_sarah", "user_alex"],
    following: ["user_alex", "user_james"],
    isVerified: true,
  },
  {
    id: "user_james",
    username: "james.ko",
    displayName: "James Ko",
    bio: "Startup founder | Angel investor | Building the future 🚀",
    avatarColor: "#10b981",
    avatarInitials: "JK",
    followers: ["user_maya", "user_sarah"],
    following: ["user_alex"],
  },
];

export const MOCK_POSTS: Post[] = [
  {
    id: "post_1",
    authorId: "user_alex",
    content:
      "Golden hour hits different when you're standing on top of the world 🌅 Caught this shot after a 4-hour hike — totally worth every step. #Photography #Travel #GoldenHour",
    imageUrl: "/assets/generated/post-cityscape.dim_800x450.jpg",
    hashtags: ["Photography", "Travel", "GoldenHour"],
    likes: ["user_sarah", "user_maya", "user_james"],
    comments: [
      {
        id: "c1",
        authorId: "user_sarah",
        content: "This is absolutely breathtaking! 😍 Which city is this?",
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: "c2",
        authorId: "user_maya",
        content: "The colors are insane. What camera did you use?",
        createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    shares: 12,
  },
  {
    id: "post_2",
    authorId: "user_sarah",
    content:
      "Just shipped a brand new design system for our app! 🎨 Spent months obsessing over every pixel, spacing token, and color ramp. The results speak for themselves. #Design #ProductDesign #UIDesign",
    hashtags: ["Design", "ProductDesign", "UIDesign"],
    likes: ["user_alex", "user_james"],
    comments: [
      {
        id: "c3",
        authorId: "user_james",
        content:
          "This is the kind of attention to detail that separates good from great!",
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    shares: 8,
  },
  {
    id: "post_3",
    authorId: "user_maya",
    content:
      "Weekend hike complete ✅ There's something magical about being completely off the grid. No notifications, no deadlines — just trees, birds, and your own thoughts. Highly recommend. #Hiking #Nature #MentalHealth",
    imageUrl: "/assets/generated/post-nature.dim_800x450.jpg",
    hashtags: ["Hiking", "Nature", "MentalHealth"],
    likes: ["user_sarah", "user_alex", "user_james"],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    shares: 15,
  },
  {
    id: "post_4",
    authorId: "user_james",
    content:
      "3am. Coffee. Laptop. Building something new 🚀 The best hours of building happen when the world is asleep. If you've got a dream — start now, not tomorrow. #Startup #Entrepreneur #BuildInPublic",
    imageUrl: "/assets/generated/post-coffee.dim_800x450.jpg",
    hashtags: ["Startup", "Entrepreneur", "BuildInPublic"],
    likes: ["user_maya", "user_sarah"],
    comments: [
      {
        id: "c4",
        authorId: "user_alex",
        content:
          "Those late night sessions are the best! What are you building?",
        createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
    shares: 22,
  },
  {
    id: "post_5",
    authorId: "user_alex",
    content:
      "Hot take: The best travel photos are the ones you almost didn't take. Put the phone away sometimes and just… live the moment. Your memory is a better camera anyway 📷 #Photography #Mindfulness #Travel",
    hashtags: ["Photography", "Mindfulness", "Travel"],
    likes: ["user_james"],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
    shares: 5,
  },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "like",
    fromUserId: "user_sarah",
    postId: "post_1",
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: "n2",
    type: "comment",
    fromUserId: "user_maya",
    postId: "post_1",
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  },
  {
    id: "n3",
    type: "follow",
    fromUserId: "user_james",
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "n4",
    type: "share",
    fromUserId: "user_alex",
    postId: "post_2",
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
];

export const TRENDING_TOPICS = [
  { tag: "Photography", count: "2.4K posts" },
  { tag: "TechTalks", count: "1.8K posts" },
  { tag: "BuildInPublic", count: "1.2K posts" },
  { tag: "Travel", count: "987 posts" },
  { tag: "Design", count: "854 posts" },
  { tag: "MentalHealth", count: "743 posts" },
];

export const WHO_TO_FOLLOW = [
  {
    id: "user_lena",
    username: "lena.volkov",
    displayName: "Lena Volkov",
    avatarColor: "#8b5cf6",
    avatarInitials: "LV",
    bio: "UX Researcher",
  },
  {
    id: "user_noah",
    username: "noah.kim",
    displayName: "Noah Kim",
    avatarColor: "#ef4444",
    avatarInitials: "NK",
    bio: "Full-stack developer",
  },
  {
    id: "user_priya",
    username: "priya.sharma",
    displayName: "Priya Sharma",
    avatarColor: "#f97316",
    avatarInitials: "PS",
    bio: "Data scientist",
  },
];
