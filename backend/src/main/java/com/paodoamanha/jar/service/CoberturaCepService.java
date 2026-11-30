package com.paodoamanha.jar.service;

import org.springframework.stereotype.Service;

/**
 * Área de entrega da padaria: Jaboatão dos Guararapes, faixas 54000-000 a 54499-999.
 */
@Service
public class CoberturaCepService {

    public static final int CEP_INICIAL = 54_000_000;
    public static final int CEP_FINAL = 54_499_999;
    public static final String MENSAGEM_FORA_DA_AREA =
            "Ainda não entregamos nesse CEP. Atendemos Jaboatão dos Guararapes, de 54000-000 a 54499-999.";

    public boolean atende(String cep) {
        Integer normalizado = normalizar(cep);
        return normalizado != null && normalizado >= CEP_INICIAL && normalizado <= CEP_FINAL;
    }

    public static Integer normalizar(String cep) {
        if (cep == null) {
            return null;
        }
        String digitos = cep.replaceAll("\\D", "");
        if (digitos.length() != 8) {
            return null;
        }
        return Integer.parseInt(digitos);
    }
}
