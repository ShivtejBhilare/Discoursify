package com.cdac.gd.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Service
public class ContentService {

    @Value("${news.api.key}")
    private String newsApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String NEWS_API_URL = "https://newsapi.org/v2/everything";

    public Map<String, Object> getNews(String query) {
        String url = UriComponentsBuilder.fromHttpUrl(NEWS_API_URL)
                .queryParam("q", query)
                .queryParam("apiKey", newsApiKey)
                .queryParam("sortBy", "relevancy")
                .toUriString();

        try {
            return restTemplate.getForObject(url, Map.class);
        } catch (Exception e) {
            e.printStackTrace();
            return Map.of("status", "error", "message", e.getMessage());
        }
    }
}
