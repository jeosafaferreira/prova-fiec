package br.com.fiec.central.solicitante;

import org.springframework.beans.factory.annotation.Autowired;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/requesters")
public class SolicitanteController {
    private final SolicitanteService service;

    @Autowired
    public SolicitanteController(SolicitanteService service) {
        this.service = service;
    }

    @GetMapping
    public List<SolicitanteDto.Resposta> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public SolicitanteDto.Resposta buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<SolicitanteDto.Resposta> criar(@Valid @RequestBody SolicitanteDto.Dados dados) {
        var solicitante = service.criar(dados);
        return ResponseEntity.created(URI.create("/api/requesters/" + solicitante.id())).body(solicitante);
    }

    @PutMapping("/{id}")
    public SolicitanteDto.Resposta atualizar(@PathVariable Long id, @Valid @RequestBody SolicitanteDto.Dados dados) {
        return service.atualizar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}

