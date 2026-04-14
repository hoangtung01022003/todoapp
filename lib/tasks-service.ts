import { createClient } from '@/lib/supabase-browser';
import type { Task, Priority, ColumnType } from '@/app/types';

const supabase = createClient();

const mapPriorityToDB = (p: Priority): string => {
  if (p === 'high') return 'High';
  if (p === 'medium') return 'Medium';
  return 'Low';
};

export const mapPriorityToUI = (p: string): Priority => {
  if (p === 'High') return 'high';
  if (p === 'Medium') return 'medium';
  return 'low';
};

/**
 * Fetch all tasks for the currently logged-in user.
 * Sorted by created_at DESC (newest first).
 */
export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('fetchTasks error:', error.message);
    throw new Error(`Failed to fetch tasks: ${error.message}`);
  }

  // Map DB rows to our Task type
  return (data ?? []).map(row => ({
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    priority: mapPriorityToUI(row.priority),
    status: row.status as ColumnType,
    date: new Date(row.created_at).toLocaleDateString('vi-VN', {
      month: 'short',
      day: '2-digit',
    }),
    created_at: row.created_at,
    user_id: row.user_id,
  }));
}

/**
 * Add a new task for the currently logged-in user.
 * Status defaults to 'todo'. user_id is set via auth.uid() on the server (RLS).
 */
export async function addTask(
  title: string,
  description: string,
  priority: Priority
): Promise<Task> {
  // Get the current user's ID
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      title,
      description,
      priority: mapPriorityToDB(priority),
      status: 'todo',
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error('addTask error:', error.message);
    throw new Error(`Failed to add task: ${error.message}`);
  }

  return {
    id: data.id,
    title: data.title,
    description: data.description ?? '',
    priority: mapPriorityToUI(data.priority),
    status: data.status as ColumnType,
    date: new Date(data.created_at).toLocaleDateString('vi-VN', {
      month: 'short',
      day: '2-digit',
    }),
    created_at: data.created_at,
    user_id: data.user_id,
  };
}

/**
 * Update the status of a task (todo → doing → done, or any direction).
 */
export async function updateTaskStatus(
  taskId: string,
  newStatus: ColumnType
): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .update({ status: newStatus })
    .eq('id', taskId);

  if (error) {
    console.error('updateTaskStatus error:', error.message);
    throw new Error(`Failed to update task status: ${error.message}`);
  }
}

/**
 * Delete a task by ID.
 */
export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);

  if (error) {
    console.error('deleteTask error:', error.message);
    throw new Error(`Failed to delete task: ${error.message}`);
  }
}

/**
 * Update an existing task.
 */
export async function updateTask(
  taskId: string,
  updates: {
    title?: string;
    description?: string;
    priority?: Priority;
    status?: ColumnType;
  }
): Promise<void> {
  const dbUpdates: any = {};
  if (updates.title !== undefined) dbUpdates.title = updates.title;
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (updates.priority !== undefined) dbUpdates.priority = mapPriorityToDB(updates.priority);
  if (updates.status !== undefined) dbUpdates.status = updates.status;

  const { error } = await supabase
    .from('tasks')
    .update(dbUpdates)
    .eq('id', taskId);

  if (error) {
    console.error('updateTask error:', error.message);
    throw new Error(`Failed to update task: ${error.message}`);
  }
}
