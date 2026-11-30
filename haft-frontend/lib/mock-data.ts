import type { LibraryPattern, Pattern } from "./types/pattern";
import type { Post } from "./types/post";
import type { Group } from "./types/group";
import type { Comment } from "./types/comment";

export const pattern: Pattern[] = [
  { id: "p1", imageUrl: "/kitty.jpg", title: "Wzór 1", author: "Ala" },
  { id: "p2", imageUrl: "/kitty.jpg", title: "Wzór 2", author: "Ola" },
  { id: "p3", imageUrl: "/kitty.jpg", title: "Wzór 3", author: "Ela" },
  { id: "p4", imageUrl: "/kitty.jpg", title: "Wzór 4", author: "Fela" },
];

export const posts: Post[] = [
  {
    id: "p1",
    author: "John Doe",
    date: "27.04.2026",
    title: "Lorem ipsum dolor sit amet",
    content:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    group: { id: "g1", name: "Lorem ipsum" },
    comments: 2137,
    likes: 2137,
  },
  {
    id: "p2",
    author: "John Doe",
    date: "27.04.2026",
    title: "Lorem ipsum dolor sit amet",
    content: "",
    imageUrl: "/kitty.jpg",
    comments: 2137,
    likes: 2137,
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

export const libraryPattern: LibraryPattern[] = [
  { id: "m1", title: "Wzór 1", url: "/kitty.jpg", ownerName: "Ja", visibility: "PUBLIC", saved: false },
  { id: "m2", title: "Wzór 2", url: "/kitty.jpg", ownerName: "Ja", visibility: "PRIVATE", saved: false },
  { id: "m3", title: "Wzór 3", url: "/kitty.jpg", ownerName: "John Doe", visibility: "PUBLIC", saved: true },
  { id: "m4", title: "Wzór 4", url: "/kitty.jpg", ownerName: "Ja", visibility: "PRIVATE", saved: false },
];

export const postComments: Comment[] = [
  {
    id: "pc1",
    author: "John Doe",
    date: "27.04.2026",
    content: "Lo rem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  },
  {
    id: "pc2",
    author: "John Doe",
    date: "27.04.2026",
    content: "😍❤️❤️❤️",
    replies: [
      { id: "pc3", author: "John Doe", date: "27.04.2026", content: "❤️❤️❤️" },
    ],
  },
];