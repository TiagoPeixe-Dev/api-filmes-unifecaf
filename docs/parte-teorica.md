# Parte Teórica — API de Filmes UniFECAF Flix

**Disciplina:** Web Programming for Back End — UniFECAF\
**Aluno:** Tiago Peixe\
**Trabalho:** Criação da API de Filmes UniFECAF Flix

---

## 1. Arquitetura utilizada: MVC + REST

### 1.1 MVC (Model–View–Controller)

O projeto separa as responsabilidades em camadas, seguindo o padrão MVC. Como se
trata de uma API, não há páginas HTML: a **View** é a resposta **JSON** montada
pelo Controller e entregue ao cliente (Postman, site ou aplicativo).

| Camada | Arquivo | Responsabilidade |
|---|---|---|
| **Model** | `src/models/filme.model.js` | Única camada que acessa o banco, pelo Prisma Client. Recebe parâmetros e devolve dados. Não conhece `req`, `res` nem status HTTP. |
| **View** | JSON da resposta | Representação dos dados devolvida ao cliente, sempre no mesmo formato, inclusive nos erros. |
| **Controller** | `src/controllers/filme.controller.js` | Recebe a requisição, valida a entrada, chama o Model e decide o status HTTP e o corpo da resposta. |
| Routes | `src/routes/filme.routes.js` | Liga método HTTP + URL a uma função do Controller. Não tem regra de negócio. |
| Config | `src/config/database.js` | Cria a instância única do Prisma Client (conexão com o MySQL). |
| Middlewares | `src/middlewares/` | Tratamento de rota inexistente (404), método não permitido (405) e erros (500/503). |

Caminho de uma requisição:

```
GET /v1/controle-filmes/filme/1
   │
   ├─ routes/filme.routes.js ............ identifica a rota e chama o controller
   ├─ controllers/filme.controller.js ... valida o id (400 se inválido)
   ├─ models/filme.model.js ............. prisma.filme.findUnique({ where: { id: 1 } })
   ├─ config/database.js ................ Prisma Client → MySQL
   └─ controller devolve 200 + JSON do filme, ou 404 se não existir
```

O ganho dessa separação é que cada parte pode mudar sem afetar as outras: trocar o
MySQL por outro banco mexe só em `config`, no `schema.prisma` e no Model; uma nova
regra de validação mexe só no Controller.

### 1.2 REST

A API segue os princípios REST:

- **Recursos identificados por URL**: o recurso é o *filme*
  (`/v1/controle-filmes/filme` e `/v1/controle-filmes/filme/:id`).
- **Métodos HTTP com significado**: `GET` só lê dados e não altera nada no banco.
  Outros métodos nas rotas de filmes recebem `405 Method Not Allowed`, com o
  cabeçalho `Allow: GET`.
- **Sem estado (stateless)**: cada requisição traz tudo o que é preciso para ser
  respondida; o servidor não guarda sessão entre uma chamada e outra.
- **Status HTTP corretos**: `200`, `400`, `404`, `405`, `500` e `503`, cada um
  no seu caso (detalhado na seção 3).
- **Representação em JSON** em todas as respostas, inclusive as de erro.
- **Versionamento na URL** (`/v1`): uma futura `/v2` pode mudar o formato das
  respostas sem quebrar quem já usa a `/v1`.

---

## 2. Justificativa das escolhas tecnológicas

### Node.js
Executa JavaScript no servidor com um modelo de entrada e saída **não bloqueante**:
enquanto uma consulta espera o banco, o servidor continua atendendo outras
requisições. Isso combina com uma API como esta, que passa a maior parte do tempo
aguardando o MySQL. Além disso, a mesma linguagem serve para o front-end e o
back-end, e o ecossistema do npm oferece bibliotecas prontas para tudo o que o
projeto precisou.

### Express
Framework HTTP minimalista e o mais usado com Node.js. As rotas ficam explícitas
no código (`router.route('/filme').get(...)`), e os middlewares (`cors`,
`express.json`, tratamento de erros) se encaixam em sequência, o que deixa claro o
caminho de cada requisição.

### MySQL (banco relacional)
Os dados do acervo têm estrutura fixa e bem definida (nome, sinopse, gênero,
diretor, ano, duração, nota), que se encaixa em uma tabela com tipos e restrições
(`NOT NULL`, chave primária, índice). O banco garante a integridade dos dados, e o
filtro por nome ou sinopse é resolvido por uma consulta `LIKE`. A *collation*
`utf8mb4_unicode_ci` faz a busca ignorar maiúsculas, minúsculas e acentos:
`?nome=sertao` encontra "sertão".

