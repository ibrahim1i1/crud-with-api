import { useEffect, useState } from 'react';
import type { Todo } from './types';
import './App.css';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const [title, setTitle] = useState<string>('');
  const [isAdding, setIsAdding] = useState<boolean>(false);

  const [loadingId, setLoadingId] = useState<number | null>(null);

  // المرحلة 4: مخازن النافذة المنبثقة للتعديل
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const fetchingData = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
        if (!fetchingData.ok) throw new Error();
        const data: Todo[] = await fetchingData.json();
        setTodos(data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchTodos();
  }, []);

  const handleAdd = async () => {
    if (title.trim() === '') return;
    setIsAdding(true);

    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title,
          completed: false,
        }),
      });

      const newTodo: Todo = await response.json();
      const todoWithUniqueId: Todo = { ...newTodo, id: Date.now() };
      setTodos([todoWithUniqueId, ...todos]);
      setTitle('');
    } catch (err) {
      console.error('Failed to add task:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggle = async (todoToToggle: Todo) => {
    setLoadingId(todoToToggle.id);

    try {
      await fetch(`https://jsonplaceholder.typicode.com/todos/${todoToToggle.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          completed: !todoToToggle.completed,
        }),
      });

      const updatedTodos = todos.map((todo) => {
        if (todo.id === todoToToggle.id) {
          return { ...todo, completed: !todoToToggle.completed };
        }
        return todo;
      });

      setTodos(updatedTodos);
    } catch (err) {
      console.error('Failed to toggle task:', err);
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (idToDelete: number) => {
    setLoadingId(idToDelete);

    try {
      await fetch(`https://jsonplaceholder.typicode.com/todos/${idToDelete}`, {
        method: 'DELETE',
      });

      const updatedTodos = todos.filter((todo) => todo.id !== idToDelete);
      setTodos(updatedTodos);
    } catch (err) {
      console.error('Failed to delete task:', err);
    } finally {
      setLoadingId(null);
    }
  };

  // المرحلة 4: فتح النافذة وتعبئتها بنص المهمة الحالية
  const openEditModal = (todo: Todo) => {
    setEditingTodo(todo);
    setEditTitle(todo.title);
  };

  // المرحلة 4: إغلاق النافذة (مع منع الإغلاق أثناء الحفظ)
  const closeEditModal = () => {
    if (isSaving) return;
    setEditingTodo(null);
    setEditTitle('');
  };

  // المرحلة 4: حفظ النص المعدّل في السيرفر (PATCH) وتحديث القائمة
  const handleSaveEdit = async () => {
    if (!editingTodo || editTitle.trim() === '') return;
    setIsSaving(true);

    try {
      await fetch(`https://jsonplaceholder.typicode.com/todos/${editingTodo.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editTitle,
        }),
      });

      const updatedTodos = todos.map((todo) => {
        if (todo.id === editingTodo.id) {
          return { ...todo, title: editTitle };
        }
        return todo;
      });

      setTodos(updatedTodos);
      setEditingTodo(null);
      setEditTitle('');
    } catch (err) {
      console.error('Failed to update task:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className='bg-slate-900 min-h-screen text-white flex items-center justify-center'>
      <div className='w-full max-w-xl p-6'>
        <div className='flex gap-2 mb-4'>
          <input
            className='flex-1 border border-gray-500 rounded px-3 py-2 bg-transparent outline-none focus:border-gray-300'
            type='text'
            placeholder='Add a new task...'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <button
            onClick={handleAdd}
            disabled={isAdding}
            className='bg-gray-600 hover:bg-gray-500 disabled:opacity-50 px-4 py-2 rounded flex items-center justify-center min-w-[70px] cursor-pointer'
          >
            {isAdding ? (
              <div className='border-3 w-5 h-5 border-t-transparent rounded-full animate-spin' />
            ) : (
              'Add'
            )}
          </button>
        </div>

        {loading && (
          <div className='flex justify-center py-4'>
            <div className='border-3 w-6 h-6 border-t-transparent rounded-full animate-spin' />
          </div>
        )}

        {error && (
          <div className='mb-4'>
            <p className='bg-red-500/10 text-center py-5 px-4 rounded-2xl border border-red-500 text-red-500'>
              An error occurred while fetching data
            </p>
          </div>
        )}

        {todos.map((todo) => {
          const isItemLoading = loadingId === todo.id;

          return (
            <div
              key={todo.id}
              className={`border-2 border-gray-600 my-2 px-3 py-2 rounded flex items-center justify-between gap-3 ${
                isItemLoading ? 'opacity-60' : ''
              }`}
            >
              <div className='flex items-center gap-3'>
                <input
                  type='checkbox'
                  checked={todo.completed}
                  disabled={isItemLoading}
                  onChange={() => handleToggle(todo)}
                  className='w-4 h-4 cursor-pointer'
                />
                <span className={todo.completed ? 'line-through text-gray-400' : ''}>
                  {todo.title}
                </span>
              </div>

              <div className='flex items-center gap-3'>
                {isItemLoading ? (
                  <div className='border-2 w-5 h-5 border-t-transparent rounded-full animate-spin' />
                ) : (
                  <>
                    <button
                      onClick={() => openEditModal(todo)}
                      className='text-blue-400 hover:text-blue-300 text-sm cursor-pointer'
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(todo.id)}
                      className='text-red-400 hover:text-red-300 text-sm cursor-pointer'
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* المرحلة 4: النافذة المنبثقة (تظهر فقط عندما لا يكون editingTodo فارغاً) */}
      {editingTodo && (
        <div
          onClick={closeEditModal}
          className='fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50'
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className='bg-slate-800 border border-slate-700 rounded-xl w-full max-w-md p-6 shadow-xl'
          >
            <h2 className='text-lg font-semibold mb-4'>Edit Task</h2>

            <input
              type='text'
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              disabled={isSaving}
              className='w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 mb-5 outline-none focus:border-blue-400'
            />

            <div className='flex justify-end gap-2'>
              <button
                onClick={closeEditModal}
                disabled={isSaving}
                className='px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-sm cursor-pointer'
              >
                Cancel
              </button>

              <button
                onClick={handleSaveEdit}
                disabled={isSaving}
                className='px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-sm font-medium flex items-center justify-center min-w-[80px] cursor-pointer'
              >
                {isSaving ? (
                  <div className='border-2 border-white w-4 h-4 border-t-transparent rounded-full animate-spin' />
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;