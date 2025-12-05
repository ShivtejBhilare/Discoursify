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

    @Value("${github.token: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}")
    private String githubToken;

    private final RestTemplate restTemplate = new RestTemplate();

    // Using a hypothetical endpoint for GitHub Models / Copilot Chat API
    // In reality, this might need adjustment based on the exact API provider the
    // user intends.
    // For now, assuming OpenAI-compatible endpoint or similar.
    @org.springframework.beans.factory.annotation.Autowired
    private com.cdac.gd.repository.TranscriptionRepository transcriptionRepository;

    @org.springframework.beans.factory.annotation.Autowired
    private com.cdac.gd.repository.ReportRepository reportRepository;

    public String generateReport(String transcript) {
        String prompt = "You are an expert communication coach. Analyze the following transcript from a Group Discussion.\n"
                + "Transcript: \"" + transcript + "\"\n\n" +
                "Provide feedback in the following STRICT format:\n" +
                "1. **Score**: [0-10]/10\n" +
                "2. **Analysis**: [Provide a brief analysis of what the speaker did well and where they struggled.]\n" +
                "3. **Improvements**:\n" +
                "   - **Said**: \"[Quote exact sentence from transcript]\"\n" +
                "   - **Should have said**: \"[Improved version]\"\n" +
                "   - **Reason**: [Why the change is better]\n" +
                "   (Provide 2-3 examples like this)\n" +
                "4. **Key Metrics**:\n" +
                "   - Clarity: [Low/Medium/High]\n" +
                "   - Confidence: [Low/Medium/High]\n" +
                "   - Listening: [Low/Medium/High]";

        return callAiApi(prompt, 1000);
    }

    public void generateIndividualReports(com.cdac.gd.model.Session session) {
        List<com.cdac.gd.model.Transcription> transcriptions = transcriptionRepository.findBySessionId(session.getId());

        // Group by speaker
        Map<String, StringBuilder> speakerTranscripts = new HashMap<>();
        StringBuilder fullTranscript = new StringBuilder();

        for (com.cdac.gd.model.Transcription t : transcriptions) {
            speakerTranscripts.computeIfAbsent(t.getSpeakerId(), k -> new StringBuilder())
                    .append(t.getText()).append(" ");
            fullTranscript.append(t.getSpeakerId()).append(": ").append(t.getText()).append("\n");
        }

        // Generate report for each speaker
        for (Map.Entry<String, StringBuilder> entry : speakerTranscripts.entrySet()) {
            String speakerId = entry.getKey();
            String text = entry.getValue().toString();

            String aiReport = generateReport(text);

            com.cdac.gd.model.Report report = new com.cdac.gd.model.Report();
            report.setSessionId(session.getId());
            report.setUserEmail(speakerId);
            report.setContent(aiReport);
            report.setCreatedAt(java.time.LocalDateTime.now());

            reportRepository.save(report);
        }

        // Generate Session Summary Report (Stored as a report for the host or a special
        // 'SUMMARY' user)
        String summaryReport = generateReport("Analyze this entire group discussion:\n" + fullTranscript.toString());
        com.cdac.gd.model.Report sessionReport = new com.cdac.gd.model.Report();
        sessionReport.setSessionId(session.getId());
        sessionReport.setUserEmail("SESSION_SUMMARY"); // Special flag
        sessionReport.setContent("### Overall Session Summary\n\n" + summaryReport);
        sessionReport.setCreatedAt(java.time.LocalDateTime.now());
        reportRepository.save(sessionReport);
    }
    // ... existing code ...

    public String analyzeNews(String articleContent) {
        String prompt = "You are a helpful assistant. Analyze this news article and extract 3-5 key points that are useful for a group discussion. Format as bullet points.\n\nArticle: "
                + articleContent;
        return callAiApi(prompt, 300);
    }

    public String generateGDTopics() {
        String prompt = "You are an expert in group discussions. Generate 6 unique, diverse, and current group discussion topics based on recent global events, technology trends, social issues, and business news from the last month. Ensure the topics are different from generic ones like 'AI vs Human'. Return ONLY a JSON array with format: [{\"topic\": \"...\", \"context\": \"brief context\"}]. Do not include any markdown formatting or code blocks. Random seed: "
                + System.currentTimeMillis();
        return callAiApi(prompt, 800);
    }

    public String explainTopic(String topic) {
        String prompt = "You are an expert educator. Explain this topic in a clear, concise way suitable for group discussion preparation. Include background, key perspectives, and current relevance.\n\nTopic: "
                + topic;
        return callAiApi(prompt, 500);
    }

    public String generateKeyPoints(String topic) {
        String prompt = "You are a GD expert. Generate 5-7 key discussion points for this topic. Format as bullet points with clear, actionable insights.\n\nTopic: "
                + topic;
        return callAiApi(prompt, 400);
    }

    public String generateDebateMotion(String articleText) {
        String prompt = "Based on the following news article, generate a single, controversial, and debatable motion (statement) suitable for a debate practice. The motion should be clear and concise.\n\nArticle: "
                + articleText;
        return callAiApi(prompt, 100);
    }

    public String evaluateArgument(String motion, String argument) {
        String prompt = "You are a debate judge. Evaluate the following argument for the motion: \"" + motion + "\".\n"
                +
                "Argument: \"" + argument + "\"\n\n" +
                "Provide feedback in JSON format: {\"score\": [0-10], \"strength\": \"[Weak/Moderate/Strong]\", \"feedback\": \"[Brief specific feedback]\", \"improvement\": \"[One suggestion to make it better]\"}. Do not use markdown.";
        return callAiApi(prompt, 300);
    }

    public String getWordDefinition(String word) {
        String prompt = "You are a communication expert. Provide a concise definition, 3 synonyms (Power Words), and 3 example sentences relevant to a Professional Group Discussion context for the word: \""
                + word
                + "\". Format as JSON: {\"definition\": \"...\", \"synonyms\": [\"...\"], \"examples\": [\"...\"]}. Do not use markdown.";
        return callAiApi(prompt, 400);
    }

    public String generatePhrase(String context, String intent) {
        String prompt = "You are a communication coach. Generate 3 variations of a phrase for a Group Discussion participant who wants to: "
                + context
                + ". The tone should be: " + intent
                + ". Return ONLY a clean string with the 3 numbered options, separated by newlines. No intro text.";
        return callAiApi(prompt, 200);
    }

    private String callAiApi(String prompt, int maxTokens) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + githubToken);

        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-4o");
        body.put("messages", List.of(
                Map.of("role", "system", "content", "You are a helpful AI assistant."),
                Map.of("role", "user", "content", prompt)));
        body.put("max_tokens", maxTokens);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            // Mock if token is placeholder
            if (githubToken == null || githubToken.equals("your_github_token") || githubToken.contains("placeholder")) {
                return "AI Service Mock Response: Token not configured.";
            }

            ResponseEntity<Map> response = restTemplate
                    .postForEntity("https://models.inference.ai.azure.com/chat/completions", request, Map.class);
            Map<String, Object> responseBody = response.getBody();
            List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            return (String) message.get("content");

        } catch (Exception e) {
            e.printStackTrace();
            return "Error calling AI service: " + e.getMessage();
        }
    }
}
