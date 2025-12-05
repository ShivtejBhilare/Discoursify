import { Box, Grid, Paper, Typography, Button, Chip } from '@mui/material';
import { Plus, Hash, Users, Clock, Lock, Unlock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { useAuth } from '../context/AuthContext';

const Sessions = () => {
    const navigate = useNavigate();
    const { sessions, joinSession } = useSession();
    const { userEmail } = useAuth();

    // Show all active sessions (not completed)
    const availableSessions = sessions.filter(s => s.status !== 'COMPLETED');

    const handleJoinSession = async (sessionId: string) => {
        if (!userEmail) return;

        await joinSession(sessionId, {
            name: userEmail.split('@')[0],
            email: userEmail,
            isHost: false,
        });

        navigate(`/session/${sessionId}`);
    };

    return (
        <Box>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                        Join a Session 🎯
                    </Typography>
                    <Typography color="text.secondary">
                        Browse all active sessions or enter a code
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                        variant="outlined"
                        startIcon={<Hash size={18} />}
                        onClick={() => navigate('/join-code')}
                        sx={{ borderRadius: 2 }}
                    >
                        Join by Code
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<Plus size={18} />}
                        onClick={() => navigate('/create-session')}
                        sx={{ borderRadius: 2 }}
                    >
                        Create Session
                    </Button>
                </Box>
            </Box>

            {/* All Sessions */}
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                Available Sessions ({availableSessions.length})
            </Typography>

            {availableSessions.length === 0 ? (
                <Paper elevation={0} sx={{ p: 6, borderRadius: 4, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                    <Users size={48} color="#ccc" />
                    <Typography variant="h6" color="text.secondary" sx={{ mt: 2, mb: 1 }}>
                        No Active Sessions Available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Be the first to create a session!
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<Plus size={18} />}
                        onClick={() => navigate('/create-session')}
                        sx={{ borderRadius: 2 }}
                    >
                        Create New Session
                    </Button>
                </Paper>
            ) : (
                <Grid container spacing={3}>
                    {availableSessions.map((session) => {
                        const timeElapsed = session.startTime
                            ? Math.floor((Date.now() - new Date(session.startTime).getTime()) / 60000)
                            : 0;
                        const timeRemaining = session.timeLimit - timeElapsed;

                        return (
                            <Grid item xs={12} md={6} lg={4} key={session.id}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: 4,
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        transition: 'transform 0.2s',
                                        '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 16px rgba(0,0,0,0.08)' }
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                        <Chip
                                            icon={session.type === 'public' ? <Unlock size={14} /> : <Lock size={14} />}
                                            label={session.type === 'public' ? 'Public' : 'Private'}
                                            size="small"
                                            color={session.type === 'public' ? 'success' : 'warning'}
                                            variant="outlined"
                                        />
                                        <Chip
                                            label={`${session.participants.length} joined`}
                                            size="small"
                                            icon={<Users size={14} />}
                                        />
                                    </Box>

                                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 1, minHeight: 60 }}>
                                        {session.topic}
                                    </Typography>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, color: 'text.secondary' }}>
                                        <Clock size={16} />
                                        <Typography variant="body2">
                                            {session.startTime
                                                ? `${timeRemaining > 0 ? timeRemaining : 0} min remaining`
                                                : `${session.timeLimit} min session`
                                            }
                                        </Typography>
                                    </Box>

                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                                        Host: {session.hostEmail.split('@')[0]}
                                    </Typography>

                                    {session.hasWaitingRoom && (
                                        <Chip
                                            label="Waiting Room Enabled"
                                            size="small"
                                            sx={{ mb: 2, bgcolor: 'info.light', color: 'info.dark' }}
                                        />
                                    )}

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={() => handleJoinSession(session.id)}
                                        sx={{ borderRadius: 2 }}
                                    >
                                        Join Session
                                    </Button>
                                </Paper>
                            </Grid>
                        );
                    })}
                </Grid>
            )}
        </Box>
    );
};

export default Sessions;
