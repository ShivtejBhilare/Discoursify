package com.cdac.gd.service;

import com.cdac.gd.model.Session;
import com.cdac.gd.repository.SessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class SessionService {

    @Autowired
    private SessionRepository sessionRepository;

    public Session createSession(Session session) {
        session.setStartTime(LocalDateTime.now());
        session.setStatus("SCHEDULED");
        return sessionRepository.save(session);
    }

    public Session getSession(UUID id) {
        return sessionRepository.findById(id).orElse(null);
    }

    public List<Session> getAllSessions() {
        return sessionRepository.findAll();
    }

    public Session startSession(UUID id) {
        Session session = getSession(id);
        if (session != null) {
            session.setStatus("LIVE");
            return sessionRepository.save(session);
        }
        return null;
    }

    @Autowired
    private AiEvaluationService aiEvaluationService;

    public Session endSession(UUID id, List<String> transcript) {
        Session session = getSession(id);
        if (session != null) {
            session.setStatus("COMPLETED");
            session.setEndTime(LocalDateTime.now());
            if (transcript != null) {
                session.setTranscript(transcript);
            }
            Session savedSession = sessionRepository.save(session);

            // Trigger AI Evaluation
            new Thread(() -> {
                aiEvaluationService.generateIndividualReports(savedSession);
            }).start();

            return savedSession;
        }
        return null;
    }

    public Session joinSession(UUID id, com.cdac.gd.model.Participant participant) {
        Session session = getSession(id);
        if (session != null) {
            if (session.getParticipants() == null) {
                session.setParticipants(new java.util.ArrayList<>());
            }
            participant.setJoinedAt(LocalDateTime.now());
            participant.setSpeakingTime(0L);
            session.getParticipants().add(participant);
            session.setParticipantsCount(session.getParticipants().size());
            return sessionRepository.save(session);
        }
        return null;
    }

    public boolean deleteSession(UUID id) {
        if (sessionRepository.existsById(id)) {
            sessionRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
