"use client";

import { useEffect, useState } from "react";
import {
  getComments, getReplies, addComment, addReply, toComment, type CommentTarget,
} from "@/lib/api/interactions";
import type { Comment } from "@/lib/types/comment";
import { errorText } from "@/lib/format";

function insertReply(list: Comment[], parentId: string, reply: Comment): Comment[] {
  return list.map((c) =>
    c.id === parentId ? { ...c, replies: [...(c.replies ?? []), reply] } : c
  );
}

export function useComments(target: CommentTarget, id: string | null, onAdded?: () => void) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function load(targetId: string) {
      try {
        const res = await getComments(target, targetId);
        const list = await Promise.all(
          res.comments.map(async (c) => {
            const comment = toComment(c);
            if (c.replyCount > 0) {
              const replies = await getReplies(c.id);
              comment.replies = replies.comments.map(toComment);
            }
            return comment;
          })
        );
        if (!cancelled) setComments(list);
      } catch (err) {
        if (!cancelled) setError(errorText(err, "Nie udało się wczytać komentarzy."));
      }
    }

    load(id);
    return () => { cancelled = true; };
  }, [target, id]);

    async function add(text: string) {
    if (!id) return;
    try {
      const created = await addComment(target, id, text);
      setComments((prev) => [...prev, toComment(created)]);
      onAdded?.();
    } catch (err) {
      setError(errorText(err, "Nie udało się dodać komentarza."));
    }
  }

  async function reply(parentId: string, text: string) {
    try {
      const created = await addReply(parentId, text);
      setComments((prev) => insertReply(prev, created.parentId ?? parentId, toComment(created)));
      onAdded?.();
    } catch (err) {
      setError(errorText(err, "Nie udało się dodać odpowiedzi."));
    }
  }

  return { comments, error, add, reply };
}