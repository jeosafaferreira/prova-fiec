package br.com.fiec.central.chat;

import java.util.List;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ChatService {
    private static final Logger log = LoggerFactory.getLogger(ChatService.class);
    private final ChatClient client;
    private final ChatTools tools;
    private final String apiKey;

    @Autowired
    public ChatService(ChatClient.Builder builder, ChatTools tools,
                       @Value("${GEMINI_API_KEY:}") String apiKey) {
        this.client = builder.build();
        this.tools = tools;
        this.apiKey = apiKey;
    }

    public String responder(String mensagem, List<ChatController.Mensagem> historico) {
        if (apiKey.isBlank() || apiKey.equals("nao-configurada")) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Configure GEMINI_API_KEY para usar o chatbot.");
        }
        try {
            List<Message> mensagens = historico == null ? List.of() : historico.stream()
                .<Message>map(item -> item.autor().equals("usuario")
                    ? new UserMessage(item.texto()) : new AssistantMessage(item.texto()))
                .toList();
            long inicio = System.nanoTime();
            String resposta = client.prompt()
                .system("""
                    Você é o assistente da central de serviços. Responda em português brasileiro, com clareza e concisão.
                    Para perguntas sobre cadastros ou solicitações, consulte as ferramentas; nunca invente dados.
                    Se a busca por nome retornar várias pessoas ou resultados adicionais, peça ao usuário para identificar a pessoa pelo nome completo ou ID antes de listar solicitações.
                    Crie solicitantes e solicitações ou altere prioridade e status somente quando o usuário solicitar explicitamente.
                    Peça dados obrigatórios que estiverem faltando, nunca os invente e informe o resultado da ferramenta sem inventar sucesso.
                    Nunca execute operações não solicitadas ou exponha dados que não sejam necessários para a pergunta.
                    """)
                .messages(mensagens)
                .user(mensagem)
                .tools(tools)
                .call()
                .content();
            log.info("Tempo da resposta do assistente: {} ms", (System.nanoTime() - inicio) / 1_000_000);
            if (resposta == null || resposta.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "O assistente não retornou uma resposta.");
            }
            return resposta;
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            Throwable causa = ex;
            while (causa.getCause() != null && causa.getCause() != causa) {
                causa = causa.getCause();
            }
            String detalhe = String.valueOf(causa.getMessage()).replace(apiKey, "[chave oculta]");
            log.error("Falha ao consultar Gemini ({}): {}", causa.getClass().getSimpleName(), detalhe);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível consultar o assistente. Tente novamente.", ex);
        }
    }
}






