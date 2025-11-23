import React, { useState } from 'react';
import { Box, Grid, Paper, Typography, Chip, LinearProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, Tab, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Activity, Server, Users, CheckCircle, UserPlus, Shield, Database, Zap, Settings as SettingsIcon } from 'lucide-react';

const activeSessions = [
    { id: 'S-101', topic: 'AI in Healthcare', host: 'Dr. Smith', participants: 12, status: 'Live', duration: '45m' },
    { id: 'S-102', topic: 'Remote Work Policy', host: 'HR Dept', participants: 8, status: 'Live', duration: '15m' },
    { id: 'S-103', topic: 'Q4 Financial Review', host: 'Finance Team', participants: 25, status: 'Starting', duration: '2m' },
];

const systemStats = [
    { label: 'CPU Usage', value: 45, color: 'primary' },
    { label: 'Memory', value: 62, color: 'warning' },
    { label: 'Storage', value: 28, color: 'success' },
];

const recentUsers = [
    { name: 'John Doe', email: 'john@example.com', joined: '2 hours ago', sessions: 5 },
    { name: 'Jane Smith', email: 'jane@example.com', joined: '1 day ago', sessions: 3 },
    { name: 'Mike Johnson', email: 'mike@example.com', joined: '3 days ago', sessions: 8 },
];

const AdminPanel = () => {
    const [tabValue, setTabValue] = useState(0);
    const [settingsOpen, setSettingsOpen] = useState(false);

    return (
        <Box>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                        Admin Console 🛡️
                    </Typography>
                    <Typography color="text.secondary">
                        System monitoring and session management
                    </Typography>
                </Box>
                <Button
                    variant="outlined"
                    startIcon={<SettingsIcon size={18} />}
                    onClick={() => setSettingsOpen(true)}
                    sx={{ borderRadius: 2 }}
                >
                    System Settings
                </Button>
            </Box>

            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)}>
                    <Tab label="Overview" />
                    <Tab label="User Management" />
                    <Tab label="System Logs" />
                </Tabs>
            </Box>

            {tabValue === 0 && (
                <>
                    {/* System Health */}
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} md={8}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                    <Server size={24} color="#666" />
                                    <Typography variant="h6" fontWeight="bold">System Health</Typography>
                                </Box>
                                <Grid container spacing={4}>
                                    {systemStats.map((stat) => (
                                        <Grid item xs={12} md={4} key={stat.label}>
                                            <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="body2" fontWeight={600}>{stat.label}</Typography>
                                                <Typography variant="body2" color="text.secondary">{stat.value}%</Typography>
                                            </Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={stat.value}
                                                color={stat.color as any}
                                                sx={{ height: 8, borderRadius: 4 }}
                                            />
                                        </Grid>
                                    ))}
                                </Grid>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', bgcolor: '#f0fdf4' }}>
                                <CheckCircle size={48} color="#16a34a" />
                                <Typography variant="h5" fontWeight="bold" sx={{ mt: 2, color: '#166534' }}>All Systems Operational</Typography>
                                <Typography variant="body2" color="#15803d" sx={{ mt: 1 }}>Last check: Just now</Typography>
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* Quick Stats */}
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                                <Users size={32} color="#3b82f6" />
                                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>1,247</Typography>
                                <Typography variant="body2" color="text.secondary">Total Users</Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                                <Activity size={32} color="#10b981" />
                                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>45</Typography>
                                <Typography variant="body2" color="text.secondary">Active Sessions</Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                                <Database size={32} color="#8b5cf6" />
                                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>8,932</Typography>
                                <Typography variant="body2" color="text.secondary">Total Sessions</Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                                <Zap size={32} color="#f59e0b" />
                                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>99.8%</Typography>
                                <Typography variant="body2" color="text.secondary">Uptime</Typography>
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* Active Sessions */}
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Active Sessions Monitor</Typography>
                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                        <Table>
                            <TableHead sx={{ bgcolor: 'grey.50' }}>
                                <TableRow>
                                    <TableCell>Session ID</TableCell>
                                    <TableCell>Topic</TableCell>
                                    <TableCell>Host</TableCell>
                                    <TableCell>Participants</TableCell>
                                    <TableCell>Duration</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {activeSessions.map((session) => (
                                    <TableRow key={session.id} hover>
                                        <TableCell sx={{ fontWeight: 600 }}>{session.id}</TableCell>
                                        <TableCell>{session.topic}</TableCell>
                                        <TableCell>{session.host}</TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Users size={16} color="#666" />
                                                {session.participants}
                                            </Box>
                                        </TableCell>
                                        <TableCell>{session.duration}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={session.status}
                                                size="small"
                                                color={session.status === 'Live' ? 'error' : 'warning'}
                                                variant="outlined"
                                                icon={<Activity size={14} />}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip label="Monitor" size="small" onClick={() => { }} sx={{ cursor: 'pointer' }} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}

            {tabValue === 1 && (
                <>
                    <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" fontWeight="bold">User Management</Typography>
                        <Button variant="contained" startIcon={<UserPlus size={18} />} sx={{ borderRadius: 2 }}>
                            Add User
                        </Button>
                    </Box>

                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                        <Table>
                            <TableHead sx={{ bgcolor: 'grey.50' }}>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Joined</TableCell>
                                    <TableCell>Sessions</TableCell>
                                    <TableCell>Role</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {recentUsers.map((user, i) => (
                                    <TableRow key={i} hover>
                                        <TableCell sx={{ fontWeight: 600 }}>{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>{user.joined}</TableCell>
                                        <TableCell>{user.sessions}</TableCell>
                                        <TableCell>
                                            <Chip label="User" size="small" variant="outlined" />
                                        </TableCell>
                                        <TableCell>
                                            <Button size="small" variant="outlined" sx={{ borderRadius: 1, mr: 1 }}>Edit</Button>
                                            <Button size="small" variant="outlined" color="error" sx={{ borderRadius: 1 }}>Remove</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}

            {tabValue === 2 && (
                <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>System Logs</Typography>
                    <Box sx={{ fontFamily: 'monospace', fontSize: '0.85rem', bgcolor: '#1e1e1e', color: '#d4d4d4', p: 2, borderRadius: 2, maxHeight: 400, overflow: 'auto' }}>
                        <Box sx={{ mb: 1 }}>[2025-11-23 10:45:32] INFO: Session S-101 started</Box>
                        <Box sx={{ mb: 1 }}>[2025-11-23 10:44:15] INFO: User john@example.com logged in</Box>
                        <Box sx={{ mb: 1 }}>[2025-11-23 10:43:02] INFO: Database backup completed</Box>
                        <Box sx={{ mb: 1 }}>[2025-11-23 10:40:18] INFO: Session S-100 ended</Box>
                        <Box sx={{ mb: 1 }}>[2025-11-23 10:38:45] WARN: High memory usage detected (62%)</Box>
                        <Box sx={{ mb: 1 }}>[2025-11-23 10:35:12] INFO: User jane@example.com joined session S-102</Box>
                    </Box>
                </Paper>
            )}

            {/* Settings Dialog */}
            <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>System Settings</DialogTitle>
                <DialogContent>
                    <TextField fullWidth label="Max Concurrent Sessions" defaultValue="100" margin="normal" type="number" />
                    <TextField fullWidth label="Session Timeout (minutes)" defaultValue="120" margin="normal" type="number" />
                    <TextField fullWidth label="Max Participants per Session" defaultValue="50" margin="normal" type="number" />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSettingsOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={() => setSettingsOpen(false)}>Save Changes</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminPanel;
