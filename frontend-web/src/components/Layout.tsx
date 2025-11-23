import React from 'react';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Avatar } from '@mui/material';
import { LayoutDashboard, Video, Users, FileText, BarChart2, BookOpen, Settings, LogOut } from 'lucide-react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 260;

const menuItems = [
    { text: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { text: 'Join Session', icon: <Users size={20} />, path: '/join' },
    { text: 'Create Session', icon: <Video size={20} />, path: '/create-session' },
    { text: 'Recordings', icon: <FileText size={20} />, path: '/recordings' },
    { text: 'Performance', icon: <BarChart2 size={20} />, path: '/performance' },
    { text: 'Knowledge Hub', icon: <BookOpen size={20} />, path: '/content' },
];

const Layout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { userEmail, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isAdmin = userEmail === 'bhilareshivtejofficial@gmail.com';

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8f9fa' }}>
            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        borderRight: 'none',
                        boxShadow: '4px 0 24px rgba(0,0,0,0.02)',
                        bgcolor: '#ffffff',
                    },
                }}
            >
                <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'primary.main', borderRadius: 2, color: 'white', display: 'flex' }}>
                        <Users size={24} />
                    </Box>
                    <Box>
                        <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.2 }}>GD Master</Typography>
                        <Typography variant="caption" color="text.secondary">AI-Powered Platform</Typography>
                    </Box>
                </Box>

                <Box sx={{ px: 2, py: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ px: 2, mb: 1, display: 'block', fontWeight: 600 }}>
                        NAVIGATION
                    </Typography>
                    <List>
                        {menuItems.map((item) => (
                            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    onClick={() => navigate(item.path)}
                                    selected={location.pathname === item.path}
                                    sx={{
                                        borderRadius: 2,
                                        py: 1.5,
                                        '&.Mui-selected': {
                                            bgcolor: 'primary.light',
                                            color: 'primary.main',
                                            '&:hover': { bgcolor: 'primary.light' },
                                            '& .MuiListItemIcon-root': { color: 'primary.main' },
                                        },
                                        '&:hover': { bgcolor: 'rgba(0,0,0,0.02)' },
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 40, color: location.pathname === item.path ? 'inherit' : 'text.secondary' }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={item.text}
                                        primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: location.pathname === item.path ? 600 : 500 }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}

                        {isAdmin && (
                            <ListItem disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    onClick={() => navigate('/admin')}
                                    selected={location.pathname === '/admin'}
                                    sx={{
                                        borderRadius: 2,
                                        py: 1.5,
                                        '&.Mui-selected': {
                                            bgcolor: 'primary.light',
                                            color: 'primary.main',
                                            '&:hover': { bgcolor: 'primary.light' },
                                            '& .MuiListItemIcon-root': { color: 'primary.main' },
                                        },
                                        '&:hover': { bgcolor: 'rgba(0,0,0,0.02)' },
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 40, color: location.pathname === '/admin' ? 'inherit' : 'text.secondary' }}>
                                        <Settings size={20} />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary="Admin Panel"
                                        primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: location.pathname === '/admin' ? 600 : 500 }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        )}
                    </List>
                </Box>

                <Box sx={{ mt: 'auto', p: 2 }}>
                    <Box sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.02)', borderRadius: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Avatar sx={{ bgcolor: 'grey.300' }}>{userEmail?.[0]?.toUpperCase() || 'U'}</Avatar>
                            <Box>
                                <Typography variant="subtitle2" fontWeight="bold">{userEmail || 'User'}</Typography>
                                <Typography variant="caption" color="text.secondary">{isAdmin ? 'admin' : 'user'}</Typography>
                            </Box>
                        </Box>
                        <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <ListItemIcon sx={{ minWidth: 36 }}>
                                <LogOut size={18} />
                            </ListItemIcon>
                            <ListItemText primary="Logout" />
                        </ListItemButton>
                    </Box>
                </Box>
            </Drawer>

            <Box component="main" sx={{ flexGrow: 1, p: 4, overflow: 'auto' }}>
                <Outlet />
            </Box>
        </Box>
    );
};

export default Layout;
