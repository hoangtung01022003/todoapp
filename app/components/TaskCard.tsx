import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowLeft, MoreHorizontal, CheckCircle2, Trash2, Pencil } from 'lucide-react';
import { Task, ColumnType } from '../types';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onDelete?: (id: string) => void;
  onMoveStatus?: (id: string, newStatus: ColumnType) => void;
  onClick?: (task: Task) => void;
  onEdit?: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete, onMoveStatus, onClick, onEdit }) => {
  const isDone = task.status === 'done';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, scale: 1.01 }}
      onClick={() => onClick?.(task)}
      className={cn(
        "bg-surface-container-lowest p-6 rounded-xl shadow-editorial transition-all duration-300 relative group cursor-pointer",
        isDone && "opacity-80 grayscale hover:grayscale-0"
      )}
    >
      {/* Status Tab — left color bar */}
      <div
        className={cn(
          "absolute left-0 top-6 bottom-6 w-1 rounded-r-full",
          task.priority === 'high' && "bg-priority-high",
          task.priority === 'medium' && "bg-priority-medium",
          task.priority === 'low' && "bg-priority-low",
          isDone && "bg-emerald-500"
        )}
      />

      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          {isDone ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <div
              className={cn(
                "w-2 h-2 rounded-full",
                task.priority === 'high' && "bg-priority-high",
                task.priority === 'medium' && "bg-priority-medium",
                task.priority === 'low' && "bg-priority-low"
              )}
            />
          )}
          <span className="text-[10px] font-bold font-headline uppercase tracking-widest text-on-surface-variant">
            {isDone ? 'Completed' : `${task.priority} Priority`}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {!isDone && onEdit && (
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(task); }}
              className="text-on-surface-variant/40 hover:text-blue-500 transition-colors opacity-0 group-hover:opacity-100"
              title="Sửa task"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
              className="text-on-surface-variant/40 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              title="Xóa task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button 
            className="text-on-surface-variant/40 hover:text-primary transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <h3 className={cn(
        "font-headline font-bold text-base text-on-surface mb-2 leading-tight",
        isDone && "line-through opacity-50"
      )}>
        {task.title}
      </h3>

      <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
        {task.description}
      </p>

      {/* Action Buttons for Mobile/Manual Move */}
      <div className="flex flex-wrap gap-2 mb-4 opacity-0 group-hover:opacity-100 transition-opacity">
        {task.status === 'todo' && onMoveStatus && (
          <button
            onClick={(e) => { e.stopPropagation(); onMoveStatus(task.id, 'doing'); }}
            className="flex items-center gap-1 px-3 py-1 bg-primary/5 text-primary text-[10px] font-bold rounded-full hover:bg-primary/10 transition-colors"
          >
            Bắt đầu <ArrowRight className="w-3 h-3" />
          </button>
        )}
        {task.status === 'doing' && onMoveStatus && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); onMoveStatus(task.id, 'todo'); }}
              className="flex items-center gap-1 px-3 py-1 bg-surface-container-high text-on-surface-variant text-[10px] font-bold rounded-full hover:bg-surface-container-highest transition-colors"
            >
              <ArrowLeft className="w-3 h-3" /> Quay lại
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onMoveStatus(task.id, 'done'); }}
              className="flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full hover:bg-emerald-100 transition-colors"
            >
              Xong <CheckCircle2 className="w-3 h-3" />
            </button>
          </>
        )}
        {task.status === 'done' && onMoveStatus && (
          <button
            onClick={(e) => { e.stopPropagation(); onMoveStatus(task.id, 'doing'); }}
            className="flex items-center gap-1 px-3 py-1 bg-surface-container-high text-on-surface-variant text-[10px] font-bold rounded-full hover:bg-surface-container-highest transition-colors"
          >
            Làm lại <ArrowLeft className="w-3 h-3" />
          </button>
        )}
      </div>

      {task.progress !== undefined && (
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-1.5 bg-surface-container rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${task.progress}%` }}
              className="h-full bg-primary-container"
            />
          </div>
          <span className="text-[9px] font-bold text-primary">{task.progress}%</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <div className="flex -space-x-2">
          {task.assignee && (
            <img
              src={task.assignee.avatar}
              alt={task.assignee.name}
              className="w-6 h-6 rounded-full border-2 border-surface-container-lowest ring-1 ring-black/5"
              referrerPolicy="no-referrer"
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          {task.isUrgent && (
            <span className="text-[10px] font-bold font-headline text-white bg-red-500 px-2 py-1 rounded">
              Urgent
            </span>
          )}
          <span className="text-[10px] font-bold font-headline text-on-surface-variant bg-surface-container-low px-2 py-1 rounded">
            {task.date}
          </span>
        </div>
      </div>
    </motion.article>
  );
};

export default TaskCard;
