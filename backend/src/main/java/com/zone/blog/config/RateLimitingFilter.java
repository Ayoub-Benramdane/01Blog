package com.zone.blog.config;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class RateLimitingFilter extends OncePerRequestFilter {

    // Store buckets for IP-based rate limiting (login/register)
    private final Map<String, Bucket> ipBuckets = new ConcurrentHashMap<>();

    // Store buckets for user-based rate limiting (authenticated endpoints)
    private final Map<String, Bucket> userBuckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String requestURI = request.getRequestURI();

        // Check if this is a login or register endpoint
        if (requestURI.endsWith("/login") || requestURI.endsWith("/register")) {
            // Apply IP-based rate limiting (10 requests per minute)
            String clientIP = getClientIP(request);
            Bucket bucket = ipBuckets.computeIfAbsent(clientIP, k -> createIPBucket());

            if (!bucket.tryConsume(1)) {
                sendRateLimitError(response, "Too many login/register attempts. Please try again later.");
                return;
            }
        } else {
            // Apply user-based rate limiting for authenticated endpoints (5 requests per minute)
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            
            // Only apply rate limiting if user is authenticated
            if (authentication != null && authentication.isAuthenticated()
                    && !authentication.getPrincipal().equals("anonymousUser")) {

                String username = authentication.getName();
                Bucket bucket = userBuckets.computeIfAbsent(username, k -> createUserBucket());

                if (!bucket.tryConsume(1)) {
                    sendRateLimitError(response,
                            "Too many requests. Please slow down and try again in a moment.");
                    return;
                }
            }
        }

        filterChain.doFilter(request, response);
    }

    /**
     * Creates a bucket for IP-based rate limiting: 10 requests per minute
     */
    private Bucket createIPBucket() {
        Bandwidth limit = Bandwidth.builder()
                .capacity(10)
                .refillIntervally(10, Duration.ofMinutes(1))
                .build();
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }

    /**
     * Creates a bucket for user-based rate limiting: 5 requests per minute
     */
    private Bucket createUserBucket() {
        Bandwidth limit = Bandwidth.builder()
                .capacity(10)
                .refillIntervally(1, Duration.ofSeconds(2))
                .build();
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }

    /**
     * Extracts the client IP address from the request, considering proxy headers
     */
    private String getClientIP(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }

        String xRealIP = request.getHeader("X-Real-IP");
        if (xRealIP != null && !xRealIP.isEmpty()) {
            return xRealIP;
        }

        return request.getRemoteAddr();
    }

    /**
     * Sends a 429 Too Many Requests error response
     */
    private void sendRateLimitError(HttpServletResponse response, String message) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType("application/json");
        response.getWriter().write(String.format("{\"error\": \"%s\"}", message));
    }
}
