'use client';

import React, { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Priority } from '../types';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (task: { title: string; description: string; priority: Priority }) => void;
}

export default function AddTaskModal({ isOpen, onClose, onAdd }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('low');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title, description, priority });
    setTitle('');
    setDescription('');
    setPriority('low');
    onClose();
  };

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
            <div className="absolute top-4 right-16 flex items-center gap-2 bg-primary/5 px-2 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-bold uppercase tracking-tighter text-primary">Syncing...</span>
            </div>

            <div className="px-8 pt-8 pb-6 border-b border-outline-variant/10">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-black text-primary font-headline tracking-tighter">Thêm Task Mới</h2>
                  <p className="text-on-surface-variant text-sm mt-1">Định nghĩa công việc tiếp theo của bạn.</p>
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
                  id="task-title-input"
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
                  id="task-description-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-surface-container-low border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all placeholder:text-on-surface-variant/40 text-on-surface resize-none"
                  placeholder="Mô tả ngắn gọn yêu cầu và mục tiêu..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <label className="font-headline uppercase tracking-widest text-[11px] font-bold text-primary/70 px-1">Độ ưu tiên</label>
                <div className="relative">
                  <select
                    id="task-priority-select"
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

              <div className="flex items-center justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-full text-sm font-bold text-on-surface-variant hover:bg-surface-container-high transition-colors"
                >
                  Hủy
                </button>
                <button
                  id="add-task-submit-btn"
                  type="submit"
                  className="px-10 py-3 rounded-full text-sm font-bold bg-primary text-white shadow-lg hover:bg-primary-container active:scale-95 transition-all"
                >
                  Thêm Task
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
