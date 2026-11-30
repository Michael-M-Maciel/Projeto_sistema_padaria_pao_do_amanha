package com.paodoamanha.jar.controller;

import com.paodoamanha.jar.dto.CoberturaCepDTO;
import com.paodoamanha.jar.dto.LojaStatusDTO;
import com.paodoamanha.jar.service.CoberturaCepService;
import com.paodoamanha.jar.service.ValidacaoHorarioService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.LocalTime;

@RestController
@RequestMapping("/api/loja")
@CrossOrigin(origins = "*")
public class LojaController {

    private static final String ABERTURA = "06:00";
    private static final String FECHAMENTO = "20:00";

    private final ValidacaoHorarioService horarioService;
    private final CoberturaCepService coberturaCepService;
    private final Clock clock;

    public LojaController(ValidacaoHorarioService horarioService,
                          CoberturaCepService coberturaCepService,
                          Clock clock) {
        this.horarioService = horarioService;
        this.coberturaCepService = coberturaCepService;
        this.clock = clock;
    }

    @GetMapping
    public LojaStatusDTO status() {
        boolean aberta = horarioService.isLojaAberta(LocalTime.now(clock));
        String mensagem = aberta
                ? "Estamos abertos. Entregas das 06:00 às 20:00."
                : "Estamos fechados agora. Os pedidos são aceitos das 06:00 às 20:00.";
        return new LojaStatusDTO(aberta, ABERTURA, FECHAMENTO, mensagem);
    }

    @GetMapping("/cobertura")
    public CoberturaCepDTO cobertura(@RequestParam String cep) {
        boolean atendido = coberturaCepService.atende(cep);
        String mensagem = atendido
                ? "Entregamos nesse CEP."
                : CoberturaCepService.MENSAGEM_FORA_DA_AREA;
        return new CoberturaCepDTO(atendido, mensagem);
    }
}
