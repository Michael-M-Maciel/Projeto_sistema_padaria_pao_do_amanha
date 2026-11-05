package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.LoginRequestDTO;
import com.paodoamanha.jar.dto.LoginResponseDTO;
import com.paodoamanha.jar.exception.CredenciaisInvalidasException;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final String hashFicticio;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.hashFicticio = passwordEncoder.encode("hash-ficticio");
    }

    public LoginResponseDTO login(LoginRequestDTO dto) {
        Usuario usuario = autenticar(dto.email(), dto.senha());
        String token = jwtService.gerarToken(usuario);
        return new LoginResponseDTO(token, "Bearer", jwtService.getExpiracaoSegundos(), usuario.getNome(), usuario.getPerfil());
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
