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
        String path = request.getRequestURI();
        if (!("/api/auth/login".equals(path) && "POST".equals(request.getMethod()))) {
            PortalSessionService.Principal principal = sessions.principal(request);
            if (principal == null) {
                reject(response, 401, "Please sign in to continue.");
                return;
            }
            boolean authPath = ("/api/auth/session".equals(path) && "GET".equals(request.getMethod()))
                    || ("/api/auth/logout".equals(path) && "POST".equals(request.getMethod()));
            boolean attendeePath = path.matches("/api/attendee/(profile|events(/[0-9]+/sessions)?|registrations(/[0-9]+/cancel)?)");
            attendeePath |= "GET".equals(request.getMethod()) && path.matches("/api/event-feed/(today|upcoming|today\\.tsv)");
            if ("ATTENDEE".equals(principal.role) && !authPath && !attendeePath) {
                reject(response, 403, "This action requires an administrator.");
                return;
            }
            if ("ADMIN".equals(principal.role) && path.startsWith("/api/attendee/")) {
                reject(response, 403, "Sign in as an attendee to use this workspace.");
                return;
            }
            if (!"ADMIN".equals(principal.role) && !"ATTENDEE".equals(principal.role)) {
                reject(response, 403, "Invalid account role.");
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
