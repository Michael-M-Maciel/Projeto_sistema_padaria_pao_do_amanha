package com.paodoamanha.jar.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.HashMap;
import java.util.Map;

@Service
public class NotificacaoWhatsAppService {

    @Value("${n8n.webhook.url}")
    private String n8nWebhookUrl;

    public void avisarNovoPedido(String nomeCliente, String telefone, String detalhesPedido, String valorTotal) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            
            // Montando o Payload (JSON) que o n8n vai receber
            Map<String, String> payload = new HashMap<>();
            payload.put("cliente", nomeCliente);
            payload.put("telefone", telefone);
            payload.put("pedido", detalhesPedido);
            payload.put("total", valorTotal);

            // Disparando a requisição POST para o n8n
            restTemplate.postForEntity(n8nWebhookUrl, payload, String.class);
            
            System.out.println("✅ Gatilho do WhatsApp disparado com sucesso para o n8n!");
            
        } catch (Exception e) {
            // O try-catch garante que se o n8n estiver desligado, o sistema da padaria não trava
            System.err.println("❌ Falha ao avisar o n8n (o pedido foi salvo, mas o webhook falhou): " + e.getMessage());
        }
    }
}