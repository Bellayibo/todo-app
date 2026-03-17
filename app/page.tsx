'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Todo = {
  id: number
  content: string
  is_done: boolean
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    const { data } = await supabase.from('todos').select('*').order('id', { ascending: false })
    setTodos(data || [])
    setLoading(false)
  }

  async function addTodo() {
    if (!input.trim()) return
    const { data } = await supabase.from('todos').insert({ content: input.trim(), is_done: false }).select().single()
    if (data) setTodos([data, ...todos])
    setInput('')
  }

  async function toggleTodo(todo: Todo) {
    await supabase.from('todos').update({ is_done: !todo.is_done }).eq('id', todo.id)
    setTodos(todos.map(t => t.id === todo.id ? { ...t, is_done: !t.is_done } : t))
  }

  async function deleteTodo(id: number) {
    await supabase.from('todos').delete().eq('id', id)
    setTodos(todos.filter(t => t.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">我的任务清单</h1>

        <div className="flex gap-2 mb-6">
          <input
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-blue-500"
            placeholder="添加新任务..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
          />
          <button
            onClick={addTodo}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium"
          >
            添加
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-400">加载中...</p>
        ) : todos.length === 0 ? (
          <p className="text-center text-gray-400">还没有任务，添加一个吧！</p>
        ) : (
          <ul className="space-y-2">
            {todos.map(todo => (
              <li key={todo.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 group">
                <input
                  type="checkbox"
                  checked={todo.is_done}
                  onChange={() => toggleTodo(todo)}
                  className="w-4 h-4 cursor-pointer accent-blue-500"
                />
                <span className={`flex-1 text-gray-700 ${todo.is_done ? 'line-through text-gray-400' : ''}`}>
                  {todo.content}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs text-gray-400 text-center mt-4">
          共 {todos.length} 条任务，已完成 {todos.filter(t => t.is_done).length} 条
        </p>
      </div>
    </div>
  )
}
