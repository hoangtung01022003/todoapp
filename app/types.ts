export type Priority = 'high' | 'medium' | 'low';

export type ColumnType = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: ColumnType;
  date: string;
  user_id?: string;
  created_at?: string;
  assignee?: {
    name: string;
    avatar: string;
  };
  progress?: number;
  image?: string;
  isUrgent?: boolean;
}

export interface Column {
  id: ColumnType;
  title: string;
  tasks: Task[];
}
