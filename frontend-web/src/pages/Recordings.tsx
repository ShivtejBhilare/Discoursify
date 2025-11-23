import { Box, Grid, Paper, Typography, Button, Chip, InputAdornment, TextField } from '@mui/material';
import { Search, Calendar, Clock, FileText, Video, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const recordings = [
    { id: 'REC-001', title: 'The Impact of AI on Employment: Opportunity or Threat?', date: 'Nov 22, 2025', duration: '45m', participants: 5, category: 'Business' },
    { id: 'REC-002', title: 'The Future of Remote Work: Employee Productivity vs. Company Culture', date: 'Nov 22, 2025', duration: '30m', participants: 4, category: 'Business' },
    { id: 'REC-003', title: 'The Impact of Artificial Intelligence on Workforce Dynamics', date: 'Nov 4, 2025', duration: '30m', participants: 6, category: 'Business' },
];

const Recordings = () => {
    const navigate = useNavigate();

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
                {recordings.map((rec) => (
                    <Grid item xs={12} md={4} key={rec.id}>
                        <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider', overflow: 'hidden', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 24px rgba(0,0,0,0.05)' } }}>
                            {/* Thumbnail Placeholder */}
                            <Box sx={{ height: 180, bgcolor: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', position: 'relative' }}>
                                <Video size={48} />
                                <Chip label="AI Summary" size="small" icon={<FileText size={14} color="white" />} sx={{ position: 'absolute', top: 12, right: 12, bgcolor: 'rgba(255,255,255,0.2)', color: 'white', border: 'none' }} />
                            </Box>

                            <Box sx={{ p: 3 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Chip label={rec.category} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
                                </Box>
                                <Typography variant="h6" fontWeight="bold" sx={{ mb: 1, lineHeight: 1.3, height: 54, overflow: 'hidden' }}>
                                    {rec.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Business and Employment Trends
                                </Typography>

                                <Box sx={{ display: 'flex', gap: 2, mt: 2, mb: 3, color: 'text.secondary', fontSize: '0.875rem' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <Calendar size={14} /> {rec.date}
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <Clock size={14} /> {rec.duration}
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <Users size={14} /> {rec.participants} participants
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
                ))}
            </Grid>
        </Box>
    );
};

export default Recordings;
