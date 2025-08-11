package com.taskmaster.security;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class JwtFilter implements Filter {
    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest request = (HttpServletRequest) req;
        HttpServletResponse response = (HttpServletResponse) res;

        String path = request.getRequestURI();
        // allow public endpoints
        if(path.startsWith("/api/auth") || path.startsWith("/api/public") || path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs")){
            chain.doFilter(req,res);
            return;
        }

        String auth = request.getHeader("Authorization");
        if(auth != null && auth.startsWith("Bearer ")){
            String token = auth.substring(7);
            String subject = JwtUtil.validateToken(token);
            if(subject != null){
                // allow through, optionally set attribute
                request.setAttribute("userEmail", subject);
                chain.doFilter(req,res);
                return;
            }
        }

        response.setStatus(401);
        response.getWriter().write("Unauthorized");
    }
}
