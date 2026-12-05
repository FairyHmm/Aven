import { Modal } from "@mantine/core";
import { Archive, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import { glideAround } from "../../../../shared/lib/dnd/glide";
import { ATTACHMENTS_ENABLED } from "../../../../shared/lib/storageMode";
import { CodeEditor } from "../../../editor/components/CodeEditorLazy";
import { useAttachments } from "../../hooks/useAttachments";
import { useBoardActions } from "../../hooks/useBoardActions";
import { useModalLeave } from "../../hooks/useModalLeave";
import type { Card, PopupKind, Props as PropMap } from "../../lib/types";
import { useEscapeHeld } from "../../stores/escapeStore";
import { ActionButton } from "../actions/ActionButton";
import { AttachmentsSection } from "./AttachmentsSection";
import { CardModalGrid } from "./CardModalGrid";
import { CardSections } from "./CardSections";
import { ListMenu } from "./ListMenu";
import { MODAL_TRANSITION } from "./modalTransition";
import { PropButtons } from "./PropButtons";

import classes from "./cardModal.module.css";

type Props = { card: Card; onClose: () => void };
type Popup = { kind: PopupKind; from: "buttons" | "sections" };

const from = (popup: Popup | undefined, part: Popup["from"]) =>
  popup?.from === part ? popup.kind : undefined;

export function CardBack({ card, onClose }: Props) {
  const { editCard, removeCard, archiveCard } = useBoardActions();
  const [title, setTitle] = useState(card.title);
  const [props, setProps] = useState(card.props);
  const [body, setBody] = useState(card.body);
  const notes = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const attachments = useAttachments(card.id);
  const [popup, setPopupState] = useState<Popup>();

  const changeProps = (next: PropMap) => {
    glideAround(() => {
      setProps(next);
    });
  };
  const setPopup = (next: Popup | undefined) => {
    glideAround(() => {
      setPopupState(next);
    });
  };
  const escapeHeld = useEscapeHeld();
  const { shown, leave } = useModalLeave(onClose);

  const commitEdits = () => {
    const changed =
      title !== card.title ||
      body !== card.body ||
      JSON.stringify(props) !== JSON.stringify(card.props);
    if (changed) {
      editCard(card.id, { title, body, props });
    }
  };
  const save = () => {
    commitEdits();
    leave();
  };

  return (
    <Modal
      opened={shown}
      centered
      size={1040}
      radius="lg"
      padding="lg"
      title={<ListMenu card={card} />}
      closeOnEscape={popup === undefined && !escapeHeld}
      onClose={save}
      classNames={{ title: classes.modalTitle, body: classes.modalBody }}
      overlayProps={{ blur: 6, backgroundOpacity: 0.55 }}
      zIndex={260}
      transitionProps={MODAL_TRANSITION}
    >
      <CardModalGrid cardId={card.id}>
        <input
          className={classes.title}
          aria-label="Title"
          placeholder="Title"
          data-autofocus
          value={title}
          onChange={event => {
            setTitle(event.currentTarget.value);
          }}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.preventDefault();
              notes.current
                ?.querySelector<HTMLElement>("[contenteditable]")
                ?.focus();
            }
          }}
        />
        <div className={classes.actions} data-flip="back:buttons">
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            onChange={event => {
              if (event.currentTarget.files !== null) {
                void attachments.upload(event.currentTarget.files);
                event.currentTarget.value = "";
              }
            }}
          />
          <PropButtons
            props={props}
            onChange={changeProps}
            onAttach={
              ATTACHMENTS_ENABLED
                ? () => {
                    fileInput.current?.click();
                  }
                : undefined
            }
            popup={{
              open: from(popup, "buttons"),
              set: kind => {
                setPopup(
                  kind === undefined ? undefined : { kind, from: "buttons" },
                );
              },
            }}
          />
        </div>
        <CardSections
          props={props}
          body={body}
          onChange={changeProps}
          open={from(popup, "sections")}
          onOpen={kind => {
            setPopup(
              kind === undefined ? undefined : { kind, from: "sections" },
            );
          }}
          adding={
            popup?.kind === "field" || popup?.kind === "dropdown"
              ? popup.kind
              : undefined
          }
          onAdded={() => {
            setPopup(undefined);
          }}
        />
        <div ref={notes} data-flip="back:notes">
          <CodeEditor
            initialValue={body}
            label="Card notes"
            hint="Notes, tasks, diagrams… in Markdown"
            onChange={setBody}
            onSubmit={save}
          />
        </div>
        <AttachmentsSection
          attachments={card.attachments ?? []}
          progress={attachments.progress}
          error={attachments.error}
          onClearError={attachments.clearError}
          onRemove={item => {
            void attachments.remove(item);
          }}
        />
        <div className={classes.footer} data-flip="back:footer">
          <ActionButton
            compact
            label="Archive card"
            icon={<Archive size={14} />}
            onClick={() => {
              leave(() => {
                commitEdits();
                archiveCard(card.id);
              });
            }}
          />
          <ActionButton
            compact
            danger
            label="Delete card"
            icon={<Trash2 size={14} />}
            onClick={() => {
              leave(() => {
                removeCard(card.id);
              });
            }}
          />
        </div>
      </CardModalGrid>
    </Modal>
  );
}
