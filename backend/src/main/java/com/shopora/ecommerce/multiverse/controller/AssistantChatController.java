package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.request.AssistantChatRequest;
import com.shopora.ecommerce.multiverse.response.AssistantChatResponse;
import com.shopora.ecommerce.multiverse.service.AssistantChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/assistant")
public class AssistantChatController {
    private final AssistantChatService assistantChatService;

    @PostMapping("/chat")
    public ResponseEntity<AssistantChatResponse> chat(
            @Valid @RequestBody AssistantChatRequest request,
            Authentication authentication,
            HttpServletRequest servletRequest
    ) {
        boolean signedIn = authentication != null
                && authentication.isAuthenticated()
                && !"anonymousUser".equals(authentication.getName());
        String requester = signedIn
                ? "user:" + authentication.getName()
                : "ip:" + servletRequest.getRemoteAddr();
        return ResponseEntity.ok(assistantChatService.reply(requester, request));
    }
}
