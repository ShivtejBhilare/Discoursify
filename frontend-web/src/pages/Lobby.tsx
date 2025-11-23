import { useEffect, useState } from 'react';
import { Container, Typography, Button, List, ListItem, ListItemText, Paper, TextField, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Session {
    id: string;
    topic: string;
    status: string;
}

const Lobby = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [newTopic, setNewTopic] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            const response = await axios.get('http://localhost:8081/api/sessions');
            setSessions(response.data);
        } catch (error) {
            console.error('Error fetching sessions:', error);
        }
    };

    const createSession = async () => {
        if (!newTopic) return;
        try {
            await axios.post('http://localhost:8081/api/sessions', { topic: newTopic });
            setNewTopic('');
            fetchSessions();
        } catch (error) {
            console.error('Error creating session:', error);
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Typography variant="h3" gutterBottom>
                GD Lobby
            </Typography>

            <Paper sx={{ p: 2, mb: 4 }}>
                <Box display="flex" gap={2}>
                    <TextField
                        fullWidth
                        label="New Topic"
                        value={newTopic}
                        onChange={(e) => setNewTopic(e.target.value)}
                    />
                    <Button variant="contained" onClick={createSession}>
                        Create
                    </Button>
                </Box>
            </Paper>

            <List>
                {sessions.map((session) => (
                    <Paper key={session.id} sx={{ mb: 2 }}>
                        <ListItem
                            secondaryAction={
                                <Button variant="outlined" onClick={() => navigate(`/session/${session.id}`)}>
                                    Join
                                </Button>
                            }
                        >
                            <ListItemText
                                primary={session.topic}
                                secondary={`Status: ${session.status}`}
                            />
                        </ListItem>
                    </Paper>
                ))}
            </List>
        </Container>
    );
};

export default Lobby;
