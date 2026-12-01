package br.com.fiec.central.solicitante;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class SolicitanteDto {
    private SolicitanteDto() {}

    public record Dados(@NotBlank @Size(max = 150) String nome,
                        @NotBlank @Size(max = 30) String telefone) {}

    public record Resposta(Long id, String nome, String telefone) {}
}
