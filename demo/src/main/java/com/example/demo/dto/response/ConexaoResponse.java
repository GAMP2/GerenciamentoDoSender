package com.example.demo.dto.response;

import com.example.demo.entity.enums.StatusConexao;
import java.time.LocalDateTime;
import java.util.UUID;

// Identificadores da relação e do perfil são independentes; nenhuma entidade de conta é serializada.
public record ConexaoResponse(UUID id, UUID usuarioAId, UUID usuarioBId, StatusConexao status,
                              UUID perfilId, String nome, String username, String avatarUrl,
                              LocalDateTime criadoEm) {}
