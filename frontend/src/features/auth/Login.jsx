import { useState } from 'react';
import { Button, TextField } from '@mui/material';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ user: '', password: '' });
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    if (form.user === 'admin' && form.password === 'admin') {
      sessionStorage.setItem('central.auth', '1');
      onLogin();
    } else {
      setError('Login ou senha incorretos.');
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <h1>Prova FIEC<br />Central de Serviços</h1>
        <form onSubmit={submit} className="login-form">
          <TextField
            label="Login"
            autoFocus
            autoComplete="username"
            value={form.user}
            onChange={event => setForm({ ...form, user: event.target.value })}
            required
            fullWidth
          />
          <TextField
            label="Senha"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={event => setForm({ ...form, password: event.target.value })}
            required
            fullWidth
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <Button variant="contained" className="button primary" type="submit">
            Entrar
          </Button>
        </form>
      </div>
    </main>
  );
}



