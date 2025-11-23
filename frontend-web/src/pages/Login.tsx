import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Container, InputAdornment } from '@mui/material';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (email && password) {
            login(email);
            navigate('/dashboard');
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
                        Welcome Back
                    </Typography>
                    <Typography color="text.secondary" sx={{ mb: 4 }}>
                        Enter your credentials to access your account
                    </Typography>

                    <form onSubmit={handleLogin}>
                        <TextField
                            fullWidth
                            label="Email Address"
                            variant="outlined"
                            margin="normal"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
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
                            required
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
                            Sign In
                        </Button>
                    </form>

                    <Box sx={{ mt: 3 }}>
                        <Typography variant="body2" color="text.secondary">
                            Don't have an account? <span style={{ color: '#1976d2', cursor: 'pointer', fontWeight: 600 }}>Sign up</span>
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
};

export default Login;
