import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button } from '@mui/material';
import { Hash, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { useAuth } from '../context/AuthContext';

const JoinByCode = () => {
    const navigate = useNavigate();
    const { joinByCode } = useSession();
    const { userEmail } = useAuth();

    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleJoin = async () => {
        if (code.length !== 6 || !userEmail) {
            setError('Please enter a valid 6-digit code');
            return;
        }

        setLoading(true);
        setError('');

        const sessionId = await joinByCode(code, {
            name: userEmail.split('@')[0],
            email: userEmail,
            isHost: false,
        });

        setLoading(false);

        if (sessionId) {
            navigate(`/session/${sessionId}`);
        } else {
            setError('Invalid code or session not found');
        }
    };

    const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
        setCode(value);
        setError('');
    };

    return (
        <Box sx={{ maxWidth: 500, mx: 'auto', mt: 8 }}>
            <Paper elevation={0} sx={{ p: 5, borderRadius: 4, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                <Box sx={{ mb: 3, display: 'inline-flex', p: 2, bgcolor: 'primary.light', borderRadius: '50%', color: 'primary.main' }}>
                    <Hash size={32} />
                </Box>

                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    Join by Code
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 4 }}>
                    Enter the 6-digit code to join a private session
                </Typography>

                <TextField
                    fullWidth
                    placeholder="000000"
                    value={code}
                    onChange={handleCodeChange}
                    error={!!error}
                    helperText={error}
                    inputProps={{
                        maxLength: 6,
                        style: { textAlign: 'center', fontSize: '2rem', letterSpacing: '0.5rem', fontWeight: 'bold' }
                    }}
                    sx={{ mb: 3 }}
                />

                <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={handleJoin}
                    disabled={code.length !== 6 || loading}
                    endIcon={<ArrowRight size={20} />}
                    sx={{ py: 1.5, borderRadius: 2, fontSize: '1.1rem', mb: 2 }}
                >
                    {loading ? 'Joining...' : 'Join Session'}
                </Button>

                <Button
                    fullWidth
                    variant="text"
                    onClick={() => navigate('/join')}
                >
                    Back to Sessions
                </Button>
            </Paper>
        </Box>
    );
};

export default JoinByCode;
