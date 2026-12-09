package com.example.demo.dto.response;

import com.example.demo.entity.Interesses;
import java.util.List;
import java.util.Set;
import java.util.UUID;

// Não expõe dados da conta, nascimento, telefone ou senha ao visitante.
public record PerfilResponse(
        UUID id, String nome, String username, String biografia,
        String avatarUrl, String bannerUrl, String musicaTitulo,
        String musicaArtista, String musicaCapaUrl, Set<Interesses> interesses,
        List<UUID> interessesEmComum, List<DestaqueResponse> destaques,
        String amizade, boolean proprio, UUID conexaoId
) {}
