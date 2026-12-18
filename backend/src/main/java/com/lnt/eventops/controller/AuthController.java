package com.lnt.eventops.controller;

import com.lnt.eventops.service.PortalSessionService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final String username;
    private final PortalSessionService sessions;
    private final byte[] salt = new byte[16];
    private final byte[] passwordHash;
    private final Map<String, Attempt> attempts = new HashMap<>();

    public AuthController(@Value("${PORTAL_USERNAME:admin}") String username,
                          @Value("${PORTAL_PASSWORD:BmsceDemo2027!}") String password,
                          @Value("${PORTAL_REQUIRE_CONFIGURED_AUTH:false}") boolean requireConfigured,
                          PortalSessionService sessions) {
        if (requireConfigured && ("admin".equals(username) || "BmsceDemo2027!".equals(password)
                || username.isBlank() || password.length() < 12)) {
            throw new IllegalStateException("Configure a unique PORTAL_USERNAME and PORTAL_PASSWORD (12+ characters).");
        }
        this.username = username;
        this.sessions = sessions;
        new SecureRandom().nextBytes(salt);
        this.passwordHash = derive(password);
    }

    public static class Login {
        public String username;
        public String password;
    }

    private byte[] derive(String password) {
        PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 210000, 256);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (Exception ex) {
            throw new IllegalStateException("Password verification unavailable", ex);
        } finally {
            spec.clearPassword();
        }
    }

    private static class Attempt {
        long since = System.currentTimeMillis();
        int count;
    }

    private synchronized boolean allowAttempt(String address) {
        long now = System.currentTimeMillis();
        attempts.entrySet().removeIf(e -> now - e.getValue().since > 300000);
        if (!attempts.containsKey(address) && attempts.size() >= 10000) return false;
        Attempt attempt = attempts.computeIfAbsent(address, k -> new Attempt());
        return ++attempt.count <= 10;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Login input, HttpServletRequest request, HttpServletResponse response) {
        String address = request.getRemoteAddr();
        if (!allowAttempt(address)) {
            return ResponseEntity.status(429).body(Map.of("message", "Too many attempts. Try again in five minutes."));
        }
        boolean validLength = input.password != null && input.password.length() <= 256;
        byte[] candidate = derive(validLength ? input.password : "");
        boolean valid = MessageDigest.isEqual(passwordHash, candidate)
                && username.equals(input.username) && validLength;
        if (!valid) return ResponseEntity.status(401).body(Map.of("message", "Incorrect username or password."));
        synchronized (this) { attempts.remove(address); }
        sessions.invalidate(request);
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, sessions.create(username))
                .body(Map.of("username", username));
    }

    @GetMapping("/session")
    public Map<String, Object> session(HttpServletRequest request) {
        return Map.of("username", sessions.user(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, sessions.invalidate(request))
                .body(Map.of("signedOut", true));
    }
}
