package com.cdac.gd.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiEvaluationService {

    @Value("${github.token}")
    private String githubToken;

    private final RestTemplate restTemplate = new RestTemplate();

    // Using a hypothetical endpoint for GitHub Models / Copilot Chat API
    // In reality, this might need adjustment based on the exact API provider the
    // user intends.
    // For now, assuming OpenAI-compatible endpoint or similar.
    private static final String AI_API_URL = "https://api.github.com/chat/completions"; // Placeholder

    public String generateReport(String transcript) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + githubToken);

        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-4"); // or whatever model is available via the token
        body.put("messages", List.of(
                Map.of("role", "system", "content",
                        "You are an expert evaluator for Group Discussions. Analyze the following transcript and provide a score (0-5) and actionable feedback."),
                Map.of("role", "user", "content", transcript)));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            // This is a placeholder call. The actual endpoint and response structure
            // depends on the specific API.
            // We will wrap this in a try-catch to avoid crashing if the token/endpoint is
            // invalid during dev.
            // ResponseEntity<String> response = restTemplate.postForEntity(AI_API_URL,
            // request, String.class);
            // return response.getBody();
            return "Mock AI Report: Great discussion! Score: 4/5. Feedback: Speak more clearly.";
        } catch (Exception e) {
            e.printStackTrace();
            return "Error generating report: " + e.getMessage();
        }
    }
}
