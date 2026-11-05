package com.paodoamanha.jar.service;

import org.springframework.stereotype.Service;
import java.time.LocalTime;

@Service
public class ValidacaoHorarioService {

    // Regra RN03 / RF08: Pedidos apenas entre 06:00 e 20:00
    private static final LocalTime HORARIO_ABERTURA = LocalTime.of(6, 0);   // 06:00
    private static final LocalTime HORARIO_FECHAMENTO = LocalTime.of(20, 0); // 20:00

    public boolean isLojaAberta(LocalTime horario) {
        // Retorna true se estiver entre 06h00 e 20h00
        return !horario.isBefore(HORARIO_ABERTURA) && !horario.isAfter(HORARIO_FECHAMENTO);
    }
}