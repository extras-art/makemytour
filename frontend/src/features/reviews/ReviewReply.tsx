"use client";

import React, { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { ReviewReplyDto } from "@/types";

interface ReviewReplyProps {
  reply: ReviewReplyDto;
  onUpdate: (replyId: number, text: string) => Promise<void>;
  onDelete: (replyId: number) => Promise<void>;
}

export default function ReviewReply({
  reply,
  onUpdate,
  onDelete,
}: ReviewReplyProps) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(reply.replyText);
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    if (!text.trim() || text.trim().length > 500) return;
    setBusy(true);
    try {
      await onUpdate(reply.id, text.trim());
      setEditing(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-800">{reply.authorName}</span>
          <span className="text-slate-400">
            {reply.createdAt?.slice(0, 10)}
          </span>
        </div>

        {reply.owner && !editing && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-slate-500 hover:text-blue-600"
              title="Edit reply"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(reply.id)}
              className="text-slate-500 hover:text-red-600"
              title="Delete reply"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="space-y-2">
          <textarea
            rows={2}
            maxLength={500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setText(reply.replyText);
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-600"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy || !text.trim()}
              onClick={handleSave}
              className="px-3 py-1 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <p className="text-slate-700">{reply.replyText}</p>
      )}
    </div>
  );
}
