package com.paodoamanha.jar.config;

import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.model.enums.Perfil;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
public class CargaUsuariosConfig {

    @Bean
    CommandLineRunner inicializarUsuarios(UsuarioRepository usuarioRepository,
                                          PasswordEncoder passwordEncoder,
                                          @Value("${app.seed.senha:}") String senhaPadrao) {
        return args -> {
            if (senhaPadrao.isBlank()) {
                return;
            }

            String senhaHash = passwordEncoder.encode(senhaPadrao);

            List<Usuario> usuarios = List.of(
                    new Usuario("Gerente Padaria", "gerente@paodoamanha.com", "5581900000001", senhaHash, Perfil.GERENTE),
                    new Usuario("Funcionario Padaria", "funcionario@paodoamanha.com", "5581900000002", senhaHash, Perfil.FUNCIONARIO),
                    new Usuario("Entregador Padaria", "entregador@paodoamanha.com", "5581900000003", senhaHash, Perfil.ENTREGADOR),
                    new Usuario("Cliente Teste", "cliente@paodoamanha.com", "5581900000004", senhaHash, Perfil.CLIENTE)
            );

            usuarios.stream()
                    .filter(u -> !usuarioRepository.existsByEmail(u.getEmail()))
                    .forEach(usuarioRepository::save);
        };
    }
}