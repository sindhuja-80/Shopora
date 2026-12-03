package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.response.AssistantChatResponse;
import com.shopora.ecommerce.multiverse.service.AssistantChatService;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.standaloneSetup;

class AssistantChatControllerTest {
    @Test
    void keepsChatEndpointRequestAndResponseContract() throws Exception {
        AssistantChatService assistantChatService = mock(AssistantChatService.class);
        when(assistantChatService.reply(eq("ip:127.0.0.1"), any()))
                .thenReturn(new AssistantChatResponse("Jeans are available."));
        MockMvc mockMvc = standaloneSetup(new AssistantChatController(assistantChatService)).build();

        mockMvc.perform(post("/api/assistant/chat")
                        .contentType("application/json")
                        .content("""
                                {
                                  "message": "Show me jeans",
                                  "history": [
                                    {"role": "user", "content": "Do you have jeans?"},
                                    {"role": "assistant", "content": "I can check the catalog."}
                                  ]
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").value("Jeans are available."));

        verify(assistantChatService).reply(eq("ip:127.0.0.1"), any());
    }
}
