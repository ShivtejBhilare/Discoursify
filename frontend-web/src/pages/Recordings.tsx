import { Box, Grid, Paper, Typography, Button, Chip, InputAdornment, TextField } from '@mui/material';
import { Search, Calendar, Clock, FileText, Video, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';

const Recordings = () => {
    const navigate = useNavigate();
    const { sessions } = useSession();

    // Filter for completed sessions
    // In a real app, you might want to filter by status === 'COMPLETED'
    // For now, we'll show all sessions that have a start time
    const completedSessions = sessions.filter(s => s.startTime);

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    Session Recordings & Summaries 🎥
                </Typography>
                <Typography color="text.secondary">
                    Review past sessions with AI-generated summaries
                </Typography>
            </Box>

            {/* Search & Filter */}
            <Paper elevation={0} sx={{ p: 2, mb: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider', display: 'flex', gap: 2 }}>
                <TextField
                    fullWidth
                    placeholder="Search recordings..."
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={20} color="gray" />
                            </InputAdornment>
                        ),
                    }}
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
                <Button variant="outlined" sx={{ borderRadius: 2, minWidth: 120 }}>All Categories</Button>
            </Paper>

            {/* Recordings Grid */}
            <Grid container spacing={3}>
                {completedSessions.length === 0 ? (
                    <Grid item xs={12}>
                        <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 4, border: '1px dashed', borderColor: 'divider' }}>
                            <Typography variant="h6" color="text.secondary">
                                No recordings available yet.
                            </Typography>
                            <Button
                                variant="contained"
                                sx={{ mt: 2 }}
                                onClick={() => navigate('/create')}
                            >
                                Create a Session
                            </Button>
                        </Paper>
                    </Grid>
                ) : (
                    completedSessions.map((rec) => (
                        <Grid item xs={12} md={4} key={rec.id}>
                            <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider', overflow: 'hidden', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 24px rgba(0,0,0,0.05)' } }}>
                                {/* Thumbnail Placeholder */}
                                <Box sx={{ height: 180, bgcolor: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', position: 'relative' }}>
                                    <Video size={48} />
                                    <Chip label="AI Summary" size="small" icon={<FileText size={14} color="white" />} sx={{ position: 'absolute', top: 12, right: 12, bgcolor: 'rgba(255,255,255,0.2)', color: 'white', border: 'none' }} />
                                </Box>

                                <Box sx={{ p: 3 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Chip label={rec.type || 'Public'} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
                                    </Box>
                                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 1, lineHeight: 1.3, height: 54, overflow: 'hidden' }}>
                                        {rec.topic}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        {rec.description || 'No description available'}
                                    </Typography>

                                    <Box sx={{ display: 'flex', gap: 2, mt: 2, mb: 3, color: 'text.secondary', fontSize: '0.875rem' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Calendar size={14} /> {rec.startTime ? new Date(rec.startTime).toLocaleDateString() : 'N/A'}
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Clock size={14} /> {rec.timeLimit ? `${rec.timeLimit}m` : 'N/A'}
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Users size={14} /> {rec.participants ? rec.participants.length : 0} participants
                                        </Box>
                                    </Box>

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        startIcon={<FileText size={18} />}
                                        onClick={() => navigate(`/recordings/${rec.id}`)}
                                        sx={{ borderRadius: 2, bgcolor: '#8b5cf6', '&:hover': { bgcolor: '#7c3aed' } }}
                                    >
                                        View Summary & Report
                                    </Button>
                                </Box>
                            </Paper>
                        </Grid>
                    ))
                )}
            </Grid>
        </Box>
    );
};

export default Recordings;
