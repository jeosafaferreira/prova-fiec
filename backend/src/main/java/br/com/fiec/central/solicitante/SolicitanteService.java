package br.com.fiec.central.solicitante;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SolicitanteService {
    private final SolicitanteRepository repository;

    @Autowired
    public SolicitanteService(SolicitanteRepository repository) {
        this.repository = repository;
    }

    public List<SolicitanteDto.Resposta> listar() {
        return repository.listar();
    }

    public SolicitanteDto.Resposta buscar(Long id) {
        return repository.buscar(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitante não encontrado"));
    }

    public SolicitanteDto.Resposta criar(SolicitanteDto.Dados dados) {
        return buscar(repository.criar(dados));
    }

    public SolicitanteDto.Resposta atualizar(Long id, SolicitanteDto.Dados dados) {
        if (repository.atualizar(id, dados) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitante não encontrado");
        }
        return buscar(id);
    }

    public void excluir(Long id) {
        try {
            if (repository.excluir(id) == 0) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitante não encontrado");
            }
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Solicitante possui solicitações vinculadas", ex);
        }
    }
}

