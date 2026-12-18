package com.lnt.eventops.config;

import com.lnt.eventops.service.PortalSessionService;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

@Component
@Order(-100)
public class PortalAccessFilter extends OncePerRequestFilter {
    private final PortalSessionService sessions;

    public PortalAccessFilter(PortalSessionService sessions) {
        this.sessions = sessions;
    }
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/") || "OPTIONS".equals(request.getMethod());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        response.setHeader("Cache-Control", "no-store");
        if (!("GET".equals(request.getMethod()) || "HEAD".equals(request.getMethod()))
                && !"1".equals(request.getHeader("X-Portal-Request"))) {
            reject(response, 403, "Missing portal request header.");
            return;
        }
        if (!("/api/auth/login".equals(request.getRequestURI()) && "POST".equals(request.getMethod()))) {
            if (sessions.user(request) == null) {
                reject(response, 401, "Please sign in to continue.");
                return;
            }
        }
        chain.doFilter(request, response);
    }

    private void reject(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write("{\"message\":\"" + message + "\"}");
    }
}
