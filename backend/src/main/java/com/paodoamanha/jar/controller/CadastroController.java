package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.dto.CadastroRequestDTO;
import com.paodoamanha.jar.dto.UsuarioResponseDTO;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.service.CadastroService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class CadastroController {

    private final CadastroService cadastroService;

    public CadastroController(CadastroService cadastroService) {
        this.cadastroService = cadastroService;
    }

    @PostMapping("/cadastro")
    public ResponseEntity<UsuarioResponseDTO> cadastrar(@Valid @RequestBody CadastroRequestDTO dto) {
        Usuario usuario = cadastroService.cadastrar(dto);
        // ADICIONADO O usuario.getNumero() AQUI, respeitando a ordem do novo DTO
        UsuarioResponseDTO resposta = new UsuarioResponseDTO(
                usuario.getIdUsuario(), 
                usuario.getNome(), 
                usuario.getEmail(), 
                usuario.getNumero(), 
                usuario.getPerfil()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }
}