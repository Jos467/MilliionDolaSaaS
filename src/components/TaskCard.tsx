import React from 'react';
import { CheckCircle2, Circle, Clock, MoreVertical, Tag, Trash2 } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

interface TaskCardProps {
  task: Task;
  onStatusChange?: (id: string, status: TaskStatus) => void;
  onDelete?: (id: string) => void;
  onClick?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onStatusChange, onDelete, onClick }) => {
  const priorityColors = {
    [TaskPriority.LOW]: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-500/20',
    [TaskPriority.MEDIUM]: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-500/20',
    [TaskPriority.HIGH]: 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-500/20',
    [TaskPriority.CRITICAL]: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20',
  };

  const isDone = task.status === TaskStatus.DONE;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "group relative flex items-start gap-5 p-6 glass rounded-[2rem] transition-all hover:shadow-xl hover:scale-[1.01] cursor-pointer",
        isDone && "opacity-60 grayscale-[0.5]"
      )}
      onClick={() => onClick?.(task)}
    >
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onStatusChange?.(task.id, isDone ? TaskStatus.TODO : TaskStatus.DONE);
        }}
        className="mt-1 text-zinc-400 dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
      >
        {isDone ? (
          <CheckCircle2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400 fill-indigo-50 dark:fill-indigo-500/10" />
        ) : (
          <Circle className="w-6 h-6" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-3 mb-2">
          <h3 className={cn(
            "text-base font-bold text-zinc-900 dark:text-white truncate tracking-tight",
            isDone && "line-through text-zinc-500 dark:text-zinc-500"
          )}>
            {task.title}
          </h3>
          <span className={cn(
            "px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-xl border",
            priorityColors[task.priority]
          )}>
            {task.priority}
          </span>
        </div>

        {task.description && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          {task.dueDate && (
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <Clock className="w-3.5 h-3.5" />
              {format(new Date(task.dueDate), 'MMM d, h:mm a')}
            </div>
          )}
          
          {task.tags.length > 0 && (
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <Tag className="w-3.5 h-3.5" />
              <div className="flex gap-1.5">
                {task.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                    {tag}
                  </span>
                ))}
                {task.tags.length > 2 && (
                  <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                    +{task.tags.length - 2}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all">
        <button 
          className="p-2 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.(task.id);
          }}
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <button className="p-2 text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};
