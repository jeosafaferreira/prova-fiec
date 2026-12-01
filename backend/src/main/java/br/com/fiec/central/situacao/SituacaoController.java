package br.com.fiec.central.situacao;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SituacaoController {
    private final SituacaoRepository repository;

    @Autowired
    public SituacaoController(SituacaoRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/api/situations")
    public List<SituacaoDto> listar() { return repository.listar(); }
}

