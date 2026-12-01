package br.com.fiec.central.chat;

import br.com.fiec.central.prioridade.PrioridadeRepository;
import br.com.fiec.central.solicitacao.SolicitacaoDto;
import br.com.fiec.central.solicitacao.SolicitacaoService;
import br.com.fiec.central.situacao.SituacaoRepository;
import br.com.fiec.central.solicitante.SolicitanteDto;
import br.com.fiec.central.solicitante.SolicitanteService;
import jakarta.validation.Validator;
import br.com.fiec.central.solicitante.SolicitanteRepository;
import br.com.fiec.central.status.StatusRepository;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class ChatTools {
    private final SolicitanteRepository solicitantes;
    private final SolicitacaoService solicitacoes;
    private final PrioridadeRepository prioridades;
    private final StatusRepository statuses;
    private final SituacaoRepository situacoes;
    private final SolicitanteService solicitanteService;
    private final Validator validator;

    @Autowired
    public ChatTools(SolicitanteRepository solicitantes, SolicitacaoService solicitacoes,
                     PrioridadeRepository prioridades, StatusRepository statuses, SituacaoRepository situacoes,
                     SolicitanteService solicitanteService, Validator validator) {
        this.solicitantes = solicitantes;
        this.solicitacoes = solicitacoes;
        this.prioridades = prioridades;
        this.statuses = statuses;
        this.situacoes = situacoes;
        this.solicitanteService = solicitanteService;
        this.validator = validator;
    }

    public record SolicitanteEncontrado(Long id, String nome, String telefone) {}
    public record BuscaSolicitantes(List<SolicitanteEncontrado> solicitantes, boolean existemMaisResultados) {}

    @Tool(description = "Busca solicitantes pelo nome completo ou parcial, sem diferenciar maiúsculas ou acentos. Retorna nome, ID e telefone. Use para consultar dados cadastrais ou descobrir o ID antes de consultar solicitações.")
    public BuscaSolicitantes buscarSolicitantes(@ToolParam(description = "Nome ou parte do nome do solicitante") String nome) {
        if (nome == null || nome.isBlank()) return new BuscaSolicitantes(List.of(), false);
        var encontrados = solicitantes.buscarPorNome(nome.trim());
        return new BuscaSolicitantes(encontrados.stream().limit(20)
            .map(item -> new SolicitanteEncontrado(item.id(), item.nome(), item.telefone())).toList(), encontrados.size() > 20);
    }

    @Tool(description = "Lista as solicitações de um solicitante identificado por ID. Antes, busque o solicitante pelo nome e, se houver mais de um resultado, peça ao usuário para escolher.")
    public List<SolicitacaoDto.Resposta> listarSolicitacoes(@ToolParam(description = "ID do solicitante") Long solicitanteId) {
        return solicitacoes.listarPorSolicitante(solicitanteId);
    }

    @Tool(description = "Cadastra um solicitante somente quando o usuário pedir explicitamente. Exige nome e telefone informados pelo usuário; nunca invente esses dados.")
    public String criarSolicitante(@ToolParam(description = "Nome do solicitante") String nome,
                                   @ToolParam(description = "Telefone do solicitante") String telefone) {
        var dados = new SolicitanteDto.Dados(nome, telefone);
        if (!validator.validate(dados).isEmpty()) return "Informe um nome válido e um telefone válido para cadastrar o solicitante.";
        var criado = solicitanteService.criar(dados);
        return "Solicitante cadastrado: " + criado.nome() + ", ID " + criado.id() + ".";
    }

    @Tool(description = "Cria uma solicitação somente quando o usuário pedir explicitamente. Exige título, descrição e ID de um solicitante existente. Busque o solicitante pelo nome primeiro; em caso de nomes ambíguos, peça ao usuário para escolher. Prioridade, status e situação são opcionais e seguem os padrões Baixa, Aberta e Ativa.")
    public String criarSolicitacao(@ToolParam(description = "Título da solicitação") String titulo,
                                   @ToolParam(description = "Descrição da solicitação") String descricao,
                                   @ToolParam(description = "ID do solicitante existente") Long solicitanteId,
                                   @ToolParam(description = "Baixa, Média, Alta ou Urgente; padrão Baixa", required = false) String prioridade,
                                   @ToolParam(description = "Aberta, Em andamento, Concluída ou Cancelada; padrão Aberta", required = false) String status,
                                   @ToolParam(description = "Ativa ou Inativa; padrão Ativa", required = false) String situacao) {
        if (titulo == null || descricao == null || solicitanteId == null) {
            return "Informe título, descrição e solicitante para criar a solicitação.";
        }
        String prioridadeDesejada = prioridade == null || prioridade.isBlank() ? "Baixa" : prioridade;
        String statusDesejado = status == null || status.isBlank() ? "Aberta" : status;
        String situacaoDesejada = situacao == null || situacao.isBlank() ? "Ativa" : situacao;
        var prioridadeEncontrada = prioridades.listar().stream().filter(item -> normalizar(item.descricao()).equals(normalizar(prioridadeDesejada))).findFirst();
        var statusEncontrado = statuses.listar().stream().filter(item -> normalizar(item.descricao()).equals(normalizar(statusDesejado))).findFirst();
        var situacaoEncontrada = situacoes.listar().stream().filter(item -> normalizar(item.descricao()).equals(normalizar(situacaoDesejada))).findFirst();
        if (prioridadeEncontrada.isEmpty() || statusEncontrado.isEmpty() || situacaoEncontrada.isEmpty()) {
            return "Prioridade, status ou situação inválidos. Verifique os valores informados.";
        }
        var dados = new SolicitacaoDto.Dados(titulo, descricao, solicitanteId, prioridadeEncontrada.get().id(),
            statusEncontrado.get().id(), situacaoEncontrada.get().id());
        if (!validator.validate(dados).isEmpty()) return "Informe um título e uma descrição válidos para criar a solicitação.";
        try {
            var criada = solicitacoes.criar(dados);
            return "Solicitação criada: " + criada.titulo() + ", ID " + criada.id() + ", prioridade "
                + criada.prioridade().descricao() + ", status " + criada.status().descricao() + ", situação " + criada.situacao().descricao() + ".";
        } catch (ResponseStatusException ex) {
            return ex.getReason();
        }
    }
    @Tool(description = "Altera apenas a prioridade de uma solicitação existente. Use somente quando o usuário solicitar expressamente uma alteração de prioridade.")
    public String alterarPrioridade(@ToolParam(description = "ID da solicitação") Long solicitacaoId,
                                    @ToolParam(description = "Prioridade desejada: Baixa, Média, Alta ou Urgente") String prioridade) {
        if (solicitacaoId == null || prioridade == null) return "Informe o ID da solicitação e a prioridade.";
        var opcao = prioridades.listar().stream().filter(item -> normalizar(item.descricao()).equals(normalizar(prioridade))).findFirst();
        if (opcao.isEmpty()) return "Prioridade inválida. Use Baixa, Média, Alta ou Urgente.";
        try {
            var atualizada = solicitacoes.alterarPrioridade(solicitacaoId, opcao.get().id());
            return "Solicitação " + atualizada.id() + " atualizada para prioridade " + atualizada.prioridade().descricao() + ".";
        } catch (ResponseStatusException ex) {
            return ex.getReason();
        }
    }

    @Tool(description = "Altera apenas o status de uma solicitação existente. Use somente quando o usuário solicitar expressamente uma alteração de status.")
    public String alterarStatus(@ToolParam(description = "ID da solicitação") Long solicitacaoId,
                                @ToolParam(description = "Status desejado: Aberta, Em andamento, Concluída ou Cancelada") String status) {
        if (solicitacaoId == null || status == null) return "Informe o ID da solicitação e o status.";
        var opcao = statuses.listar().stream().filter(item -> normalizar(item.descricao()).equals(normalizar(status))).findFirst();
        if (opcao.isEmpty()) return "Status inválido. Use Aberta, Em andamento, Concluída ou Cancelada.";
        try {
            var atualizada = solicitacoes.alterarStatus(solicitacaoId, opcao.get().id());
            return "Solicitação " + atualizada.id() + " atualizada para status " + atualizada.status().descricao() + ".";
        } catch (ResponseStatusException ex) {
            return ex.getReason();
        }
    }

    private String normalizar(String texto) {
        return Normalizer.normalize(texto.trim(), Normalizer.Form.NFD)
            .replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT);
    }
}