### ORM Prisma
O Prisma faz a ponte entre o JavaScript e o MySQL:

- a tabela é descrita no `prisma/schema.prisma` e o Prisma gera o **Prisma Client**,
  com métodos como `findMany` e `findUnique`;
- as consultas são **parametrizadas**: o valor digitado pelo usuário vai separado
  do comando SQL, o que impede *SQL Injection*;
- o Prisma Client mantém um **pool de conexões**, reaproveitadas entre as
  requisições, em vez de abrir uma conexão nova a cada chamada.

O banco é criado pelo script `sql/script-banco-filmes.sql` (exigência do trabalho),
e o `schema.prisma` espelha essa tabela. Isso foi conferido com o comando
`npx prisma db pull`, que lê a estrutura do banco e gerou um schema idêntico.

### Rotas
Todas as rotas ficam sob o prefixo `/v1/controle-filmes`, montado com um único
`app.use()`. O filtro fica em um caminho próprio (`/filtro/filme`), separado da
busca por id, e usa *query string* (`?nome=`), que é a forma usual de passar
critérios de busca opcionais em REST.

---

## 3. Endpoints e parâmetros

### 3.1 Listar todos os filmes

```
GET /v1/controle-filmes/filme
```

Sem parâmetros. Retorna `200` com a quantidade e a lista de filmes em ordem
alfabética:

```json
{
  "quantidade": 16,
  "filmes": [
    { "id": 14, "nome": "A Vida é Bela", "genero": "Drama", "...": "..." }
  ]
}
```

### 3.2 Buscar um filme pelo id

```
GET /v1/controle-filmes/filme/:id
```

| Parâmetro | Onde | Tipo | Regra |
|---|---|---|---|
| `id` | caminho da URL | número inteiro | obrigatório, de 1 a 2.147.483.647 (limite do tipo INT) |

| Status | Quando | Corpo |
|---|---|---|
| 200 | Filme encontrado | objeto do filme |
| 400 | `id` não é inteiro positivo (ex.: `abc`, `-1`, `1.5`) | `{"erro": "Id inválido", ...}` |
| 404 | Nenhum filme com esse id | `{"erro": "Filme não encontrado", ...}` |

A validação acontece **antes** da consulta: um id inválido nem chega ao banco.

### 3.3 Filtrar por nome, parte do nome ou sinopse

```
GET /v1/controle-filmes/filtro/filme?nome=xxx
```

| Parâmetro | Onde | Tipo | Regra |
|---|---|---|---|
| `nome` | query string | texto | obrigatório, não vazio, no máximo 100 caracteres, enviado uma vez |

| Status | Quando | Corpo |
|---|---|---|
| 200 | Busca realizada | `{"termo": "...", "quantidade": n, "filmes": [...]}` |
| 200 | Nenhum filme encontrado | `{"termo": "...", "quantidade": 0, "filmes": []}` |
| 400 | `nome` ausente, vazio, repetido ou longo demais | `{"erro": "...", "detalhe": "..."}` |

O termo é procurado em qualquer posição do **nome ou da sinopse**
(`?nome=cida` encontra 4 filmes: "Cidade de Deus" e "O Auto da Compadecida" pelo
nome, e "Bacurau" e "Divertida Mente" pela palavra "cidade" na sinopse).

Uma busca sem resultados devolve **200 com lista vazia**, e não 404: a rota
existe e a busca funcionou; ela apenas não encontrou filmes com aquele termo.

### 3.4 Respostas comuns a todas as rotas

| Status | Quando |
|---|---|
| 404 | Rota que não existe (ex.: `/v1/controle-filmes/atores`) |
| 405 | Método diferente de GET em uma rota de filmes |
| 500 | Erro inesperado no servidor (o detalhe técnico fica só no terminal) |
| 503 | Banco fora do ar, senha errada ou script SQL não executado |

---

## 4. Estrutura de pastas

```
api-filmes-unifecaf/
├─ sql/script-banco-filmes.sql   criação do banco, da tabela e carga dos 16 filmes
├─ prisma/schema.prisma          mapeamento da tabela tbl_filme
├─ src/config/                   conexão com o banco (Prisma Client)
├─ src/models/                   Model: consultas ao banco
├─ src/controllers/              Controller: validação e status HTTP
├─ src/routes/                   mapa de rotas
├─ src/middlewares/              404, 405 e tratador de erros
├─ src/app.js                    Express montado (sem abrir porta)
├─ src/server.js                 lê o .env, testa o banco e sobe o servidor
├─ postman/                      coleção de testes
└─ docs/                         esta documentação e os prints
```

