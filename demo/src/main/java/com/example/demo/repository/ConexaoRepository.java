package com.example.demo.repository;

import com.example.demo.entity.Conexao;
import com.example.demo.entity.Usuario;
import com.example.demo.entity.enums.StatusConexao;
import com.example.demo.entity.enums.TipoConexao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConexaoRepository extends JpaRepository<Conexao, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM Conexao c WHERE c.id = :id")
    Optional<Conexao> buscarParaAtualizacao(@Param("id") UUID id);

    // Existe uma conexão com esse status entre A e B?
    Optional<Conexao> findByUsuarioAAndUsuarioBAndStatus(Usuario usuarioA, Usuario usuarioB, StatusConexao status);

    @Query("SELECT c FROM Conexao c WHERE (c.usuarioA = :u1 AND c.usuarioB = :u2) OR (c.usuarioA = :u2 AND c.usuarioB = :u1)")
    Optional<Conexao> buscarEntreUsuarios(@Param("u1") Usuario u1, @Param("u2") Usuario u2);

    @Query("SELECT c FROM Conexao c WHERE ((c.usuarioA.id = :a AND c.usuarioB.id = :b) OR (c.usuarioA.id = :b AND c.usuarioB.id = :a)) AND c.tipo = :tipo ORDER BY c.criadoEm DESC")
    List<Conexao> listarEntreUsuarios(@Param("a") UUID a, @Param("b") UUID b, @Param("tipo") TipoConexao tipo);

    // Lista conexões ativas (amigos ou matches) do usuário
    @Query("SELECT c FROM Conexao c WHERE (c.usuarioA.id = :usuarioId OR c.usuarioB.id = :usuarioId) AND c.status = :status")
    List<Conexao> listarPorUsuarioEStatus(@Param("usuarioId") UUID usuarioId, @Param("status") StatusConexao status);

    // Solicitações pendentes recebidas (usuarioB é quem recebe)
    List<Conexao> findByUsuarioBIdAndStatus(UUID usuarioBId, StatusConexao status);

    // Solicitações pendentes enviadas (usuarioA é quem solicitou)
    List<Conexao> findByUsuarioAIdAndStatus(UUID usuarioAId, StatusConexao status);
}
