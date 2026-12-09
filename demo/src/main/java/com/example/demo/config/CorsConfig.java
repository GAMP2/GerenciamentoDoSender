package com.example.demo.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.util.WebUtils;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.ArrayList;
import java.util.List;

@Configuration
public class CorsConfig implements WebMvcConfigurer, HandlerInterceptor {

    private final List<String> origensPermitidas;

    public CorsConfig(@Value("${SENDER_WEB_ORIGIN:}") String origemPublica) {
        List<String> origens = new ArrayList<>(List.of("http://127.0.0.1:4173", "http://localhost:4173"));
        if (!origemPublica.isBlank()) origens.add(origemPublica.strip());
        origensPermitidas = List.copyOf(origens);
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(origensPermitidas.toArray(new String[0]))
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("Content-Type", "X-Sender-Request")
                .allowCredentials(true);
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/auth/**", "/usuarios", "/usuarios/**", "/conexoes/**", "/bloqueios/**", "/conversas/**", "/mensagens/**");
    }

    @Override
    public boolean preHandle(HttpServletRequest requisicao, HttpServletResponse resposta, Object handler) throws Exception {
        resposta.setHeader("Cache-Control", "no-store");
        String origem = requisicao.getHeader("Origin");
        boolean origemIndevida = origem != null && !origensPermitidas.contains(origem)
                && !WebUtils.isSameOrigin(new ServletServerHttpRequest(requisicao));
        boolean envioSemCabecalho = List.of("POST", "PUT", "PATCH", "DELETE").contains(requisicao.getMethod())
                && !"1".equals(requisicao.getHeader("X-Sender-Request"));
        if (origemIndevida || envioSemCabecalho) {
            resposta.setStatus(HttpServletResponse.SC_FORBIDDEN);
            resposta.setContentType("application/json;charset=UTF-8");
            resposta.getWriter().write("{\"mensagem\":\"Não foi possível concluir esta solicitação.\"}");
            return false;
        }
        return true;
    }
}
