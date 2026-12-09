package com.example.demo.service;

import com.example.demo.dto.response.MensagemResponse;
import com.example.demo.mapper.MensagemMapper;
import com.example.demo.entity.Conversa;
import com.example.demo.entity.Mensagem;
import com.example.demo.entity.Usuario;
import com.example.demo.repository.MensagemRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class MensagemService {

    private final MensagemRepository mensagemRepository;
    private final ConversaService conversaService;
    private final UsuarioRepository usuarioRepository;
    private final MensagemMapper mensagemMapper;

    public MensagemService(MensagemRepository mensagemRepository,
                           ConversaService conversaService,
                           UsuarioRepository usuarioRepository,
                           MensagemMapper mensagemMapper) {
        this.mensagemRepository = mensagemRepository;
        this.conversaService = conversaService;
        this.usuarioRepository = usuarioRepository;
        this.mensagemMapper = mensagemMapper;
    }
    @Transactional(readOnly = true)
    public List<MensagemResponse> listarPorConversa(UUID conversaId, UUID usuarioId) {
        Conversa conversa = conversaService.exigirAcesso(conversaId, usuarioId);
        return mensagemRepository.findByConversaOrderByEnviadoEmAscIdAsc(conversa).stream()
                .map(mensagemMapper::toResponse)
                .toList();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public MensagemResponse enviarMensagem(UUID conversaId, UUID remetenteId, String conteudo) {
        if (conteudo == null || conteudo.isBlank() || conteudo.length() > 4000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escreva uma mensagem de até 4000 caracteres.");
        }
        Conversa conversa = conversaService.exigirAcessoParaEscrita(conversaId, remetenteId);
        Usuario remetente = usuarioRepository.getReferenceById(remetenteId);
        Mensagem mensagem = new Mensagem();
        mensagem.setConversa(conversa);
        mensagem.setRemetente(remetente);
        mensagem.setConteudo(conteudo.strip());
        mensagem.setEnviadoEm(LocalDateTime.now());
        return mensagemMapper.toResponse(mensagemRepository.saveAndFlush(mensagem));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void marcarComoLidas(UUID conversaId, UUID usuarioId) {
        Conversa conversa = conversaService.exigirAcessoParaEscrita(conversaId, usuarioId);
        LocalDateTime agora = LocalDateTime.now();
        mensagemRepository.findByConversaAndLidoEmIsNull(conversa).stream()
                .filter(mensagem -> !mensagem.getRemetente().getId().equals(usuarioId))
                .forEach(mensagem -> mensagem.setLidoEm(agora));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void deletarMensagem(UUID id, UUID usuarioId) {
        Mensagem mensagem = mensagemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mensagem não encontrada."));
        conversaService.exigirAcessoParaEscrita(mensagem.getConversa().getId(), usuarioId);
        if (!mensagem.getRemetente().getId().equals(usuarioId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Esta ação não está disponível.");
        }
        mensagemRepository.delete(mensagem);
    }
}
