package com.cdac.gd.controller;

import com.cdac.gd.service.AiEvaluationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiController {

    @Autowired
    private AiEvaluationService aiService;

    @PostMapping("/evaluate")
    public ResponseEntity<String> evaluate(@RequestBody Map<String, String> payload) {
        String transcript = payload.get("transcript");
        return ResponseEntity.ok(aiService.generateReport(transcript));
    }
}
