# Central de serviços

API REST com Java 25, Spring Boot, PostgreSQL e Flyway.

## Executar

Configure `DB_URL`, `DB_USERNAME` e `DB_PASSWORD` no `.env` (use `.env.example` como referência). Os valores padrão são `jdbc:postgresql://localhost:5432/postgres`, `postgres` e `postgres`. O Flyway usa o schema `prova-fiec`.

```powershell
cd backend
mvn spring-boot:run
```

Swagger: http://localhost:8080/swagger-ui.html

## API

`GET` e `POST /api/requests`; `GET`, `PUT` e `DELETE /api/requests/{id}`. O PUT substitui todos os campos. O campo `solicitante` recebe o ID de um solicitante cadastrado. O DELETE exclui a solicitação.

Exemplo para POST ou PUT:

```json
{
  "titulo": "Falha no computador",
  "descricao": "O computador não liga",
  "solicitante": 1,
  "prioridade": 2,
  "status": 1,
  "situacao": 1
}
```

Solicitantes: `GET` e `POST /api/requesters`; `GET`, `PUT` e `DELETE /api/requesters/{id}`. Para criar ou atualizar, envie `{"nome":"Ana","telefone":"85999999999"}`. Um solicitante vinculado a solicitações não pode ser excluído.

As respostas incluem `id` e `descricao` para prioridade, status e situação. Consulte as opções em `GET /api/priorities`, `GET /api/statuses` e `GET /api/situations`.

IDs: prioridade 1 Baixa, 2 Média, 3 Alta, 4 Urgente; status 1 Aberta, 2 Em andamento, 3 Concluída, 4 Cancelada; situação 1 Ativa, 2 Inativa. A migração cria esses registros automaticamente.







## Assistente

Adicione `GEMINI_API_KEY` ao `.env` para habilitar o chatbot com o Gemini. O modelo padrão é `gemini-3.1-flash-lite`, com raciocínio `LOW` para respostas mais rápidas. Use `GEMINI_MODEL` e `GEMINI_THINKING_LEVEL` para ajustá-los, escolhendo valores compatíveis entre si.

`POST /api/chat` recebe `{"mensagem":"Quais as solicitações de Ana?"}` e retorna `{"resposta":"..."}`. O campo opcional `historico` aceita até 10 mensagens `{ "autor": "usuario" ou "assistente", "texto": "..." }` para manter o contexto. O assistente consulta e cadastra solicitantes e solicitações, e altera prioridade ou status quando solicitado. Ao criar uma solicitação, usa prioridade Baixa, status Aberta e situação Ativa quando não forem informados.





