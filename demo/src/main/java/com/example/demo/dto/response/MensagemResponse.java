package com.example.demo.dto.response;

import java.time.OffsetDateTime;
import java.util.UUID;

public record MensagemResponse(
        UUID id,
        UUID conversaId,
        UUID remetenteId,
        String nomeRemetente,
        String conteudoTexto,
        String urlImagem,
        OffsetDateTime enviadoEm,
        OffsetDateTime lidoEm
) {

}