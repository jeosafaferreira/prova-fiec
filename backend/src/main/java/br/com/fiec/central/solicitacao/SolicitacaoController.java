package br.com.fiec.central.solicitacao;

import org.springframework.beans.factory.annotation.Autowired;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/requests")
public class SolicitacaoController {
    private final SolicitacaoService service;

    @Autowired
    public SolicitacaoController(SolicitacaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<SolicitacaoDto.Resposta> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public SolicitacaoDto.Resposta buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<SolicitacaoDto.Resposta> criar(@Valid @RequestBody SolicitacaoDto.Dados dados) {
        var resposta = service.criar(dados);
        return ResponseEntity.created(URI.create("/api/requests/" + resposta.id())).body(resposta);
    }

    @PutMapping("/{id}")
    public SolicitacaoDto.Resposta substituir(@PathVariable Long id, @Valid @RequestBody SolicitacaoDto.Dados dados) {
        return service.atualizar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> invalidos(MethodArgumentNotValidException ex) {
        var erro = ex.getBindingResult().getFieldErrors().getFirst();
        return ResponseEntity.badRequest().body(Map.of("erro", erro.getField() + ": " + erro.getDefaultMessage()));
    }
}




