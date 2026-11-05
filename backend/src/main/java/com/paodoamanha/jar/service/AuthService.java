package com.paodoamanha.jar.service;

import com.paodoamanha.jar.exception.CredenciaisInvalidasException;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final String hashFicticio;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.hashFicticio = passwordEncoder.encode("hash-ficticio");
    }

    public Usuario autenticar(String email, String senha) {
        String emailNormalizado = email.trim().toLowerCase();
        Usuario usuario = usuarioRepository.findByEmail(emailNormalizado).orElse(null);

        // Compara com um hash fictício para o tempo de resposta não revelar se o e-mail existe
        if (usuario == null) {
            passwordEncoder.matches(senha, hashFicticio);
            throw new CredenciaisInvalidasException();
        }

        boolean senhaCorreta = passwordEncoder.matches(senha, usuario.getSenhaHash());
        if (!senhaCorreta || !usuario.getAtivo()) {
            throw new CredenciaisInvalidasException();
        }

        return usuario;
    }
}
