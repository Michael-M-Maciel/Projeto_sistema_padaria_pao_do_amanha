package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.CadastroRequestDTO;
import com.paodoamanha.jar.exception.EmailJaCadastradoException;
import com.paodoamanha.jar.exception.NumeroJaCadastradoException;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class CadastroService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public CadastroService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // O cadastro público cria sempre um CLIENTE; os demais perfis não podem ser escolhidos aqui
    public Usuario cadastrar(CadastroRequestDTO dto) {
        String email = dto.email().trim().toLowerCase();
        String numero = dto.numero() == null ? "" : dto.numero().replaceAll("\\D", "");
        if (numero.length() < 10 || numero.length() > 13) {
            throw new IllegalArgumentException("Informe o WhatsApp com DDD. Exemplo: (81) 98888-7766.");
        }

        if (usuarioRepository.existsByEmail(email)) {
            throw new EmailJaCadastradoException();
        }
        if (usuarioRepository.existsByNumero(numero)) {
            throw new NumeroJaCadastradoException();
        }

        Usuario usuario = new Usuario(
                dto.nome().trim(),
                email,
                numero,
                passwordEncoder.encode(dto.senha()),
                Perfil.CLIENTE
        );

        try {
            return usuarioRepository.save(usuario);
        } catch (DataIntegrityViolationException e) {
            // Dois cadastros simultâneos com o mesmo e-mail: a restrição única do banco barra o segundo
            if (usuarioRepository.existsByEmail(email)) {
                throw new EmailJaCadastradoException();
            }
            if (usuarioRepository.existsByNumero(numero)) {
                throw new NumeroJaCadastradoException();
            }
            throw e;
        }
    }
}