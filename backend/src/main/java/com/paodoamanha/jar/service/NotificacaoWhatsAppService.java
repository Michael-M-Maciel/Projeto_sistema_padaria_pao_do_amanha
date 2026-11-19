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
        if (n8nWebhookUrl == null || n8nWebhookUrl.isBlank()) {
            return;
        }

        try {
            RestTemplate restTemplate = new RestTemplate();
            
            String chatIdFormatado = formatarChatIdWaha(telefone);

            // Montando o Payload (JSON) que o n8n vai receber
            Map<String, String> payload = new HashMap<>();
            payload.put("session", "Homolog"); // Sessão fixa exatamente como está no WAHA
            payload.put("chatId", chatIdFormatado); // Ex: "558183393474@c.us"
            payload.put("telefone", chatIdFormatado); 
            payload.put("cliente", nomeCliente);
            payload.put("pedido", detalhesPedido);
            payload.put("total", valorTotal);

            // Disparando a requisição POST para o n8n
            restTemplate.postForEntity(n8nWebhookUrl, payload, String.class);
            
            System.out.println("✅ Gatilho do WhatsApp disparado com sucesso para o n8n! ChatId: " + chatIdFormatado);
            
        } catch (Exception e) {
            // O try-catch garante que se o n8n estiver desligado, o sistema da padaria não trava
            System.err.println("❌ Falha ao avisar o n8n (o pedido foi salvo, mas o webhook falhou): " + e.getMessage());
        }
    }

    public void avisarRecuperacaoSenha(String nomeCliente, String telefone, String token) {
        if (n8nWebhookUrl == null || n8nWebhookUrl.isBlank()) {
            return;
        }

        try {
            RestTemplate restTemplate = new RestTemplate();
            Map<String, String> payload = new HashMap<>();
            payload.put("session", "Homolog");
            payload.put("chatId", formatarChatIdWaha(telefone));
            payload.put("telefone", formatarChatIdWaha(telefone));
            payload.put("cliente", nomeCliente);
            payload.put("tipo", "RECUPERACAO_SENHA");
            payload.put("token", token);
            restTemplate.postForEntity(n8nWebhookUrl, payload, String.class);
        } catch (Exception e) {
            System.err.println("Falha ao enviar token de recuperação: " + e.getMessage());
        }
    }

    private String formatarChatIdWaha(String telefone) {
        if (telefone == null || telefone.isBlank()) {
            return "";
        }
        // Remove espaços, parênteses, traços e '+'
        String apenasNumeros = telefone.replaceAll("\\D", "");
        
        // Garante o DDI 55 caso o número tenha apenas DDD + telefone (10 ou 11 dígitos)
        if (!apenasNumeros.startsWith("55") && (apenasNumeros.length() == 10 || apenasNumeros.length() == 11)) {
            apenasNumeros = "55" + apenasNumeros;
        }
        
        return apenasNumeros + "@c.us";
    }
}