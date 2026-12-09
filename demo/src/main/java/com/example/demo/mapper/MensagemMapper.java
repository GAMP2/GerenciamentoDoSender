package com.example.demo.mapper;

import com.example.demo.dto.response.MensagemResponse;
import com.example.demo.entity.Mensagem;
import org.springframework.stereotype.Component;

import java.time.ZoneId;

@Component
public class MensagemMapper {

    public MensagemResponse toResponse(Mensagem mensagem) {
        ZoneId fusoServidor = ZoneId.systemDefault();
        return new MensagemResponse(
                mensagem.getId(),
                mensagem.getConversa().getId(),
                mensagem.getRemetente().getId(),
                mensagem.getRemetente().getNome(),
                mensagem.getConteudo(),
                mensagem.getUrlImagem(),
                mensagem.getEnviadoEm().atZone(fusoServidor).toOffsetDateTime(),
                mensagem.getLidoEm() == null ? null : mensagem.getLidoEm().atZone(fusoServidor).toOffsetDateTime()
        );
    }
}