import { useState } from 'react';
import { useAuth } from './context/AuthProvider'; // 🛠️ Pulling inside our central Context Engine
import { 
  Container, Box, TextField, Button, Typography, 
  Paper, InputAdornment, Alert 
} from '@mui/material';
import { 
  Email, Lock, School 
} from '@mui/icons-material';

export default function Login() {
  const { login } = useAuth(); // Destructure login method from Auth context
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    
    try {
      // 🛠️ Hooked directly into Global Context instead of local network fetch calls
      await login(formData);
      setMessage({ type: 'success', text: 'Login successful! Redirecting...' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper elevation={4} sx={{ padding: 4, display: 'flex', flexDirection: 'column', gap: 2, borderRadius: 2 }}>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
            <School color="primary" fontSize="large" />
            <Typography component="h1" variant="h5" fontWeight="600">
              Portal Login
            </Typography>
          </Box>

          {message.text && <Alert severity={message.type}>{message.text}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
            <TextField
              margin="normal" required fullWidth label="Email Address" name="email" autoComplete="email" autoFocus
              value={formData.email} onChange={handleChange}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="action" />
                    </InputAdornment>
                  ),
                }
              }}
            />
            <TextField
              margin="normal" required fullWidth label="Password" name="password" type="password" autoComplete="current-password"
              value={formData.password} onChange={handleChange}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                }
              }}
            />
            <Button 
              type="submit" fullWidth variant="contained" 
              disabled={submitting}
              sx={{ mt: 3, mb: 2, py: 1.2, fontWeight: 'bold' }}
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}