'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlusCircle, CheckCircle2, Bell, Settings, LogOut, Loader2, AlertCircle } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Task, Priority, ColumnType } from '../types';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import TaskDetailModal from './TaskDetailModal';
import SearchBar from './SearchBar';
import PriorityFilter from './PriorityFilter';
import Sidebar from './Sidebar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/supabase-browser';
import {
  fetchTasks as fetchTasksFromDB,
  addTask as addTaskToDB,
  updateTaskStatus as updateTaskStatusInDB,
  deleteTask as deleteTaskFromDB,
  updateTask as updateTaskInDB,
  mapPriorityToUI,
} from '@/lib/tasks-service';

export default function KanbanBoard() {
  const { user, signOut } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // ─── Toast helper ───
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  // ─── 1. FETCH TASKS ───
  const loadTasks = useCallback(async (isSilent = false) => {
    try {
      // Only show full-screen loader if it's the first load and we have no tasks
      if (!isSilent && tasks.length === 0) {
        setIsLoading(true);
      }
      setError(null);
      const data = await fetchTasksFromDB();
      setTasks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách task.';
      setError(message);
      console.error('loadTasks:', err);
    } finally {
      setIsLoading(false);
    }
  }, [tasks.length]);

  useEffect(() => {
    if (user) {
      // If we already have tasks, fetch silently in the background
      loadTasks(tasks.length > 0);
    }
  }, [user, loadTasks]);

  // ─── REALTIME SUBSCRIPTION ───
  useEffect(() => {
    if (!user) return;

    const supabase = createClient();

    const channel = supabase
      .channel('tasks-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tasks',
        },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          // Only add if it belongs to the current user
          if (row.user_id !== user.id) return;

          const newTask: Task = {
            id: row.id as string,
            title: row.title as string,
            description: (row.description as string) ?? '',
            priority: mapPriorityToUI(row.priority as string),
            status: row.status as ColumnType,
            date: new Date(row.created_at as string).toLocaleDateString('vi-VN', {
              month: 'short',
              day: '2-digit',
            }),
            created_at: row.created_at as string,
            user_id: row.user_id as string,
          };

          // Avoid duplicates (from optimistic update)
          setTasks(prev => {
            if (prev.some(t => t.id === newTask.id)) return prev;
            return [newTask, ...prev];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'tasks',
        },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          if (row.user_id !== user.id) return;

          setTasks(prev =>
            prev.map(t =>
              t.id === (row.id as string)
                ? {
                    ...t,
                    title: row.title as string,
                    description: (row.description as string) ?? '',
                    priority: mapPriorityToUI(row.priority as string),
                    status: row.status as ColumnType,
                  }
                : t
            )
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'tasks',
        },
        (payload) => {
          const oldRow = payload.old as Record<string, unknown>;
          setTasks(prev => prev.filter(t => t.id !== (oldRow.id as string)));
        }
      )
      .subscribe();

    // Cleanup on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleAddTask = async (taskData: { title: string; description: string; priority: Priority; status: ColumnType }) => {
    try {
      const task = await addTaskToDB(taskData.title, taskData.description, taskData.priority);
      // Ensure the newly added task correctly reflects its 'status' initially 'todo'
      setTasks(prev => [task, ...prev]);
      showNotification('Task đã được thêm thành công!');
    } catch (err) {
      console.error('handleAddTask:', err);
      showNotification('Không thể thêm task. Vui lòng thử lại.', 'error');
    }
  };

  const handleEditTask = async (taskData: { title: string; description: string; priority: Priority; status: ColumnType }) => {
    if (!taskToEdit) return;
    try {
      await updateTaskInDB(taskToEdit.id, taskData);
      
      // Optimistic update for UI before realtime kicks in
      setTasks(prev => prev.map(t => t.id === taskToEdit.id ? { ...t, ...taskData } : t));
      if (selectedTask && selectedTask.id === taskToEdit.id) {
        setSelectedTask(prev => prev ? { ...prev, ...taskData } : null);
      }

      showNotification('Task đã được cập nhật!');
    } catch (err) {
      console.error('handleEditTask:', err);
      showNotification('Không thể cập nhật task.', 'error');
    }
  };

  const openAddModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  // ─── 3. UPDATE TASK STATUS (button click) ───
  const handleMoveStatus = async (id: string, newStatus: ColumnType) => {
    // Optimistic update
    const previousTasks = tasks;
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));

    try {
      await updateTaskStatusInDB(id, newStatus);
    } catch (err) {
      // Rollback on error
      setTasks(previousTasks);
      console.error('handleMoveStatus:', err);
      showNotification('Không thể cập nhật trạng thái.', 'error');
    }
  };

  // ─── 3b. UPDATE TASK STATUS (drag & drop) ───
  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId as ColumnType;

    // Optimistic update
    const previousTasks = tasks;
    setTasks(prev =>
      prev.map(t => t.id === draggableId ? { ...t, status: newStatus } : t)
    );

    try {
      await updateTaskStatusInDB(draggableId, newStatus);
    } catch (err) {
      // Rollback on error
      setTasks(previousTasks);
      console.error('onDragEnd:', err);
      showNotification('Kéo thả thất bại. Vui lòng thử lại.', 'error');
    }
  };

  // ─── 4. DELETE TASK ───
  const handleDeleteTask = async (id: string) => {
    // Optimistic update
    const previousTasks = tasks;
    setTasks(prev => prev.filter(t => t.id !== id));

    try {
      await deleteTaskFromDB(id);
      showNotification('Task đã được xóa.');
    } catch (err) {
      // Rollback on error
      setTasks(previousTasks);
      console.error('handleDeleteTask:', err);
      showNotification('Không thể xóa task.', 'error');
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsDetailModalOpen(true);
  };

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  // Apply search + priority filter
  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const columns: { id: ColumnType; title: string }[] = [
    { id: 'todo', title: 'Cần làm' },
    { id: 'doing', title: 'Đang làm' },
    { id: 'done', title: 'Hoàn thành' },
  ];

  return (
    <div className="min-h-screen bg-surface">
      {/* Top Bar */}
      <nav className="fixed top-0 w-full z-50 glass-overlay border-b border-outline-variant/10">
        <div className="flex justify-between items-center w-full px-8 py-4 mx-auto max-w-[1440px]">
          <div className="flex items-center gap-8">
            <span className="text-xl font-black text-primary tracking-tighter font-headline">Personal Task Kanban</span>
            <div className="hidden md:flex gap-6">
              <a className="text-primary border-b-2 border-primary-container pb-1 font-headline font-bold tracking-tight" href="#">Board</a>
              <a className="text-on-surface-variant font-medium font-headline hover:text-primary transition-colors duration-200" href="#">Analytics</a>
              <a className="text-on-surface-variant font-medium font-headline hover:text-primary transition-colors duration-200" href="#">Calendar</a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <SearchBar onSearch={setSearchQuery} />
            <div className="flex gap-2">
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-full transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-surface"></span>
              </button>
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-full transition-colors">
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={signOut}
                className="p-2 text-on-surface-variant hover:text-red-600 hover:bg-red-50 rounded-full transition-all group"
                title="Đăng xuất"
              >
                <LogOut className="w-5 h-5 transition-transform group-hover:scale-110" />
              </button>
              <div className="w-8 h-8 rounded-full bg-primary-container overflow-hidden ring-2 ring-primary/10 ml-2">
                <img
                  alt="User avatar"
                  className="w-full h-full object-cover"
                  src={user?.user_metadata?.avatar_url || 'https://picsum.photos/seed/user/100/100'}
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <Sidebar onLogout={signOut} />

      {/* Main Content */}
      <main className="lg:pl-64 pt-24 pb-12 px-8 min-h-screen">
        <header className="max-w-[1200px] mx-auto mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="font-headline font-extrabold text-4xl text-primary tracking-tighter mb-2">Personal Kanban</h1>
              <p className="text-on-surface-variant font-body">
                {user?.user_metadata?.full_name
                  ? `Xin chào, ${user.user_metadata.full_name}! Quản lý công việc của bạn.`
                  : 'Quản lý công việc và luồng sáng tạo của bạn.'}
              </p>
            </motion.div>

            <div className="flex flex-wrap items-center gap-3">
              <PriorityFilter activeFilter={priorityFilter} onFilterChange={setPriorityFilter} />
              <button
                id="open-add-task-btn"
                onClick={openAddModal}
                className="bg-primary text-white px-6 py-2.5 rounded-full font-bold text-sm tracking-tight flex items-center gap-2 shadow-editorial hover:opacity-90 active:scale-95 transition-all"
              >
                <PlusCircle className="w-5 h-5" />
                Thêm Task
              </button>
            </div>
          </div>
        </header>

        {/* Loading State */}
        {isLoading && (
          <div className="max-w-[1200px] mx-auto flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-on-surface-variant font-headline text-sm uppercase tracking-widest">
                Đang tải tasks...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="max-w-[1200px] mx-auto flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-4 text-center">
              <AlertCircle className="w-10 h-10 text-red-500" />
              <p className="text-on-surface font-bold">{error}</p>
              <button
                onClick={() => loadTasks()}
                className="px-6 py-2 bg-primary text-white rounded-full text-sm font-bold hover:opacity-90 transition-opacity"
              >
                Thử lại
              </button>
            </div>
          </div>
        )}

        {/* Kanban Board */}
        {!isLoading && !error && (
          <DragDropContext onDragEnd={onDragEnd}>
            <section className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
              {columns.map((column) => (
                <div key={column.id} className="flex flex-col gap-6">
                  <div className="flex items-center justify-between px-2">
                    <h2 className="font-headline font-bold text-lg text-primary tracking-tight">{column.title}</h2>
                    <motion.span
                      key={filteredTasks.filter(t => t.status === column.id).length}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="bg-surface-container-high text-on-surface-variant px-3 py-0.5 rounded-full text-[10px] font-bold"
                    >
                      {filteredTasks.filter(t => t.status === column.id).length}
                    </motion.span>
                  </div>

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={cn(
                          "bg-surface-container-low/50 rounded-xl p-4 flex flex-col gap-4 min-h-[600px] transition-colors duration-200",
                          snapshot.isDraggingOver && "bg-primary/5"
                        )}
                      >
                        {filteredTasks
                          .filter(t => t.status === column.id)
                          .map((task, index) => (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={cn(
                                    "transition-transform",
                                    snapshot.isDragging && "z-50"
                                  )}
                                >
                                    <TaskCard
                                      task={task}
                                      onDelete={handleDeleteTask}
                                      onMoveStatus={handleMoveStatus}
                                      onClick={handleTaskClick}
                                      onEdit={openEditModal}
                                    />
                                </div>
                              )}
                            </Draggable>
                          ))}
                        {provided.placeholder}

                        {column.id === 'todo' && (
                          <button
                            onClick={openAddModal}
                            className="border-2 border-dashed border-outline-variant/30 rounded-xl py-4 flex flex-col items-center justify-center gap-2 text-on-surface-variant hover:border-primary/40 hover:text-primary transition-all group mt-2"
                          >
                            <PlusCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            <span className="text-[11px] font-bold uppercase tracking-widest">Thêm Task</span>
                          </button>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </section>
          </DragDropContext>
        )}
      </main>

      {/* Task Modal (Add/Edit) */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={taskToEdit ? handleEditTask : handleAddTask}
        initialTask={taskToEdit}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onDelete={handleDeleteTask}
        onEdit={openEditModal}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-6 right-6 z-[100]"
          >
            <div className={cn(
              "px-6 py-4 rounded-xl shadow-editorial-lg flex items-center gap-3",
              toastType === 'success' ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
            )}>
              {toastType === 'success' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <div>
                <p className="font-bold text-sm">{toastMessage}</p>
                <p className="text-[11px] opacity-90">Kanban board đã cập nhật.</p>
              </div>
              <button onClick={() => setShowToast(false)} className="ml-4 opacity-70 hover:opacity-100 transition-opacity">
                <PlusCircle className="w-4 h-4 rotate-45" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
