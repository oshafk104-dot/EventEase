package com.lnt.eventops.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;

/** Shared, revocable sessions work across multiple application instances. */
@Service
public class PortalSessionService {
    private static final String COOKIE = "EVENTEASE_SESSION";
    private static final int LIFETIME = 1800;
    private final JdbcTemplate jdbc;
    private final SecureRandom random = new SecureRandom();
    private final boolean secure;

    public PortalSessionService(JdbcTemplate jdbc,
            @Value("${server.servlet.session.cookie.secure:false}") boolean secure) {
        this.jdbc = jdbc;
        this.secure = secure;
    }

    @PostConstruct
    public void initialize() {
        jdbc.execute("CREATE TABLE IF NOT EXISTS portal_session (token_hash CHAR(64) PRIMARY KEY, username VARCHAR(120) NOT NULL, expires_at BIGINT NOT NULL)");
    }

    public String create(String username) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        jdbc.update("DELETE FROM portal_session WHERE expires_at < ?", System.currentTimeMillis());
        jdbc.update("INSERT INTO portal_session (token_hash, username, expires_at) VALUES (?, ?, ?)",
                hash(token), username, System.currentTimeMillis() + LIFETIME * 1000L);
        return cookie(token, LIFETIME);
    }

    public String user(HttpServletRequest request) {
        String token = token(request);
        if (token == null) return null;
        List<String> users = jdbc.query("SELECT username FROM portal_session WHERE token_hash = ? AND expires_at > ?",
                (rs, row) -> rs.getString(1), hash(token), System.currentTimeMillis());
        return users.isEmpty() ? null : users.get(0);
    }

    public String invalidate(HttpServletRequest request) {
        String token = token(request);
        if (token != null) jdbc.update("DELETE FROM portal_session WHERE token_hash = ?", hash(token));
        return cookie("", 0);
    }

    private String token(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        for (Cookie cookie : request.getCookies()) {
            if (COOKIE.equals(cookie.getName()) && cookie.getValue().matches("[A-Za-z0-9_-]{43}")) return cookie.getValue();
        }
        return null;
    }

    private String cookie(String value, int age) {
        return ResponseCookie.from(COOKIE, value).httpOnly(true).secure(secure)
                .sameSite("Lax").path("/").maxAge(age).build().toString();
    }

    private String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            StringBuilder result = new StringBuilder(64);
            for (byte b : digest) result.append(String.format("%02x", b & 0xff));
            return result.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Session hashing unavailable", e);
        }
    }
}
