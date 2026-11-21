package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.dto.RedefinirSenhaDTO;
import com.paodoamanha.jar.dto.SolicitarRecuperacaoDTO;
import com.paodoamanha.jar.service.RecuperacaoSenhaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class RecuperacaoSenhaController {

    private final RecuperacaoSenhaService recuperacaoSenhaService;

    public RecuperacaoSenhaController(RecuperacaoSenhaService recuperacaoSenhaService) {
        this.recuperacaoSenhaService = recuperacaoSenhaService;
    }

    @PostMapping("/recuperar-senha")
    public ResponseEntity<Map<String, String>> solicitar(@Valid @RequestBody SolicitarRecuperacaoDTO dto) {
        return ResponseEntity.ok(Map.of("mensagem", recuperacaoSenhaService.solicitar(dto)));
    }

    @PostMapping("/redefinir-senha")
    public ResponseEntity<Void> redefinir(@Valid @RequestBody RedefinirSenhaDTO dto) {
        recuperacaoSenhaService.redefinir(dto);
        return ResponseEntity.noContent().build();
    }
}
