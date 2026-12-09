package com.example.demo.dto.response;

import com.example.demo.entity.Interesses;
import com.example.demo.entity.enums.Objetivo;

import java.util.List;
import java.util.Set;
import java.util.UUID;

public record PerfilFeedResponse(
        UUID id,
        String nome,
        String username,
        int idade,
        String biografia,
        Objetivo objetivo,
        String avatarUrl,
        String bannerUrl,
        String musicaTitulo,
        String musicaArtista,
        String musicaCapaUrl,
        Set<Interesses> interesses,
        List<String> interessesEmComum,
        int totalEmComum,
        String amizade
) {}