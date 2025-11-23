package com.cdac.gd.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class KafkaConsumerService {

    @Autowired
    private AiEvaluationService aiService;

    @KafkaListener(topics = "gd-transcripts", groupId = "gd-group")
    public void listen(String message) {
        System.out.println("Received Message in group gd-group: " + message);
        // Trigger AI evaluation asynchronously
        // In a real app, we might batch these or check if the session is over.
        // For now, just log or do a quick check.
        String report = aiService.generateReport(message);
        System.out.println("AI Report: " + report);
    }
}
