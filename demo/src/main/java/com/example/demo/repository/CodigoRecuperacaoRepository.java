package com.example.demo.repository;

import com.example.demo.entity.CodigoRecuperacao;
import com.example.demo.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CodigoRecuperacaoRepository extends JpaRepository<CodigoRecuperacao, UUID> {
    Optional<Usuario> findByEmail(String email);
    Optional<CodigoRecuperacao> findTopByEmailAndCodigoAndUsadoFalseOrderByExpiraEmDesc(String email, String codigo);
}