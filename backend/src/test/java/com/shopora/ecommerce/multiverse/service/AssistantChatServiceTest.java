package com.shopora.ecommerce.multiverse.service;

import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import com.google.genai.types.HttpRetryOptions;
import com.shopora.ecommerce.multiverse.repository.ProductRepository;
import com.shopora.ecommerce.multiverse.request.AssistantChatRequest;
import com.shopora.ecommerce.multiverse.response.AssistantChatResponse;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;

class AssistantChatServiceTest {
    @Test
    void reportsMissingGeminiConfigurationWithoutMakingAnExternalRequest() {
        AssistantChatService service = new AssistantChatService(
                mock(ProductRepository.class),
                "",
                "gemini-3.8-flash",
                60_000
        );

        try {
            ResponseStatusException exception = assertThrows(
                    ResponseStatusException.class,
                    () -> service.reply("customer@example.com", new AssistantChatRequest("Jeans", null))
            );

            assertEquals(HttpStatus.SERVICE_UNAVAILABLE, exception.getStatusCode());
        } finally {
            service.close();
        }
    }

    @Test
    void usesGeminiSdkAndPreservesSystemContextAndConversationHistory() throws IOException {
        AtomicReference<String> requestBody = new AtomicReference<>();
        AtomicReference<String> apiKey = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            requestBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            apiKey.set(exchange.getRequestHeaders().getFirst("x-goog-api-key"));
            byte[] response = """
                    {"candidates":[{"content":{"parts":[{"text":"Jeans are available."}],"role":"model"},"finishReason":"STOP"}]}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, response.length);
            try (var responseBody = exchange.getResponseBody()) {
                responseBody.write(response);
            }
        });
        server.start();

        Client client = Client.builder()
                .apiKey("test-gemini-key")
                .httpOptions(HttpOptions.builder()
                        .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                        .timeout(5_000)
                        .build())
                .build();
        AssistantChatService service = new AssistantChatService(
                mock(ProductRepository.class),
                "test-gemini-key",
                "gemini-test",
                5_000,
                client
        );

        try {
            AssistantChatResponse response = service.reply(
                    "customer@example.com",
                    new AssistantChatRequest(
                            "Show me jeans",
                            java.util.List.of(
                                    new AssistantChatRequest.HistoryMessage("user", "Do you have jeans?"),
                                    new AssistantChatRequest.HistoryMessage("assistant", "I can check the catalog.")
                            )
                    )
            );

            assertEquals("Jeans are available.", response.reply());
            assertEquals("test-gemini-key", apiKey.get());
            assertTrue(requestBody.get().contains("You are Shopora's shopping and website-help assistant."));
            assertTrue(requestBody.get().contains("Do you have jeans?"));
            assertTrue(requestBody.get().contains("I can check the catalog."));
            assertTrue(requestBody.get().contains("Show me jeans"));
            assertTrue(requestBody.get().contains("\"role\":\"model\""));
        } finally {
            service.close();
            server.stop(0);
        }
    }

    @Test
    void mapsGeminiRateLimitToServiceUnavailable() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            byte[] response = """
                    {"error":{"code":429,"status":"RESOURCE_EXHAUSTED","message":"quota exceeded"}}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(429, response.length);
            try (var responseBody = exchange.getResponseBody()) {
                responseBody.write(response);
            }
        });
        server.start();

        Client client = Client.builder()
                .apiKey("test-gemini-key")
                .httpOptions(HttpOptions.builder()
                        .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                        .timeout(5_000)
                        .build())
                .build();
        AssistantChatService service = new AssistantChatService(
                mock(ProductRepository.class),
                "test-gemini-key",
                "gemini-test",
                5_000,
                client
        );

        try {
            ResponseStatusException exception = assertThrows(
                    ResponseStatusException.class,
                    () -> service.reply(
                            "customer@example.com",
                            new AssistantChatRequest("Jeans", null)
                    )
            );

            assertEquals(HttpStatus.SERVICE_UNAVAILABLE, exception.getStatusCode());
            assertEquals("The AI assistant is busy. Please try again shortly.", exception.getReason());
        } finally {
            service.close();
            server.stop(0);
        }
    }

    @Test
    void mapsRejectedGeminiCredentialsToConfigurationError() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            byte[] response = """
                    {"error":{"code":403,"status":"PERMISSION_DENIED","message":"API key rejected"}}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(403, response.length);
            try (var responseBody = exchange.getResponseBody()) {
                responseBody.write(response);
            }
        });
        server.start();

        Client client = Client.builder()
                .apiKey("invalid-test-key")
                .httpOptions(HttpOptions.builder()
                        .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                        .timeout(5_000)
                        .build())
                .build();
        AssistantChatService service = new AssistantChatService(
                mock(ProductRepository.class),
                "invalid-test-key",
                "gemini-test",
                5_000,
                client
        );

        try {
            ResponseStatusException exception = assertThrows(
                    ResponseStatusException.class,
                    () -> service.reply(
                            "customer@example.com",
                            new AssistantChatRequest("Jeans", null)
                    )
            );

            assertEquals(HttpStatus.SERVICE_UNAVAILABLE, exception.getStatusCode());
            assertEquals(
                    "Gemini rejected the API key or account access. Check GEMINI_API_KEY and Google AI Studio access.",
                    exception.getReason()
            );
        } finally {
            service.close();
            server.stop(0);
        }
    }

    @Test
    void reportsTemporaryGeminiErrorsWithoutRetrying() throws IOException {
        AtomicReference<Integer> requestCount = new AtomicReference<>(0);
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            requestCount.updateAndGet(count -> count + 1);
            byte[] response = """
                    {"error":{"code":503,"status":"UNAVAILABLE","message":"temporarily unavailable"}}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(503, response.length);
            try (var responseBody = exchange.getResponseBody()) {
                responseBody.write(response);
            }
        });
        server.start();

        Client client = Client.builder()
                .apiKey("test-gemini-key")
                .httpOptions(HttpOptions.builder()
                        .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                        .timeout(5_000)
                        .retryOptions(HttpRetryOptions.builder().attempts(1).build())
                        .build())
                .build();
        AssistantChatService service = new AssistantChatService(
                mock(ProductRepository.class),
                "test-gemini-key",
                "gemini-test",
                5_000,
                client
        );

        try {
            ResponseStatusException exception = assertThrows(
                    ResponseStatusException.class,
                    () -> service.reply(
                            "customer@example.com",
                            new AssistantChatRequest("Jeans", null)
                    )
            );

            assertEquals(HttpStatus.SERVICE_UNAVAILABLE, exception.getStatusCode());
            assertEquals(
                    "Gemini is temporarily unavailable. Please try again shortly.",
                    exception.getReason()
            );
            assertEquals(1, requestCount.get());
        } finally {
            service.close();
            server.stop(0);
        }
    }

    @Test
    void mapsGeminiSdkTimeoutToGatewayTimeout() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            try {
                Thread.sleep(2_000);
                byte[] response = """
                        {"candidates":[{"content":{"parts":[{"text":"late response"}],"role":"model"},"finishReason":"STOP"}]}
                        """.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, response.length);
                try (var responseBody = exchange.getResponseBody()) {
                    responseBody.write(response);
                }
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
            }
        });
        server.start();

        Client client = Client.builder()
                .apiKey("test-gemini-key")
                .httpOptions(HttpOptions.builder()
                        .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                        .timeout(500)
                        .retryOptions(HttpRetryOptions.builder().attempts(1).build())
                        .build())
                .build();
        AssistantChatService service = new AssistantChatService(
                mock(ProductRepository.class),
                "test-gemini-key",
                "gemini-test",
                500,
                client
        );

        try {
            ResponseStatusException exception = assertThrows(
                    ResponseStatusException.class,
                    () -> service.reply(
                            "customer@example.com",
                            new AssistantChatRequest("Hi", null)
                    )
            );

            assertEquals(HttpStatus.GATEWAY_TIMEOUT, exception.getStatusCode());
            assertEquals(
                    "The AI assistant did not respond in time. Please try again.",
                    exception.getReason()
            );
        } finally {
            service.close();
            server.stop(0);
        }
    }

    @Test
    void mapsGeminiHttp504ToGatewayTimeout() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            byte[] response = """
                    {"error":{"code":504,"status":"DEADLINE_EXCEEDED","message":"upstream timeout"}}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(504, response.length);
            try (var responseBody = exchange.getResponseBody()) {
                responseBody.write(response);
            }
        });
        server.start();

        Client client = Client.builder()
                .apiKey("test-gemini-key")
                .httpOptions(HttpOptions.builder()
                        .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                        .timeout(5_000)
                        .retryOptions(HttpRetryOptions.builder().attempts(1).build())
                        .build())
                .build();
        AssistantChatService service = new AssistantChatService(
                mock(ProductRepository.class),
                "test-gemini-key",
                "gemini-test",
                5_000,
                client
        );

        try {
            ResponseStatusException exception = assertThrows(
                    ResponseStatusException.class,
                    () -> service.reply(
                            "customer@example.com",
                            new AssistantChatRequest("Reply with Hello", null)
                    )
            );

            assertEquals(HttpStatus.GATEWAY_TIMEOUT, exception.getStatusCode());
            assertEquals(
                    "The AI assistant did not respond in time. Please try again.",
                    exception.getReason()
            );
        } finally {
            service.close();
            server.stop(0);
        }
    }
}
