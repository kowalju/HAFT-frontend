import type { Pattern } from "./types/pattern";
import type { Post } from "./types/post";
import type { Group } from "./types/group";
import type { Comment } from "./types/comment";

export const pattern: Pattern[] = [
  { id: 1, imageUrl: "/kitty.jpg", title: "Wzór 1", author: "Ala" },
  { id: 2, imageUrl: "/kitty.jpg", title: "Wzór 2", author: "Ola" },
  { id: 3, imageUrl: "/kitty.jpg", title: "Wzór 3", author: "Ela" },
  { id: 4, imageUrl: "/kitty.jpg", title: "Wzór 4", author: "Fela" },
];

export const posts: Post[] = [
  {
    id: 1,
    author: "John Doe",
    date: "27.04.2026",
    title: "Lorem ipsum dolor sit amet",
    content:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  },
  {
    id: 2,
    author: "John Doe",
    date: "27.04.2026",
    title: "Lorem ipsum dolor sit amet",
    content:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  },
];

export const groups: Group[] = [
  { id: "g1", name: "Lorem ipsum", members: 2137, avatarUrl: null },
  { id: "g2", name: "Lorem ipsum", members: 2137, avatarUrl: null },
  { id: "g3", name: "Lorem ipsum", members: 2137, avatarUrl: null },
];

export const comments: Comment[] = [
  {
    id: "c1",
    author: "John Doe",
    date: "27.04.2026",
    content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  },
  { id: "c2", author: "John Doe", date: "27.04.2026", content: "😍❤️❤️❤️" },
]