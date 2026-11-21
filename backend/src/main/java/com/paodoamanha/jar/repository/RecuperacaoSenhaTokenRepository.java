package com.paodoamanha.jar.repository;

import com.paodoamanha.jar.model.RecuperacaoSenhaToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RecuperacaoSenhaTokenRepository extends JpaRepository<RecuperacaoSenhaToken, Long> {

    Optional<RecuperacaoSenhaToken> findByTokenHashAndUsadoFalse(String tokenHash);
}
