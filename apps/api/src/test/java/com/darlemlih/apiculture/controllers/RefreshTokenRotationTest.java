package com.darlemlih.apiculture.controllers;

import com.darlemlih.apiculture.dto.auth.RegisterRequest;
import com.darlemlih.apiculture.entities.User;
import com.darlemlih.apiculture.repositories.UserRepository;
import com.darlemlih.apiculture.security.JwtUtils;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("h2")
@AutoConfigureMockMvc
@Transactional
class RefreshTokenRotationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired UserRepository userRepository;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired JwtUtils jwtUtils;

    private String register(String email) throws Exception {
        RegisterRequest reg = new RegisterRequest();
        reg.setName("Rotation User");
        reg.setEmail(email);
        reg.setPassword("Password123!");
        reg.setPhone("123456789");
        String body = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("refreshToken").asText();
    }

    private ResultActions refresh(String token) throws Exception {
        return mockMvc.perform(post("/api/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("refreshToken", token))));
    }

    @Test
    @DisplayName("Refresh rotates the token and the old one stops working")
    void rotationInvalidatesOldToken() throws Exception {
        String first = register("rotate@example.com");

        User user = userRepository.findByEmail("rotate@example.com").orElseThrow();
        assertEquals(64, user.getRefreshToken().length(), "stored as a SHA-256 hex digest");
        assertFalse(user.getRefreshToken().contains(first), "raw token is not stored");

        String body = refresh(first).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode json = objectMapper.readTree(body);
        String second = json.get("refreshToken").asText();

        refresh(first).andExpect(status().isUnauthorized());
        refresh(second).andExpect(status().isOk());
    }

    @Test
    @DisplayName("A BCrypt hash stored before the switch is still accepted once")
    void legacyBcryptHashStillAccepted() throws Exception {
        register("legacy@example.com");
        User user = userRepository.findByEmail("legacy@example.com").orElseThrow();
        String legacyToken = jwtUtils.generateRefreshToken(user);
        user.setRefreshToken(passwordEncoder.encode(legacyToken));
        userRepository.save(user);

        refresh(legacyToken).andExpect(status().isOk());
        assertEquals(64, userRepository.findByEmail("legacy@example.com").orElseThrow()
                .getRefreshToken().length(), "rotated to SHA-256");
        refresh(legacyToken).andExpect(status().isUnauthorized());
    }
}
