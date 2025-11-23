import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Participant {
    id: string;
    name: string;
    email: string;
    isHost: boolean;
    joinedAt: Date;
    speakingTime: number;
}

interface Session {
    id: string;
    topic: string;
    type: 'public' | 'private';
    code: string;
    hostId: string;
    hostEmail: string;
    timeLimit: number;
    startTime: Date | null;
    isLocked: boolean;
    hasWaitingRoom: boolean;
    participants: Participant[];
    waitingList: Participant[];
    transcript: string[];
}

interface SessionContextType {
    sessions: Session[];
    currentSession: Session | null;
    createSession: (session: Omit<Session, 'id' | 'code' | 'participants' | 'waitingList' | 'transcript' | 'startTime' | 'isLocked'>) => string;
    joinSession: (sessionId: string, participant: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => boolean;
    joinByCode: (code: string, participant: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => string | null;
    lockSession: (sessionId: string) => void;
    endSession: (sessionId: string) => void;
    admitFromWaiting: (sessionId: string, participantId: string) => void;
    addToTranscript: (sessionId: string, text: string) => void;
    setCurrentSession: (session: Session | null) => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

const generateCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export const SessionProvider = ({ children }: { children: ReactNode }) => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [currentSession, setCurrentSession] = useState<Session | null>(null);

    const createSession = (sessionData: Omit<Session, 'id' | 'code' | 'participants' | 'waitingList' | 'transcript' | 'startTime' | 'isLocked'>) => {
        const newSession: Session = {
            ...sessionData,
            id: `session-${Date.now()}`,
            code: generateCode(),
            participants: [],
            waitingList: [],
            transcript: [],
            startTime: null,
            isLocked: false,
        };

        setSessions(prev => [...prev, newSession]);
        return newSession.id;
    };

    const joinSession = (sessionId: string, participantData: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => {
        const session = sessions.find(s => s.id === sessionId);
        if (!session || session.isLocked) return false;

        const participant: Participant = {
            ...participantData,
            id: `participant-${Date.now()}`,
            joinedAt: new Date(),
            speakingTime: 0,
        };

        setSessions(prev => prev.map(s => {
            if (s.id === sessionId) {
                if (s.hasWaitingRoom && !participant.isHost) {
                    return { ...s, waitingList: [...s.waitingList, participant] };
                } else {
                    const updatedSession = {
                        ...s,
                        participants: [...s.participants, participant],
                        startTime: s.startTime || new Date()
                    };
                    if (participant.isHost || s.participants.length === 0) {
                        setCurrentSession(updatedSession);
                    }
                    return updatedSession;
                }
            }
            return s;
        }));

        return true;
    };

    const joinByCode = (code: string, participantData: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => {
        const session = sessions.find(s => s.code === code);
        if (!session) return null;

        const success = joinSession(session.id, participantData);
        return success ? session.id : null;
    };

    const lockSession = (sessionId: string) => {
        setSessions(prev => prev.map(s =>
            s.id === sessionId ? { ...s, isLocked: true } : s
        ));
    };

    const endSession = (sessionId: string) => {
        setSessions(prev => prev.filter(s => s.id !== sessionId));
        if (currentSession?.id === sessionId) {
            setCurrentSession(null);
        }
    };

    const admitFromWaiting = (sessionId: string, participantId: string) => {
        setSessions(prev => prev.map(s => {
            if (s.id === sessionId) {
                const participant = s.waitingList.find(p => p.id === participantId);
                if (participant) {
                    return {
                        ...s,
                        participants: [...s.participants, participant],
                        waitingList: s.waitingList.filter(p => p.id !== participantId),
                    };
                }
            }
            return s;
        }));
    };

    const addToTranscript = (sessionId: string, text: string) => {
        setSessions(prev => prev.map(s =>
            s.id === sessionId ? { ...s, transcript: [...s.transcript, text] } : s
        ));
    };

    return (
        <SessionContext.Provider value={{
            sessions,
            currentSession,
            createSession,
            joinSession,
            joinByCode,
            lockSession,
            endSession,
            admitFromWaiting,
            addToTranscript,
            setCurrentSession,
        }}>
            {children}
        </SessionContext.Provider>
    );
};

export const useSession = () => {
    const context = useContext(SessionContext);
    if (!context) {
        throw new Error('useSession must be used within SessionProvider');
    }
    return context;
};
