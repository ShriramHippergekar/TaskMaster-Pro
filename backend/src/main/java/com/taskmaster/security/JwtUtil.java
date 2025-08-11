package com.taskmaster.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import java.security.Key;
import java.util.Date;

public class JwtUtil {
    private static final Key key = Keys.hmacShaKeyFor("supersecretkeysupersecretkey123".getBytes());
    private static final long EXP = 1000L * 60 * 60 * 24; // 24h

    public static String generateToken(String subject){
        return Jwts.builder().setSubject(subject).setIssuedAt(new Date()).setExpiration(new Date(System.currentTimeMillis()+EXP)).signWith(key).compact();
    }

    public static String validateToken(String token){
        try{
            Jws<Claims> claims = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            return claims.getBody().getSubject();
        }catch(Exception e){
            return null;
        }
    }
}
