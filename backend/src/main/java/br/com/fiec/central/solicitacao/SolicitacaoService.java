package br.com.fiec.central.solicitacao;

import org.springframework.beans.factory.annotation.Autowired;

import br.com.fiec.central.prioridade.PrioridadeRepository;
import br.com.fiec.central.situacao.SituacaoRepository;
import br.com.fiec.central.solicitante.SolicitanteRepository;
import br.com.fiec.central.status.StatusRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SolicitacaoService {
    private final SolicitacaoRepository solicitacaoRepository;
    private final SolicitanteRepository solicitantesRepository;
    private final PrioridadeRepository prioridadesRepository;
    private final StatusRepository statusRepository;
    private final SituacaoRepository situacaoRepository;

    @Autowired
    public SolicitacaoService(SolicitacaoRepository solicitacaoRepository, SolicitanteRepository solicitantesRepository,PrioridadeRepository prioridadesRepository, StatusRepository statusRepository, SituacaoRepository situacaoRepository) {
        this.solicitacaoRepository = solicitacaoRepository;
        this.solicitantesRepository = solicitantesRepository;
        this.prioridadesRepository = prioridadesRepository;
        this.statusRepository = statusRepository;
        this.situacaoRepository = situacaoRepository;
    }

    public List<SolicitacaoDto.Resposta> listar() {
        return solicitacaoRepository.listar();
    }

    public SolicitacaoDto.Resposta buscar(Long id) {
        return solicitacaoRepository.buscar(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitação não encontrada"));
    }

    @Transactional
    public SolicitacaoDto.Resposta criar(SolicitacaoDto.Dados dados) {
        validarReferencias(dados);
        return buscar(solicitacaoRepository.criar(dados));
    }

    @Transactional
    public SolicitacaoDto.Resposta atualizar(Long id, SolicitacaoDto.Dados dados) {
        if (!solicitacaoRepository.existe(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitação não encontrada");
        }
        validarReferencias(dados);
        solicitacaoRepository.atualizar(id, dados);
        return buscar(id);
    }

    @Transactional
    public void excluir(Long id) {
        if (!solicitacaoRepository.existe(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitação não encontrada");
        }
        solicitacaoRepository.excluir(id);
    }

    public List<SolicitacaoDto.Resposta> listarPorSolicitante(Long solicitanteId) {
        validarReferencia(solicitantesRepository.existe(solicitanteId), "solicitante", solicitanteId, HttpStatus.BAD_REQUEST);
        return solicitacaoRepository.listarPorSolicitante(solicitanteId);
    }

    @Transactional
    public SolicitacaoDto.Resposta alterarPrioridade(Long id, Long prioridade) {
        validarReferencia(prioridadesRepository.existe(prioridade), "prioridade", prioridade, HttpStatus.BAD_REQUEST);
        if (solicitacaoRepository.alterarPrioridade(id, prioridade) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitação não encontrada");
        }
        return buscar(id);
    }

    @Transactional
    public SolicitacaoDto.Resposta alterarStatus(Long id, Long status) {
        validarReferencia(statusRepository.existe(status), "status", status, HttpStatus.BAD_REQUEST);
        if (solicitacaoRepository.alterarStatus(id, status) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitação não encontrada");
        }
        return buscar(id);
    }
    private void validarReferencias(SolicitacaoDto.Dados dados) {
        validarReferencia(solicitantesRepository.existe(dados.solicitante()), "solicitante", dados.solicitante(), HttpStatus.BAD_REQUEST);
        validarReferencia(prioridadesRepository.existe(dados.prioridade()), "prioridade", dados.prioridade(), HttpStatus.BAD_REQUEST);
        validarReferencia(statusRepository.existe(dados.status()), "status", dados.status(), HttpStatus.BAD_REQUEST);
        validarReferencia(situacaoRepository.existe(dados.situacao()), "situacao", dados.situacao(), HttpStatus.BAD_REQUEST);
    }

    private void validarReferencia(boolean existe, String tipo, Long id, HttpStatus codigo) {
        if (!existe) {
            throw new ResponseStatusException(codigo, "Referência inválida para " + tipo + ": " + id);
        }
    }
}




