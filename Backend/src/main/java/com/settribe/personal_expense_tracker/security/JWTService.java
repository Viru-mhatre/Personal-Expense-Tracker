package com.settribe.personal_expense_tracker.security;

import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JWTService {

    private final SecretKey signingKey;
    private final JwtParser jwtParser;
    private final long expiration;

    // Decode signing key and build thread-safe JwtParser once at startup
    public JWTService(
            @Value("${app.jwt.secret:${JWT_SECRET}}") String secret,
            @Value("${app.jwt.expiration:86400000}") long expiration) {

        byte[] keyBytes = Decoders.BASE64.decode(secret);
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        this.jwtParser = Jwts.parser()
                .verifyWith(this.signingKey)
                .build();
        this.expiration = expiration;
    }

    public String generateToken(String email) {

        long now = System.currentTimeMillis();

        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date(now))
                .expiration(new Date(now + expiration))
                .signWith(signingKey)
                .compact();
    }

    public String extractUsername(String token) {

        return jwtParser
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }
}
