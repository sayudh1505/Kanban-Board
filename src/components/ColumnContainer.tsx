import { SortableContext, useSortable } from '@dnd-kit/sortable';
import TrashIcon from '../icons/TrashIcon';
import { Column, Id, Task } from '../types';
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from 'react';
import PlusIcon from '../icons/PlusIcon';
import TaskCard from './TaskCard';

interface Props {
  column: Column;
  deleteColumn: (id: Id) => void;
  updateColumn: (id: Id, title: string) => void;
  createTask: (columnId: Id) => void;
  updateTask: (id: Id, content: string) => void;
  deleteTask: (id: Id) => void;
  tasks: Task[];
}

function ColumnContainer(props: Props) {
  const {
    column,
    deleteColumn,
    updateColumn,
    createTask,
    tasks,
    deleteTask,
    updateTask
  } = props;

  const [EditMode, setEditMode] = useState(false);
  const tasksIds = useMemo(()=>{
    return tasks.map(task => task.id);
  },[tasks]
);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-[#0D1117] w-[350px] h-[500px] opacity-40 border-2 border-rose-500 rounded-md"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-[#0D1117] w-[350px] h-[500px] rounded-md flex flex-col"
    >
      {/* HEADER */}
      <div
        {...(!EditMode ? attributes : {})}
        {...(!EditMode ? listeners : {})}
        className="
          bg-[#0D1117]
          h-[60px]
          cursor-grab
          rounded-md rounded-b-none
          p-3
          font-bold
          border-[#161C22]
          border-4
          flex
          items-center
          justify-between
        "
      >
        <div className="flex gap-2 items-center">
          <div className="flex justify-center items-center bg-[#161C22] px-2 py-1 text-sm rounded-full">
            0
          </div>

          {!EditMode && (
            <span
              onClick={() => setEditMode(true)}
              className="cursor-text"
            >
              {column.title}
            </span>
          )}

          {EditMode && (
            <input
              className="
                bg-black
                border
                rounded
                outline-none
                px-2
                focus:border-rose-500
              "
              defaultValue={column.title}
              autoFocus
              onClick={(e) => e.stopPropagation()}
              onBlur={(e) => {
                updateColumn(column.id, e.currentTarget.value);
                setEditMode(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateColumn(column.id, e.currentTarget.value);
                  setEditMode(false);
                }
              }}
            />
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteColumn(column.id);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="stroke-gray-500 hover:stroke-white hover:bg-[#161C22] rounded px-1 py-2"
        >
          <TrashIcon />
        </button>
      </div>

      {/* 🔹 TASK LIST (LIGHTER AREA) */}
      <div
        className="
          flex
          flex-grow
          flex-col
          gap-4
          p-2
          bg-[#161C22]
          overflow-x-hidden
          overflow-y-auto
        "
      >
        <SortableContext items={tasksIds}>
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            deleteTask={deleteTask}
            updateTask={updateTask}
          />
        ))}
        </SortableContext>
      </div>

      {/* FOOTER */}
      <button
        className="
          flex
          gap-2
          items-center
          border-[#161C22]
          border-2
          rounded-md
          p-4
          hover:bg-black
          hover:text-rose-500
          active:bg-black
        "
        onClick={() => {
          createTask(column.id);
        }}
      >
        <PlusIcon />
        Add task
      </button>
    </div>
  );
}

export default ColumnContainer;
