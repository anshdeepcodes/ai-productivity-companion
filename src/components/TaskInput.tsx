import React, { useState } from 'react';
import { Plus, Calendar, Flag, FolderPlus, Sparkles } from 'lucide-react';
import { Task } from '../types';

interface TaskInputProps {
  onAddTask: (task: Omit<Task, 'id' | 'completed' | 'subtasks' | 'aiBreakdownLoaded'>) => void;
}

const CATEGORIES = ['Work', 'Engineering', 'Finance', 'Marketing', 'Creative', 'Personal', 'Health'];

export default function TaskInput({ onAddTask }: TaskInputProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [deadline, setDeadline] = useState(() => {
    // Default to today in YYYY-MM-DD
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [category, setCategory] = useState('Work');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      description: description.trim(),
      priority,
      deadline,
      category
    });

    setTitle('');
    setDescription('');
    // Keep priority and category for quick consecutive adding, but reset title/description
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <h2 className="text-lg font-display font-bold text-slate-800 flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-purple-600 animate-pulse" />
        Provision New Task
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Task Title Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Task Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design Landing Page V2"
            className="w-full bg-slate-50/50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none transition-all duration-200"
          />
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description (Optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe key outcomes, reference links, or core constraints..."
            rows={2}
            className="w-full bg-slate-50/50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none transition-all duration-200 resize-none"
          />
        </div>

        {/* Grid for parameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Priority Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Flag className="w-3.5 h-3.5 text-slate-400" />
              Priority
            </label>
            <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
              {(['low', 'medium', 'high'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-1 text-xs font-medium rounded-lg capitalize transition-all cursor-pointer ${
                    priority === p
                      ? p === 'high'
                        ? 'bg-rose-500 text-white shadow-sm'
                        : p === 'medium'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-emerald-500 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700 border border-transparent'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Deadline
            </label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl px-4 py-1.5 text-sm text-slate-800 focus:outline-none transition-all duration-200"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <FolderPlus className="w-3.5 h-3.5 text-slate-400" />
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl px-4 py-1.5 text-sm text-slate-800 focus:outline-none transition-all duration-200 cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!title.trim()}
          className="w-full mt-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-sm py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Append Task to Queue
        </button>
      </form>
    </div>
  );
}
