package com.paodoamanha.jar.service;

import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Usuario usuarioLogado() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));
    }

    public Usuario atualizarNome(String nome) {
        Usuario usuario = usuarioLogado();
        usuario.setNome(nome.trim());
        return usuarioRepository.save(usuario);
    }
}
