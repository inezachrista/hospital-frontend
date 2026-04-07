import { useState, useEffect, ChangeEvent, FormEvent } from 'react'
import './App.css'

const API_URL = 'http://localhost:3000'

// ✅ Define the User type properly
type User = {
  id: number
  fullname: string
  username: string
  age: number
  gender: string
}

// ✅ Initial form state
const initialForm: Omit<User, 'id'> = {
  fullname: '',
  username: '',
  age: 0,
  gender: '',
}

function App() {
  const [form, setForm] = useState(initialForm)
  const [users, setUsers] = useState<User[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')

  // 🔹 Fetch users from backend
  async function fetchUsers() {
    setError('')
    try {
      const res = await fetch(`${API_URL}/users`)
      if (!res.ok) throw new Error('Failed to fetch users')
      const data: User[] = await res.json()
      setUsers(data)
    } catch (err: any) {
      setError(err.message || 'Error fetching users')
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // 🔹 Handle form input changes
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: name === 'age' ? Number(value) : value,
    }))
  }

  // 🔹 Submit form (create or update)
  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const url = editingId ? `${API_URL}/user/${editingId}` : `${API_URL}/user`
    const method = editingId ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) throw new Error('Operation failed')

      setSuccess(editingId ? 'Record updated!' : 'Record created!')
      setForm(initialForm)
      setEditingId(null)
      fetchUsers()
    } catch (err: any) {
      setError(err.message || 'Error submitting form')
    }
  }

  // 🔹 Edit a user
  function handleEdit(user: User) {
    setForm({
      fullname: user.fullname,
      username: user.username,
      age: user.age,
      gender: user.gender,
    })
    setEditingId(user.id)
    setError('')
    setSuccess('')
  }

  // 🔹 Delete a user
  async function handleDelete(id: number) {
    setError('')
    setSuccess('')
    try {
      const res = await fetch(`${API_URL}/user/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      setSuccess('Record deleted!')
      if (editingId === id) setEditingId(null)
      fetchUsers()
    } catch (err: any) {
      setError(err.message || 'Error deleting record')
    }
  }

  return (
    <div className="container">
      <h1>Hospital Management (CRUD)</h1>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="form">
        <input
          name="fullname"
          placeholder="Full Name"
          value={form.fullname}
          onChange={handleChange}
          required
        />
        <input
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
          required
        />
        <input
          name="age"
          type="number"
          placeholder="Age"
          value={form.age}
          onChange={handleChange}
          required
        />
        <input
          name="gender"
          placeholder="Gender"
          value={form.gender}
          onChange={handleChange}
          required
        />

        <button type="submit">{editingId ? 'Update' : 'Add'}</button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setForm(initialForm)
              setEditingId(null)
              setError('')
              setSuccess('')
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}

      {/* USERS TABLE */}
      <table>
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Username</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr>
              <td colSpan={5}>No users found.</td>
            </tr>
          )}
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.fullname}</td>
              <td>{user.username}</td>
              <td>{user.age}</td>
              <td>{user.gender}</td>
              <td>
                <button onClick={() => handleEdit(user)}>Edit</button>
                <button onClick={() => handleDelete(user.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default App