`app.js` e `server.js` são separados de propósito: o `app` só monta a aplicação e
pode ser importado em testes sem ocupar uma porta de rede; o `server` é quem
coloca a API no ar.

As configurações que mudam de máquina para máquina (porta, usuário e senha do
banco) ficam no arquivo `.env`, que não é enviado junto com o código. O
`.env.example` mostra o formato esperado, sem a senha.

---

## 5. Trechos de código

**Rotas — só ligam a URL ao Controller** (`src/routes/filme.routes.js`):

```js
router.route('/filme')
  .get(asyncHandler(FilmeController.listar))
  .all(metodoNaoPermitido(['GET']));

router.route('/filtro/filme')
  .get(asyncHandler(FilmeController.filtrarPorNome))
  .all(metodoNaoPermitido(['GET']));

router.route('/filme/:id')
  .get(asyncHandler(FilmeController.buscarPorId))
  .all(metodoNaoPermitido(['GET']));
```

**Controller — valida a entrada antes do banco e escolhe o status**
(`src/controllers/filme.controller.js`):

```js
const idValido = /^\d+$/.test(id) && Number(id) >= 1 && Number(id) <= ID_MAXIMO;

if (!idValido) {
  return res.status(400).json({ erro: 'Id inválido', detalhe: '...' });
}

const filme = await FilmeModel.buscarPorId(Number(id));

if (!filme) {
  return res.status(404).json({ erro: 'Filme não encontrado', detalhe: '...' });
}

return res.status(200).json(filme);
```

**Model — consulta com o Prisma, procurando no nome ou na sinopse**
(`src/models/filme.model.js`):

```js
const filmes = await prisma.filme.findMany({
  select: CAMPOS,
  where: {
    OR: [
      { nome: { contains: texto } },
      { sinopse: { contains: texto } },
    ],
  },
  orderBy: { nome: 'asc' },
});
```

**Schema do Prisma — a tabela do script SQL mapeada para o código**
(`prisma/schema.prisma`):

```prisma
model Filme {
  id              Int      @id @default(autoincrement())
  nome            String   @db.VarChar(150)
  sinopse         String   @db.Text
  genero          String   @db.VarChar(60)
  diretor         String   @db.VarChar(120)
  ano_lancamento  Int      @db.SmallInt
  duracao_minutos Int      @db.SmallInt
  nota            Decimal  @default(0.0) @db.Decimal(3, 1)
  criado_em       DateTime @default(now()) @db.Timestamp(0)

  @@map("tbl_filme")
}
```

---

## 6. Questões para exploração

### 6.1 Como aplicar corretamente a arquitetura MVC na construção da API?
Dando a cada camada uma única responsabilidade e respeitando o sentido das
chamadas: **Route → Controller → Model → banco**. O Model é o único que acessa o
banco e não sabe nada de HTTP. O Controller é o único que lê `req` e escreve `res`,
e nunca monta consulta ao banco. A rota só aponta para o Controller. Na API, a View
é o JSON: o Controller decide o que entra na resposta (por exemplo, o Model não
devolve o campo interno `criado_em`, e a nota sai como número `8.7`, e não como
texto). Um teste simples de que o MVC foi aplicado: dá para trocar o banco sem
tocar no Controller e mudar uma mensagem de erro sem tocar no Model.

### 6.2 Por que o padrão REST é importante para o desenvolvimento de APIs modernas?
Porque cria um contrato previsível entre sistemas diferentes. Quem conhece HTTP
entende a API só pela URL e pelo método: `GET /filme/1` lê o filme 1, um `404`
significa que ele não existe. Isso permite que site, aplicativo e outros sistemas
da empresa consumam a mesma API sem combinar nada além da documentação. Por não
guardar estado entre requisições, a API pode rodar em vários servidores ao mesmo
tempo, e as respostas de `GET` podem ser guardadas em cache.

### 6.3 Quais estratégias de modularização e organização de código foram adotadas?
- Uma pasta por camada (`models`, `controllers`, `routes`, `middlewares`, `config`)
  e arquivos nomeados pelo recurso (`filme.model.js`, `filme.controller.js`): um
  novo recurso (ex.: atores) segue o mesmo padrão sem mexer no que existe.
