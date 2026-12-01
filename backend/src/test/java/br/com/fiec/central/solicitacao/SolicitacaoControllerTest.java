package br.com.fiec.central.solicitacao;

import static org.junit.jupiter.api.Assertions.*;

import br.com.fiec.central.prioridade.PrioridadeDto;
import br.com.fiec.central.status.StatusDto;
import br.com.fiec.central.situacao.SituacaoDto;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.net.URI;
import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class SolicitacaoControllerTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();
    private ServicoEmMemoria service;
    private SolicitacaoController controller;

    @BeforeEach
    void preparar() {
        service = new ServicoEmMemoria();
        controller = new SolicitacaoController(service);
    }

    @Test
    void criaListaBuscaSubstituiEExclui() {
        var dados = dados("Computador", "Não liga", "Ana", "123", 2L, 1L, 1L);
        var criada = controller.criar(dados);
        assertEquals(HttpStatus.CREATED, criada.getStatusCode());
        assertEquals(URI.create("/api/requests/1"), criada.getHeaders().getLocation());
        assertEquals("Computador", controller.buscar(1L).titulo());
        assertEquals(1, controller.listar().size());

        var alterada = controller.substituir(1L, dados("Impressora", "Sem tinta", "Bia", "456", 3L, 2L, 2L));
        assertEquals("Impressora", alterada.titulo());
        assertEquals(1L, alterada.solicitanteId());
        assertEquals(2L, alterada.status().id());

        controller.excluir(1L);
        assertTrue(controller.listar().isEmpty());
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ResponseStatusException.class, () -> controller.buscar(1L)).getStatusCode());
    }

    @Test
    void dadosCompletosExigemCamposObrigatorios() {
        assertTrue(validator.validate(dados("Computador", "Não liga", "Ana", "123", 2L, 1L, 1L)).isEmpty());
        var violacoes = validator.validate(new SolicitacaoDto.Dados("", "", null, null, null, null));
        assertEquals(6, violacoes.size());
    }

    private static SolicitacaoDto.Dados dados(String titulo, String descricao, String nome, String telefone, Long prioridade, Long status, Long situacao) {
        return new SolicitacaoDto.Dados(titulo, descricao, 1L, prioridade, status, situacao);
    }

    private static class ServicoEmMemoria extends SolicitacaoService {
        private SolicitacaoDto.Resposta registro;
        
        ServicoEmMemoria() {
            super(null, null, null, null, null);
        }
        
        @Override
        public List<SolicitacaoDto.Resposta> listar() {
            return registro == null ? List.of() : List.of(registro);
        }
        
        @Override
        public SolicitacaoDto.Resposta buscar(Long id) {
            if (registro == null || !registro.id().equals(id)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            }
            return registro;
        }
        
        @Override
        public SolicitacaoDto.Resposta criar(SolicitacaoDto.Dados dados) {
            return salvar(dados);
        }
        
        @Override
        public SolicitacaoDto.Resposta atualizar(Long id, SolicitacaoDto.Dados dados) {
            buscar(id);
            return salvar(dados);
        }
        
        @Override
        public void excluir(Long id) { buscar(id); registro = null; }
        private SolicitacaoDto.Resposta salvar(SolicitacaoDto.Dados dados) {
            var agora = OffsetDateTime.now();
            registro = new SolicitacaoDto.Resposta(1L, dados.titulo(), dados.descricao(), dados.solicitante(), new SolicitacaoDto.Solicitante("Ana", "123"),
                new PrioridadeDto(dados.prioridade(), "Prioridade"),
                new StatusDto(dados.status(), "Status"),
                new SituacaoDto(dados.situacao(), "Situação"), agora, agora);
            return registro;
        }
    }
}





