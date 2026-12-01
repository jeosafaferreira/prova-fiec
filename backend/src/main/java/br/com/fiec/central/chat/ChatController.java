package br.com.fiec.central.chat;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService service;

    @Autowired
    public ChatController(ChatService service) { this.service = service; }

    public record Mensagem(@NotBlank @Pattern(regexp = "usuario|assistente") String autor,
                           @NotBlank @Size(max = 4000) String texto) {}
    public record Pergunta(@NotBlank @Size(max = 2000) String mensagem,
                           @Size(max = 10) List<@Valid Mensagem> historico) {}
    public record Resposta(String resposta) {}

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> erro(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("erro", ex.getReason()));
    }
    @PostMapping
    public Resposta conversar(@Valid @RequestBody Pergunta pergunta) {
        return new Resposta(service.responder(pergunta.mensagem(), pergunta.historico()));
    }
}


