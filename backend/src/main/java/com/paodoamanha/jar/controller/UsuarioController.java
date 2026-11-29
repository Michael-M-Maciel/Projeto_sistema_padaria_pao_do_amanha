package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.dto.AtualizarPerfilDTO;
import com.paodoamanha.jar.dto.UsuarioResponseDTO;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponseDTO> usuarioAtual() {
        Usuario usuario = usuarioService.usuarioLogado();
        return ResponseEntity.ok(new UsuarioResponseDTO(
                usuario.getIdUsuario(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getNumero(),
                usuario.getPerfil()
        ));
    }

    @PatchMapping("/me")
    public ResponseEntity<UsuarioResponseDTO> atualizarPerfil(@Valid @RequestBody AtualizarPerfilDTO dto) {
        Usuario usuario = usuarioService.atualizarNome(dto.nome());
        return ResponseEntity.ok(new UsuarioResponseDTO(
                usuario.getIdUsuario(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getNumero(),
                usuario.getPerfil()
        ));
    }
}
