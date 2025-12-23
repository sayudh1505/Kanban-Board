import React, { useState } from "react";
import { Id, Task } from "../types";
import TrashIcon from "../icons/TrashIcon";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Props {
  task: Task;
  deleteTask: (id: Id) => void;
  updateTask: (id: Id, content: string) => void;
}

function TaskCard({ task, deleteTask, updateTask }: Props) {
  const [mouseIsOver, setMouseIsOver] = useState(false);
  const [EditMode, setEditMode] = useState(false);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
    disabled: EditMode,
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const toggleEditMode = () => {
    setEditMode((prev) => !prev);
    setMouseIsOver(false);
  };

  /* ================= DRAGGING PREVIEW ================= */
  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="
          bg-[#161C22]
          px-3
          py-2
          h-[100px]
          rounded-xl
          ring-2
          ring-inset
          ring-rose-500
          opacity-50
        "
      >
        {task.content}
      </div>
    );
  }

  /* ================= EDIT MODE (LIGHTER) ================= */
  if (EditMode) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="
          bg-[#161C22]
          px-3
          py-2
          h-[100px]
          rounded-xl
          ring-2
          ring-inset
          ring-rose-500
        "
      >
        <textarea
          className="
            w-full
            h-full
            resize-none
            bg-transparent
            text-white
            text-sm
            outline-none
          "
          value={task.content}
          autoFocus
          onFocus={(e) => e.target.select()}
          placeholder="Task content"
          onBlur={toggleEditMode}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              toggleEditMode();
            }
          }}
          onChange={(e) => updateTask(task.id, e.target.value)}
        />
      </div>
    );
  }

  /* ================= VIEW MODE (DARKER & DRAGGABLE) ================= */
  return (
    <div
      ref={setNodeRef}          // ✅ THIS WAS MISSING
      style={style}
      {...attributes}
      {...listeners}
      onClick={toggleEditMode}
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
      className="
        relative
        bg-[#0D1117]
        px-3
        py-2
        h-[100px]
        rounded-xl
        cursor-grab
        task
        hover:ring-2
        hover:ring-inset
        hover:ring-rose-500
        transition
      "
    >
      <p
        className="
          my-auto
          h-[90%]
          w-full
          overflow-y-auto
          whitespace-pre-wrap
          text-sm
          text-white
          pr-3
        "
      >
        {task.content}
      </p>

      <span
        className="
          absolute
          right-1
          top-3
          bottom-3
          w-[3px]
          rounded-full
          bg-sky-500
        "
      />

      {mouseIsOver && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteTask(task.id);
          }}
          className="
            absolute
            right-3
            top-1/2
            -translate-y-1/2
            bg-[#161C22]
            p-2
            rounded
            stroke-gray-400
            hover:stroke-white
            opacity-60
            hover:opacity-100
          "
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
}

export default TaskCard;
