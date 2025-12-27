import { useMemo, useState, useEffect } from "react";
import PlusIcon from "../icons/PlusIcon";
import { Column, Id, Task } from "../types";
import ColumnContainer from "./ColumnContainer";
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  useSensors,
  useSensor,
  PointerSensor,
} from "@dnd-kit/core";
import { arrayMove, SortableContext } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";
import TaskCard from "./TaskCard";

function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(() => {
    try {
      const savedColumns = localStorage.getItem("kanban-columns");
      return savedColumns ? JSON.parse(savedColumns) : [];
    } catch {
      return [];
    }
  });
  const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const savedTasks = localStorage.getItem("kanban-tasks");
      return savedTasks ? JSON.parse(savedTasks) : [];
    } catch {
      return [];
    }
  });
  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // Save columns to localStorage whenever columns change
  useEffect(() => {
    try {
      localStorage.setItem("kanban-columns", JSON.stringify(columns));
    } catch (error) {
      console.error("Failed to save columns to localStorage:", error);
    }
  }, [columns]);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    try {
      localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
    } catch (error) {
      console.error("Failed to save tasks to localStorage:", error);
    }
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  return (
    <div className="m-auto flex min-h-screen w-full items-center overflow-x-auto px-[40px]">
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
      >
        <div className="m-auto flex gap-4">
          <SortableContext items={columnsId}>
            {columns.map((col) => (
              <ColumnContainer
                key={col.id}
                column={col}
                deleteColumn={deleteColumn}
                updateColumn={updateColumn}
                createTask={createTask}
                deleteTask={deleteTask}
                updateTask={updateTask}
                tasks={tasks.filter((t) => t.columnId === col.id)}
              />
            ))}
          </SortableContext>

          <button
            onClick={createNewColumn}
            className="h-[60px] w-[350px] rounded-lg bg-[#0D1117] border-2 border-[#161C22] p-4 hover:ring-2 ring-rose-500 flex gap-2"
          >
            <PlusIcon />
            Add Column
          </button>
        </div>

        {createPortal(
          <DragOverlay>
            {activeColumn && (
              <ColumnContainer
                column={activeColumn}
                deleteColumn={deleteColumn}
                updateColumn={updateColumn}
                createTask={createTask}
                deleteTask={deleteTask}
                updateTask={updateTask}
                tasks={tasks.filter((t) => t.columnId === activeColumn.id)}
              />
            )}
            {activeTask && (
              <TaskCard
                task={activeTask}
                deleteTask={deleteTask}
                updateTask={updateTask}
              />
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
    </div>
  );

  /* ================= HELPERS ================= */

  function createNewColumn() {
    setColumns([...columns, { id: generateId(), title: `Column ${columns.length + 1}` }]);
  }

  function deleteColumn(id: Id) {
    setColumns(columns.filter((c) => c.id !== id));
    setTasks(tasks.filter((t) => t.columnId !== id));
  }

  function createTask(columnId: Id) {
    setTasks([...tasks, { id: generateId(), columnId, content: "New task" }]);
  }

  function updateColumn(id: Id, title: string) {
    setColumns(columns.map((c) => (c.id === id ? { ...c, title } : c)));
  }

  function deleteTask(id: Id) {
    setTasks(tasks.filter((t) => t.id !== id));
  }

  function updateTask(id: Id, content: string) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, content } : t)));
  }

  function generateId() {
    return Math.floor(Math.random() * 100000);
  }

  /* ================= DND ================= */

  function onDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type === "Column") {
      setActiveColumn(event.active.data.current.column);
    }
    if (event.active.data.current?.type === "Task") {
      setActiveTask(event.active.data.current.task);
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveColumn(null);
    setActiveTask(null);

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setColumns((cols) => {
      const activeIndex = cols.findIndex((c) => c.id === active.id);
      const overIndex = cols.findIndex((c) => c.id === over.id);
      if (activeIndex === -1 || overIndex === -1) return cols;
      return arrayMove(cols, activeIndex, overIndex);
    });
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const isTask = active.data.current?.type === "Task";
    if (!isTask) return;

    setTasks((tasks) => {
      const activeIndex = tasks.findIndex((t) => t.id === active.id);
      if (activeIndex === -1) return tasks;

      const newTasks = [...tasks];

      if (over.data.current?.type === "Task") {
        const overIndex = tasks.findIndex((t) => t.id === over.id);
        return arrayMove(newTasks, activeIndex, overIndex);
      }

      if (over.data.current?.type === "Column") {
        newTasks[activeIndex] = {
          ...newTasks[activeIndex],
          columnId: over.id,
        };
        return newTasks;
      }

      return tasks;
    });
  }
}

export default KanbanBoard;
