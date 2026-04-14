'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Priority, ColumnType, Task } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: { title: string; description: string; priority: Priority; status: ColumnType }) => void;
  initialTask?: Task | null;
}

export default function TaskModal({ isOpen, onClose, onSubmit, initialTask }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('low');
  const [status, setStatus] = useState<ColumnType>('todo');

  useEffect(() => {
    if (isOpen) {
      if (initialTask) {
        setTitle(initialTask.title);
        setDescription(initialTask.description);
        setPriority(initialTask.priority);
        setStatus(initialTask.status);
      } else {
        setTitle('');
        setDescription('');
        setPriority('low');
        setStatus('todo');
      }
    }
  }, [isOpen, initialTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title, description, priority, status });
    onClose();
  };

  const isEdit = !!initialTask;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-primary/20 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-editorial-lg overflow-hidden"
          >
            <div className="px-8 pt-8 pb-6 border-b border-outline-variant/10">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-black text-primary font-headline tracking-tighter">
                    {isEdit ? 'Sửa Task' : 'Thêm Task Mới'}
                  </h2>
                  <p className="text-on-surface-variant text-sm mt-1">
                    {isEdit ? 'Cập nhật thông tin công việc.' : 'Định nghĩa công việc tiếp theo của bạn.'}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-all duration-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
              <div className="space-y-2">
                <label className="font-headline uppercase tracking-widest text-[11px] font-bold text-primary/70 px-1">Tên Task</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-surface-container-low border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all placeholder:text-on-surface-variant/40 text-on-surface"
                  placeholder="Ví dụ: Hoàn thành báo cáo cuối kỳ"
                  type="text"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="font-headline uppercase tracking-widest text-[11px] font-bold text-primary/70 px-1">Mô tả</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-surface-container-low border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all placeholder:text-on-surface-variant/40 text-on-surface resize-none"
                  placeholder="Mô tả ngắn gọn yêu cầu và mục tiêu..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="font-headline uppercase tracking-widest text-[11px] font-bold text-primary/70 px-1">Độ ưu tiên</label>
                  <div className="relative">
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority)}
                      className="w-full appearance-none bg-surface-container-low border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all text-on-surface cursor-pointer"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-primary/50 w-4 h-4" />
                  </div>
                </div>

                {isEdit && (
                  <div className="space-y-2">
                    <label className="font-headline uppercase tracking-widest text-[11px] font-bold text-primary/70 px-1">Trạng thái</label>
                    <div className="relative">
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as ColumnType)}
                        className="w-full appearance-none bg-surface-container-low border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all text-on-surface cursor-pointer"
                      >
                        <option value="todo">Cần làm</option>
                        <option value="doing">Đang làm</option>
                        <option value="done">Hoàn thành</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-primary/50 w-4 h-4" />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-full text-sm font-bold text-on-surface-variant hover:bg-surface-container-high transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-10 py-3 rounded-full text-sm font-bold bg-primary text-white shadow-lg hover:bg-primary-container active:scale-95 transition-all"
                >
                  {isEdit ? 'Lưu' : 'Thêm Task'}
                </button>
              </div>
            </form>

            <div className="h-1.5 w-full bg-gradient-to-r from-priority-high via-primary-container to-priority-low opacity-30" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
