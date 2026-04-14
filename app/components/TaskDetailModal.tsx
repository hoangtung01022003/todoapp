'use client';

import React from 'react';
import { X, Calendar, Flag, User, Clock, Trash2, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task } from '../types';
import { cn } from '@/lib/utils';

interface TaskDetailModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
  onEdit?: (task: Task) => void;
}

export default function TaskDetailModal({ task, isOpen, onClose, onDelete, onEdit }: TaskDetailModalProps) {
  if (!task) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-primary/25 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            className="relative w-full max-w-2xl bg-surface-container-lowest rounded-3xl shadow-editorial-lg overflow-hidden border border-white/20"
          >
            {/* Status Pulse Indicator */}
            <div className="absolute top-6 right-20 flex items-center gap-2 bg-primary/5 px-3 py-1 rounded-full">
              <span className={cn(
                "w-2 h-2 rounded-full animate-pulse",
                task.status === 'done' ? "bg-emerald-500" : "bg-primary"
              )} />
              <span className="text-[9px] font-bold uppercase tracking-widest text-primary">
                {task.status === 'done' ? 'Completed' : 'Active Task'}
              </span>
            </div>

            {/* Header section with color accent */}
            <div className={cn(
              "h-2 w-full",
              task.priority === 'high' && "bg-priority-high",
              task.priority === 'medium' && "bg-priority-medium",
              task.priority === 'low' && "bg-priority-low"
            )} />

            <div className="p-8 md:p-12">
              <div className="flex justify-between items-start mb-10">
                <div className="space-y-4 max-w-[85%]">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white",
                      task.priority === 'high' && "bg-priority-high",
                      task.priority === 'medium' && "bg-priority-medium",
                      task.priority === 'low' && "bg-priority-low"
                    )}>
                      {task.priority} Priority
                    </span>
                    <span className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-widest">
                      ID: #{task.id.slice(-4).toUpperCase()}
                    </span>
                  </div>
                  <h2 className="text-4xl font-black text-primary font-headline tracking-tighter leading-[1.1]">
                    {task.title}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                {/* Main Content Area */}
                <div className="md:col-span-2 space-y-8">
                  <div className="space-y-3">
                    <h3 className="font-headline uppercase tracking-widest text-[11px] font-black text-primary/40">Mô tả công việc</h3>
                    <p className="text-on-surface text-lg leading-relaxed font-body">
                      {task.description || "Không có mô tả chi tiết cho task này."}
                    </p>
                  </div>

                  {task.progress !== undefined && (
                    <div className="space-y-3 p-6 bg-surface-container-low rounded-2xl border border-outline-variant/10">
                      <div className="flex justify-between items-end">
                        <h3 className="font-headline uppercase tracking-widest text-[11px] font-black text-primary/40">Tiến độ thực hiện</h3>
                        <span className="text-xl font-black text-primary">{task.progress}%</span>
                      </div>
                      <div className="h-2.5 w-full bg-surface-container-high rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${task.progress}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full bg-primary"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Sidebar Info Area */}
                <div className="space-y-8 border-l border-outline-variant/10 pl-6 md:pl-0 md:border-l-0">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary/5 transition-colors">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Thời hạn</p>
                        <p className="text-sm font-bold text-on-surface">{task.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary/5 transition-colors">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Người thực hiện</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {task.assignee?.avatar && (
                            <img src={task.assignee.avatar} className="w-5 h-5 rounded-full" alt="avatar" />
                          )}
                          <p className="text-sm font-bold text-on-surface">{task.assignee?.name || "Chưa gán"}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary/5 transition-colors">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Trạng thái</p>
                        <p className={cn(
                          "text-sm font-bold capitalize",
                          task.status === 'todo' && "text-on-surface-variant",
                          task.status === 'doing' && "text-primary",
                          task.status === 'done' && "text-emerald-600"
                        )}>
                          {task.status === 'todo' ? 'Cần làm' : task.status === 'doing' ? 'Đang thực hiện' : 'Hoàn thành'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-outline-variant/10 space-y-3">
                    {task.status !== 'done' && (
                      <button
                        onClick={() => {
                          onEdit?.(task);
                          onClose();
                        }}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-primary/5 text-primary hover:bg-primary/10 transition-colors font-bold text-sm tracking-tight"
                      >
                        <Pencil className="w-4 h-4" />
                        Chỉnh sửa công việc
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (confirm('Bạn có chắc chắn muốn xóa task này?')) {
                          onDelete?.(task.id);
                          onClose();
                        }
                      }}
                      className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-bold text-sm tracking-tight"
                    >
                      <Trash2 className="w-4 h-4" />
                      Xóa công việc này
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Accent Decor */}
            <div className="h-1.5 w-full bg-gradient-to-r from-primary/5 via-primary/20 to-primary/5" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
