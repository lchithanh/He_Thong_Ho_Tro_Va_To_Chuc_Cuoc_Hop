
package com.example.demo.config;

import com.example.demo.security.JwtAuthenticationFilter;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter> jwtFilterRegistration(
            JwtAuthenticationFilter filter) {

        FilterRegistrationBean<JwtAuthenticationFilter> registration = new FilterRegistrationBean<>();

        registration.setFilter(filter);
        registration.setEnabled(false);

        return registration;
    }

    // Cấu hình CORS cho ReactJS
    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.websocket.allowed-origins:http://localhost:5173,http://127.0.0.1:5173}") List<String> nguonWebSocket) {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration
                .setAllowedOrigins(
                        List.of("http://localhost:5173"));
        configuration.setAllowedOrigins(nguonWebSocket);

        configuration
                .setAllowedMethods(
                        List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        configuration
                .setAllowedHeaders(
                        List.of("*"));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

        CorsConfiguration websocket = new CorsConfiguration(configuration);
        websocket.setAllowedOrigins(nguonWebSocket);
        source.registerCorsConfiguration("/ws", websocket);
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationFilter jwtAuthenticationFilter,
            @Qualifier("corsConfigurationSource") CorsConfigurationSource corsConfigurationSource)
            throws Exception {

        http
                // Bật CORS
                .cors(cors -> cors.configurationSource(corsConfigurationSource))

                .csrf(csrf -> csrf.disable())

                .exceptionHandling(
                        ex -> ex
                                .authenticationEntryPoint(
                                        new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))

                .sessionManagement(
                        session -> session
                                .sessionCreationPolicy(
                                        SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(
                        auth -> auth
                                // JWT được kiểm tra ở gói STOMP CONNECT sau khi nâng cấp WebSocket.
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/ws",
                                        "/api/health",
                                        "/api/loi-moi-khach/danh-sach",
                                        "/api/loi-moi-khach/cap-nhat",
                                        "/api/loi-moi-khach",
                                        "/api/loi-moi-khach/giay-moi",
                                        "/api/loi-moi-khach/phong",
                                        "/api/loi-moi-khach/pdf/*/*",
                                        "/api/loi-moi-khach/ho-so-zip",
                                        "/api/loi-moi-khach/tai-lieu/*")
                                .permitAll()
                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/loi-moi-khach/phan-hoi",
                                        "/api/loi-moi-khach/phong",
                                        "/api/loi-moi-khach/dang-nhap",
                                        "/api/loi-moi-khach/dang-xuat")
                                .permitAll()
                                .requestMatchers("/api/auth/**")
                                .permitAll()
                                .requestMatchers("/error")
                                .permitAll()
                                .requestMatchers("/api/admin/**")
                                .hasRole("ADMIN")
                                .requestMatchers("/api/meetings/**")
                                .authenticated()
                                .requestMatchers("/api/lich-hop/**")
                                .authenticated()
                                .anyRequest()
                                .authenticated())

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
