import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Ambil daftar task dengan header Authorization: Bearer <token>
  const fetchTasks = async (authToken = token) => {
    try {
      const res = await axios.get(`${API_URL}/tasks`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setTasks(res.data);
    } catch (err) {
      setStatusMsg(`Error ${err.response?.status}: ${err.response?.data?.message || 'Gagal memuat data'}`);
    }
  };

  useEffect(() => {
    if (token) fetchTasks();
  }, [token]);

  // Handle Register & Login
  const handleAuth = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    const endpoint = isRegister ? '/auth/register' : '/auth/login';
    try {
      const res = await axios.post(`${API_URL}${endpoint}`, { email, password });
      if (isRegister) {
        setStatusMsg('Registrasi berhasil! Silakan login.');
        setIsRegister(false);
      } else {
        const jwt = res.data.accessToken;
        localStorage.setItem('token', jwt);
        setToken(jwt);
        setStatusMsg('Login berhasil!');
      }
    } catch (err) {
      setStatusMsg(`Error ${err.response?.status}: ${err.response?.data?.message || 'Gagal autentikasi'}`);
    }
  };

  // Tambah Task (Create)
  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await axios.post(
      `${API_URL}/tasks`,
      { title },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setTitle('');
    fetchTasks();
  };

  // Toggle Selesai (Update)
  const toggleTask = async (task) => {
    await axios.patch(
      `${API_URL}/tasks/${task.id}`,
      { isCompleted: !task.isCompleted },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchTasks();
  };

  // Hapus Task (Delete)
  const deleteTask = async (id) => {
    await axios.delete(`${API_URL}/tasks/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchTasks();
  };

  // Tombol Khusus Tes Akses Tanpa Token (Untuk Screenshot 401)
  const testUnauthorized = async () => {
    try {
      await axios.get(`${API_URL}/tasks`); // Sengaja tanpa header Authorization
    } catch (err) {
      setStatusMsg(`Tes Tanpa Token -> Status ${err.response?.status} (${err.response?.data?.message})`);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setTasks([]);
    setStatusMsg('Berhasil logout.');
  };

  return (
    <div style={{ maxWidth: 480, margin: '40px auto', fontFamily: 'sans-serif', padding: 20 }}>
      <h2>Task Manager (JWT + Security)</h2>

      {statusMsg && (
        <div style={{ padding: 10, marginBottom: 16, background: '#f0f4f8', borderRadius: 6, color: '#111' }}>
          {statusMsg}
        </div>
      )}

      {!token ? (
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3>{isRegister ? 'Register Akun' : 'Login'}</h3>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: 8 }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: 8 }}
          />
          <button type="submit" style={{ padding: 10, cursor: 'pointer' }}>
            {isRegister ? 'Daftar' : 'Masuk'}
          </button>
          <button type="button" onClick={() => setIsRegister(!isRegister)} style={{ padding: 6 }}>
            {isRegister ? 'Sudah punya akun? Login' : 'Belum punya akun? Register'}
          </button>
          <hr style={{ width: '100%' }} />
          <button type="button" onClick={testUnauthorized} style={{ padding: 8, background: '#fee2e2', color: '#991b1b' }}>
            Tes Akses /tasks Tanpa Token (401)
          </button>
        </form>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <span>Status: <b>Authenticated</b></span>
            <button onClick={logout}>Logout</button>
          </div>

          <form onSubmit={addTask} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <input
              type="text"
              placeholder="Tugas baru..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ flex: 1, padding: 8 }}
            />
            <button type="submit" style={{ padding: '8px 16px' }}>Tambah</button>
          </form>

          <ul style={{ listStyle: 'none', padding: 0 }}>
            {tasks.map((t) => (
              <li key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #ddd' }}>
                <span
                  onClick={() => toggleTask(t)}
                  style={{ cursor: 'pointer', textDecoration: t.isCompleted ? 'line-through' : 'none' }}
                >
                  {t.title}
                </span>
                <button onClick={() => deleteTask(t.id)} style={{ color: 'red' }}>Hapus</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}