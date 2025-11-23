package com.cdac.gd.controller;

import com.cdac.gd.service.ContentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/content")
@CrossOrigin(origins = "*")
public class ContentController {

    @Autowired
    private ContentService contentService;

    @GetMapping("/news")
    public ResponseEntity<Map<String, Object>> getNews(@RequestParam String query) {
        return ResponseEntity.ok(contentService.getNews(query));
    }
}