- Prefixo de rotas montado em um só lugar (`app.use('/v1/controle-filmes', ...)`).
- Tratamento de erros centralizado em um middleware, em vez de repetir
  `try/catch` em cada função; o `asyncHandler` encaminha os erros das funções
  `async` para esse tratador.
- Separação entre `app.js` (monta a aplicação) e `server.js` (sobe o servidor).
- Configuração fora do código, no `.env`.
- Script SQL único e versionado junto com o código, para recriar o banco em
  qualquer máquina.

### 6.4 Como validar entradas e retornar status codes adequados?
Validando no Controller, **antes** de consultar o banco, e respondendo com o código
que descreve o problema:

- `id` precisa ser só dígitos e estar entre 1 e o limite do INT; caso contrário,
  `400`. Assim `abc`, `-1`, `1.5` e `99999999999` são recusados sem consultar o
  banco.
- `nome` precisa existir, não pode ser vazio nem repetido e tem no máximo 100
  caracteres; caso contrário, `400`.
- Entrada válida, mas registro inexistente: `404`.
- Busca válida sem resultados: `200` com lista vazia.
- Método não suportado: `405`. Rota inexistente: `404`.
- Falha do servidor: `500`; banco indisponível: `503`. Nos dois casos o cliente
  recebe uma mensagem genérica e o detalhe técnico fica só no terminal.

Todas as respostas de erro têm o mesmo formato (`{"erro": ..., "detalhe": ...}`),
o que facilita o tratamento por quem consome a API.

### 6.5 Quais boas práticas você aplicaria para tornar essa API escalável e segura?

Já aplicadas no projeto:
- consultas parametrizadas pelo Prisma (proteção contra *SQL Injection*) e escape
  dos curingas `%` e `_` no filtro, para que `?nome=%` não devolva o acervo inteiro;
- validação e limite de tamanho das entradas;
- erros sem *stack trace* e sem o cabeçalho `X-Powered-By`, para não expor
  detalhes internos;
- credenciais no `.env`, fora do código;
- `cors` configurado, liberando apenas o método `GET`;
- pool de conexões do Prisma e índice na coluna `nome`;
- versionamento da API (`/v1`).

Próximos passos para produção:
- **paginação** na listagem (`?pagina=1&limite=20`), para o acervo crescer sem
  respostas gigantes;
- **cache** das listagens (cabeçalhos HTTP ou Redis);
- **autenticação com JWT** quando a API ganhar rotas de escrita (POST, PUT, DELETE);
- **limite de requisições** por IP (*rate limiting*) contra abuso;
- **HTTPS** e cabeçalhos de segurança (biblioteca `helmet`);
- `cors` restrito aos domínios da própria empresa;
- usuário do banco só com permissão de leitura para esta API;
- busca *full-text* (`FULLTEXT INDEX`) quando o acervo for grande;
- testes automatizados rodando a cada alteração do código.

---

## 7. Testes no Postman (capturas de tela)

A coleção `postman/UniFECAF-Flix.postman_collection.json` tem 11 requisições com
testes automáticos (24 verificações). Resultado da execução da coleção completa:
todas as verificações passaram.

### 7.1 Banco de dados — tabela `tbl_filme` com os 16 filmes
![Banco de dados](prints/01-banco-tbl-filme.png)

### 7.2 API iniciada e conectada ao banco
![Terminal](prints/02-terminal-npm-start.png)

### 7.3 GET /v1/controle-filmes/filme — 200
![Listar filmes](prints/03-listar-filmes-200.png)

### 7.4 GET /v1/controle-filmes/filme/1 — 200
![Buscar por id](prints/04-buscar-id-200.png)

### 7.5 GET /v1/controle-filmes/filtro/filme?nome=matrix — 200
![Filtrar por nome](prints/05-filtro-nome-200.png)

### 7.6 GET /v1/controle-filmes/filtro/filme?nome=sertão — 200 (busca na sinopse)
![Filtrar pela sinopse](prints/06-filtro-sinopse-200.png)

### 7.7 GET /v1/controle-filmes/filme/abc — 400
![Id inválido](prints/07-id-invalido-400.png)

### 7.8 GET /v1/controle-filmes/filme/9999 — 404
![Filme inexistente](prints/08-filme-inexistente-404.png)

### 7.9 GET /v1/controle-filmes/filtro/filme (sem o parâmetro nome) — 400
![Filtro sem nome](prints/09-filtro-sem-nome-400.png)

### 7.10 Execução da coleção completa (Run collection) — todos os testes passando
![Collection Runner](prints/10-collection-runner.png)
