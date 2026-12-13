
import { useEffect, useState } from 'react'
import type { Todo } from './types'
import './App.css'

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const [title, setTitle] = useState<string>('');
  const [isAdding, setisAdding] = useState<boolean>(false);


  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const fetchingData = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
        if (!fetchingData.ok) throw new Error();
        const data: Todo[] = await fetchingData.json();
        setTodos(data)

      } catch {
        setError(true)

      } finally {
        setLoading(false)
      }
    }
    fetchTodos()
  }, []);

  const handleAdd = async () => {
    if (title.trim() === '') return;
    setisAdding(true);

    try {
      const respone = await fetch('https://jsonplaceholder.typicode.com/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title,
          completed: false,
        }),
      })

      const newTodo: Todo = await respone.json();
      const todoWithUniqueId: Todo = { ...newTodo, id: Date.now() };
      setTodos([todoWithUniqueId, ...todos]);
      setTitle('');
    }
    catch (err) {
      console.error('Failed to add task:', err);
    } finally {
      setisAdding(false);
    }
  }
  return (
    <div className='bg-slate-900 min-h-screen text-white flex items-center justify-center'>
      <div className='w-full max-w-xl p-6 bg'>
        {loading && (
          <div className='border-3 w-6 h-6 border-t-transparent rounded-full animate-spin' />
        )}

        {error && (
          <div>
            <p className='bg-red-500/10 text-center py-5 px-4 rounded-2xl border border-red-500 text-red-500'>An error occurred while fetching data</p>
          </div>
        )}

        <input
          className='border border-gray-500 rounded px-3 py-1 mr-2'
          type="text"
          placeholder='Add a new task...'
          value={title}
          onChange={(e) => setTitle(e.target.value)}

        />

        <button
          onClick={handleAdd}
          className='bg-gray-600 px-3 py-1 rounded'
        >
          {isAdding ? (
            <div className='border-3 w-6 h-6 border-t-transparent rounded-full animate-spin' />
          ) : (
            'Add'
          )}
        </button>

        {todos.map((todo) => (
          <div
           key={todo.id}
           className='border-3 border-gray-600 my-2 px-3 py-1 rounded'
           >
            <span>{todo.title}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
