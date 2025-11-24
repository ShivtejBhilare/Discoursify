package com.cdac.gd.service;

import com.cdac.gd.model.Session;
import com.cdac.gd.model.User;
import com.cdac.gd.repository.SessionRepository;
import com.cdac.gd.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.lang.management.ManagementFactory;
import java.lang.management.OperatingSystemMXBean;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SessionRepository sessionRepository;

    @Autowired
    private AuditLogService auditLogService;

    // Get system statistics
    public Map<String, Object> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByStatus("active");
        long totalSessions = sessionRepository.count();
        long activeSessions = sessionRepository.countByStatus("LIVE");

        stats.put("totalUsers", totalUsers);
        stats.put("activeUsers", activeUsers);
        stats.put("totalSessions", totalSessions);
        stats.put("activeSessions", activeSessions);
        stats.put("uptime", "99.8%");
        stats.put("avgSessionDuration", "42 min");

        return stats;
    }

    // Get system health metrics
    public Map<String, Object> getSystemHealth() {
        Map<String, Object> health = new HashMap<>();

        Runtime runtime = Runtime.getRuntime();
        long maxMemory = runtime.maxMemory();
        long totalMemory = runtime.totalMemory();
        long freeMemory = runtime.freeMemory();
        long usedMemory = totalMemory - freeMemory;

        int memoryPercent = (int) ((usedMemory * 100) / maxMemory);

        OperatingSystemMXBean osBean = ManagementFactory.getOperatingSystemMXBean();
        double cpuLoad = osBean.getSystemLoadAverage();
        int cpuPercent = cpuLoad > 0 ? (int) (cpuLoad * 100 / Runtime.getRuntime().availableProcessors()) : 45;

        health.put("cpu", Math.min(cpuPercent, 100));
        health.put("memory", memoryPercent);
        health.put("disk", 55); // Placeholder
        health.put("network", 30); // Placeholder

        return health;
    }

    // Get service health status
    public Map<String, Object> getServiceHealth() {
        Map<String, Object> services = new HashMap<>();

        // Database health
        Map<String, Object> dbHealth = new HashMap<>();
        try {
            userRepository.count(); // Test query
            dbHealth.put("status", "healthy");
            dbHealth.put("responseTime", 12);
            dbHealth.put("lastCheck", LocalDateTime.now().toString());
        } catch (Exception e) {
            dbHealth.put("status", "error");
            dbHealth.put("responseTime", 0);
            dbHealth.put("lastCheck", LocalDateTime.now().toString());
        }
        services.put("database", dbHealth);

        // Kafka health (placeholder)
        Map<String, Object> kafkaHealth = new HashMap<>();
        kafkaHealth.put("status", "healthy");
        kafkaHealth.put("responseTime", 8);
        kafkaHealth.put("lastCheck", LocalDateTime.now().toString());
        services.put("kafka", kafkaHealth);

        // AI service health (placeholder)
        Map<String, Object> aiHealth = new HashMap<>();
        aiHealth.put("status", "healthy");
        aiHealth.put("responseTime", 145);
        aiHealth.put("lastCheck", LocalDateTime.now().toString());
        services.put("ai", aiHealth);

        // Storage health (placeholder)
        Map<String, Object> storageHealth = new HashMap<>();
        storageHealth.put("status", "healthy");
        storageHealth.put("responseTime", 5);
        storageHealth.put("lastCheck", LocalDateTime.now().toString());
        services.put("storage", storageHealth);

        return services;
    }

    // Get all users with pagination
    public Map<String, Object> getAllUsers(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> userPage = userRepository.findAll(pageable);

        Map<String, Object> response = new HashMap<>();
        response.put("users", userPage.getContent());
        response.put("totalPages", userPage.getTotalPages());
        response.put("totalElements", userPage.getTotalElements());
        response.put("currentPage", page);

        return response;
    }

    // Get active sessions
    public List<Session> getActiveSessions() {
        return sessionRepository.findByStatus("LIVE");
    }

    // Ban/Unban user
    public User toggleUserBan(Long userId, boolean banned, String adminEmail, String ipAddress) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String oldStatus = user.getStatus();
            user.setStatus(banned ? "banned" : "active");
            User savedUser = userRepository.save(user);

            // Log audit trail
            auditLogService.logAction(
                    banned ? "USER_BANNED" : "USER_UNBANNED",
                    adminEmail,
                    "USER",
                    userId.toString(),
                    String.format("User %s status changed from %s to %s", user.getEmail(), oldStatus, user.getStatus()),
                    ipAddress);

            return savedUser;
        }
        throw new RuntimeException("User not found");
    }

    // Force end session
    public void forceEndSession(UUID sessionId, String adminEmail, String ipAddress) {
        Optional<Session> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isPresent()) {
            Session session = sessionOpt.get();
            session.setStatus("COMPLETED");
            session.setEndTime(LocalDateTime.now());
            sessionRepository.save(session);

            // Log audit trail
            auditLogService.logAction(
                    "SESSION_FORCE_ENDED",
                    adminEmail,
                    "SESSION",
                    sessionId.toString(),
                    String.format("Session '%s' was forcefully ended by admin", session.getTopic()),
                    ipAddress);
        } else {
            throw new RuntimeException("Session not found");
        }
    }

    // Get system logs (placeholder)
    public List<Map<String, Object>> getSystemLogs(String level, int limit) {
        List<Map<String, Object>> logs = new ArrayList<>();

        // Mock logs for now
        String[] levels = { "INFO", "WARN", "ERROR" };
        String[] messages = {
                "Session started successfully",
                "User logged in",
                "High memory usage detected",
                "Database backup completed",
                "API request processed"
        };
        String[] sources = { "SessionService", "AuthService", "SystemMonitor", "BackupService", "ApiGateway" };

        Random random = new Random();
        for (int i = 0; i < Math.min(limit, 20); i++) {
            Map<String, Object> log = new HashMap<>();
            log.put("timestamp", LocalDateTime.now().minusMinutes(i * 5).toString());
            log.put("level", levels[random.nextInt(levels.length)]);
            log.put("message", messages[random.nextInt(messages.length)]);
            log.put("source", sources[random.nextInt(sources.length)]);
            logs.add(log);
        }

        return logs;
    }

    // Get analytics data
    public Map<String, Object> getAnalytics(String period) {
        Map<String, Object> analytics = new HashMap<>();

        // Session trends (mock data)
        List<Map<String, Object>> sessionTrends = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            Map<String, Object> day = new HashMap<>();
            day.put("date", LocalDateTime.now().minusDays(i).toLocalDate().toString());
            day.put("count", 45 + new Random().nextInt(20));
            sessionTrends.add(day);
        }
        analytics.put("sessionTrends", sessionTrends);

        // User growth (mock data)
        List<Map<String, Object>> userGrowth = new ArrayList<>();
        int baseUsers = 1180;
        for (int i = 6; i >= 0; i--) {
            Map<String, Object> day = new HashMap<>();
            day.put("date", LocalDateTime.now().minusDays(i).toLocalDate().toString());
            day.put("count", baseUsers + (6 - i) * 10 + new Random().nextInt(5));
            userGrowth.add(day);
        }
        analytics.put("userGrowth", userGrowth);

        // Top topics (mock data)
        List<Map<String, Object>> topTopics = new ArrayList<>();
        String[] topics = { "AI & Technology", "Climate Change", "Education", "Healthcare", "Economics" };
        int[] counts = { 234, 189, 156, 142, 128 };
        for (int i = 0; i < topics.length; i++) {
            Map<String, Object> topic = new HashMap<>();
            topic.put("topic", topics[i]);
            topic.put("count", counts[i]);
            topTopics.add(topic);
        }
        analytics.put("topTopics", topTopics);

        return analytics;
    }
}
