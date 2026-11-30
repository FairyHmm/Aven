import {
  ActionIcon,
  Button,
  Group,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Textarea,
  TextInput,
} from "@mantine/core";
import { MessageSquare, Send, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";

import { useCanComment } from "../../hooks/useCanComment";
import { useCanEdit } from "../../hooks/useCanEdit";
import { useComments } from "../../hooks/useComments";
import { isCommentAuthor } from "../../lib/comments";

import classes from "./cardComments.module.css";

export function CardCommentsPanel({ cardId }: { cardId: string }) {
  const canEdit = useCanEdit();
  const canComment = useCanComment();
  const {
    comments,
    submitting,
    error,
    actorId,
    needsGuestName,
    guestName,
    setGuestName,
    addComment,
    deleteComment,
  } = useComments(cardId);

  const [draft, setDraft] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const ok = await addComment(draft);
    if (ok) setDraft("");
  };

  return (
    <Stack gap="xs" className={classes.panel}>
      <Group gap={6}>
        <MessageSquare size={15} />
        <Text size="sm" fw={600}>
          Bình luận ({comments.length})
        </Text>
      </Group>

      {error !== null && (
        <Text size="xs" c="red">
          {error}
        </Text>
      )}

      {comments.length === 0 ? (
        <Text size="xs" c="dimmed">
          Chưa có bình luận nào trên thẻ này.
        </Text>
      ) : (
        <ScrollArea.Autosize mah={340}>
          <Stack gap="xs">
            {comments.map(comment => {
              const canDelete = canEdit || isCommentAuthor(comment, actorId);
              return (
                <Paper key={comment.id} withBorder p="xs" radius="sm">
                  <Group justify="space-between" gap={4} wrap="nowrap">
                    <Text size="xs" fw={600} truncate>
                      {comment.authorName}
                    </Text>
                    <Group gap={4} wrap="nowrap">
                      <Text size="xs" c="dimmed">
                        {new Date(comment.createdAt).toLocaleTimeString(
                          "vi-VN",
                          { hour: "2-digit", minute: "2-digit" },
                        )}
                      </Text>
                      {canDelete && (
                        <ActionIcon
                          size="xs"
                          variant="subtle"
                          color="gray"
                          aria-label="Delete comment"
                          onClick={() => void deleteComment(comment.id)}
                        >
                          <Trash2 size={12} />
                        </ActionIcon>
                      )}
                    </Group>
                  </Group>
                  <Text
                    size="xs"
                    mt={4}
                    style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                  >
                    {comment.body}
                  </Text>
                </Paper>
              );
            })}
          </Stack>
        </ScrollArea.Autosize>
      )}

      {canComment ? (
        <form onSubmit={event => void handleSubmit(event)}>
          <Stack gap={6}>
            {needsGuestName && (
              <TextInput
                size="xs"
                placeholder="Tên hiển thị của bạn (Guest)"
                value={guestName}
                onChange={event => {
                  setGuestName(event.currentTarget.value);
                }}
              />
            )}
            <Textarea
              size="xs"
              minRows={2}
              autosize
              placeholder="Viết bình luận..."
              value={draft}
              onChange={event => {
                setDraft(event.currentTarget.value);
              }}
              onKeyDown={event => {
                if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                  event.preventDefault();
                  void addComment(draft).then(ok => {
                    if (ok) setDraft("");
                  });
                }
              }}
            />
            <Button
              type="submit"
              size="xs"
              loading={submitting}
              disabled={draft.trim() === ""}
              leftSection={<Send size={13} />}
            >
              Gửi bình luận
            </Button>
          </Stack>
        </form>
      ) : (
        <Text size="xs" c="dimmed">
          Chế độ chỉ xem — bạn không có quyền gửi bình luận.
        </Text>
      )}
    </Stack>
  );
}
