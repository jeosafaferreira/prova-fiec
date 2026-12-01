package br.com.fiec.central.solicitacao;


import br.com.fiec.central.prioridade.PrioridadeDto;
import br.com.fiec.central.status.StatusDto;
import br.com.fiec.central.situacao.SituacaoDto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;

public final class SolicitacaoDto {
    private SolicitacaoDto() {}

    public record Solicitante(@NotBlank @Size(max = 150) String nome,
                              @NotBlank @Size(max = 30) String telefone) {}

    public record Dados(@NotBlank @Size(max = 150) String titulo,
                        @NotBlank String descricao,
                        @NotNull Long solicitante,
                        @NotNull Long prioridade,
                        @NotNull Long status,
                        @NotNull Long situacao) {}

    public record Resposta(Long id, String titulo, String descricao, Long solicitanteId,
                           Solicitante solicitante, PrioridadeDto prioridade, StatusDto status, SituacaoDto situacao,
                           OffsetDateTime criadoEm, OffsetDateTime atualizadoEm) {}
}



