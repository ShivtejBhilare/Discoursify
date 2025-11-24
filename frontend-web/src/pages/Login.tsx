import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Container, InputAdornment, Divider, Alert } from '@mui/material';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleGoogleLogin = async () => {
        try {
            await login();
            navigate('/dashboard');
        } catch (err) {
            console.error('Login Failed:', err);
            setError('Failed to sign in with Google');
        }
    };

    // Keep Admin bypass for testing/admin access
    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (email === 'admin@gd.com' && password === 'admin') {
            navigate('/admin');
        } else {
            setError('Invalid Admin Credentials');
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
            <Container maxWidth="sm">
                <Paper elevation={24} sx={{ p: 5, borderRadius: 4, textAlign: 'center' }}>
                    <Box sx={{ mb: 4, display: 'inline-flex', p: 2, bgcolor: 'primary.light', borderRadius: '50%', color: 'primary.main' }}>
                        <Lock size={32} />
                    </Box>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                        Welcome to Discoursify
                    </Typography>
                    <Typography color="text.secondary" sx={{ mb: 4 }}>
                        Sign in to access your account
                    </Typography>

                    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                    <Button
                        fullWidth
                        variant="outlined"
                        size="large"
                        onClick={handleGoogleLogin}
                        startIcon={<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: 20, height: 20 }} />}
                        sx={{ py: 1.5, borderRadius: 2, fontSize: '1.1rem', textTransform: 'none', mb: 4 }}
                    >
                        Sign in with Google
                    </Button>

                    <Divider>OR (Admin Access)</Divider>

                    <form onSubmit={handleAdminLogin} style={{ marginTop: '20px' }}>
                        <TextField
                            fullWidth
                            label="Email Address"
                            variant="outlined"
                            margin="normal"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Mail size={20} color="gray" />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="Password"
                            type="password"
                            variant="outlined"
                            margin="normal"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Lock size={20} color="gray" />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 4 }}
                        />
                        <Button
                            fullWidth
                            variant="contained"
                            size="large"
                            type="submit"
                            endIcon={<ArrowRight size={20} />}
                            sx={{ py: 1.5, borderRadius: 2, fontSize: '1.1rem', textTransform: 'none' }}
                        >
                            Admin Login
                        </Button>
                    </form>
                </Paper>
            </Container>
        </Box>
    );
};

export default Login;
