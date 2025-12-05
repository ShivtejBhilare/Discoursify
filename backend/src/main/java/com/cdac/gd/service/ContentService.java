package com.cdac.gd.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Service
public class ContentService {

    @Value("${news.api.key:6376163a8aea44618e5a0ed725aec3b1}")
    private String newsApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String NEWS_API_URL = "https://newsapi.org/v2/everything";

    public Map<String, Object> getNews(String query) {
        System.out.println("DEBUG: getNews called with query: " + query);
        String url = UriComponentsBuilder.fromUriString(NEWS_API_URL)
                .queryParam("q", query)
                .queryParam("apiKey", newsApiKey)
                .queryParam("sortBy", "relevancy")
                .toUriString();

        try {
            System.out.println("DEBUG: Requesting URL: " + url.replace(newsApiKey, "HIDDEN_KEY"));
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);

            if (response == null) {
                System.out.println("DEBUG: Received NULL response from NewsAPI");
            } else {
                System.out.println("DEBUG: Received response status: " + response.get("status"));
                System.out.println("DEBUG: Total results: " + response.get("totalResults"));
            }

            return response;
        } catch (Exception e) {
            System.err.println("ERROR: NewsAPI request failed: " + e.getMessage());
            e.printStackTrace();
            return Map.of("status", "error", "message", e.getMessage());
        }
    }

    public Map<String, Object> getTopHeadlines(String category) {
        System.out.println("DEBUG: getTopHeadlines called for category: " + category);
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl("https://newsapi.org/v2/top-headlines")
                .queryParam("country", "us") // Default to US for better coverage
                .queryParam("apiKey", newsApiKey);

        if (category != null && !category.equalsIgnoreCase("All")) {
            builder.queryParam("category", category.toLowerCase());
        }

        String url = builder.toUriString();

        try {
            System.out.println("DEBUG: Requesting Headlines URL: " + url.replace(newsApiKey, "HIDDEN_KEY"));
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);

            if (response == null) {
                System.out.println("DEBUG: Received NULL response from NewsAPI Headlines");
            } else {
                System.out.println("DEBUG: Headlines response status: " + response.get("status"));
                System.out.println("DEBUG: Total results: " + response.get("totalResults"));
            }

            return response;
        } catch (Exception e) {
            System.err.println("ERROR: NewsAPI Headlines request failed: " + e.getMessage());
            e.printStackTrace();
            return Map.of("status", "error", "message", e.getMessage());
        }
    }
}
