# UniFECAF Flix — API de Filmes

API REST que disponibiliza o acervo de filmes da plataforma de streaming
**UniFECAF Flix**. Construída em **Node.js + Express**, com acesso ao **MySQL**
pelo ORM **Prisma** e organizada no padrão **MVC**.

Trabalho da disciplina *Web Programming for Back End* — UniFECAF.

---

## 1. Endpoints

| Método | Rota | O que faz |
|---|---|---|
| GET | `/v1/controle-filmes/filme` | Lista todos os filmes |
| GET | `/v1/controle-filmes/filme/:id` | Busca um filme pelo id |
| GET | `/v1/controle-filmes/filtro/filme?nome=xxx` | Filtra por nome, parte do nome ou sinopse |

`GET /` devolve um índice com os endpoints (útil para conferir se a API está no ar).

### Status HTTP

| Código | Quando |
|---|---|
| 200 OK | Requisição atendida (inclusive filtro sem resultados: lista vazia) |
| 400 Bad Request | `id` que não é inteiro positivo; `nome` ausente, vazio, repetido ou com mais de 100 caracteres |
| 404 Not Found | Filme inexistente ou rota que não existe |
| 405 Method Not Allowed | Método diferente de GET em uma rota de filmes (ex.: `DELETE`) |
| 500 Internal Server Error | Erro inesperado (o detalhe fica só no terminal do servidor) |
| 503 Service Unavailable | Banco de dados fora do ar ou script SQL não executado |

Todas as respostas, inclusive as de erro, são em JSON.

---

## 2. Estrutura de pastas (MVC)

```
api-filmes-unifecaf/
├─ sql/
│  └─ script-banco-filmes.sql   # cria o banco, a tabela tbl_filme e insere 16 filmes
├─ prisma/
│  └─ schema.prisma             # mapeamento da tabela para o Prisma Client
├─ src/
│  ├─ config/
│  │  └─ database.js            # instância única do PrismaClient
│  ├─ models/
│  │  └─ filme.model.js         # MODEL      — consultas ao banco
│  ├─ controllers/
│  │  └─ filme.controller.js    # CONTROLLER — valida a entrada e define o status HTTP
│  ├─ routes/
│  │  └─ filme.routes.js        # ROUTES     — liga método + URL ao controller
│  ├─ middlewares/
│  │  ├─ metodo-nao-permitido.js  # 405
│  │  ├─ rota-nao-encontrada.js   # 404
│  │  └─ tratador-erros.js        # 500 / 503 em JSON padronizado
│  ├─ app.js                    # monta o Express (cors, json, rotas)
│  └─ server.js                 # lê o .env, testa o banco e sobe o servidor
├─ postman/
│  └─ UniFECAF-Flix.postman_collection.json
├─ docs/
│  ├─ parte-teorica.md          # parte teórica da entrega
│  └─ prints/                   # capturas de tela dos testes
├─ .env.example
└─ package.json
```

Caminho de uma requisição:

```
Postman / navegador
      │  GET /v1/controle-filmes/filme/1
      ▼
routes ──► controller ──► model ──► Prisma ──► MySQL
                │                                 │
                ◄────────── dados do filme ───────┘
                │
                ▼
      resposta JSON + status HTTP (a "View" da API)
```

---

## 3. Como executar

### 3.1 Pré-requisitos
- Node.js 18 ou superior (`node --version`)
- MySQL 8.0 em execução

### 3.2 Criar o banco de dados
No **MySQL Workbench**: *File › Open SQL Script* › `sql/script-banco-filmes.sql` ›
executar (ícone do raio). Ou pelo terminal:

```bash
mysql -u root -p < sql/script-banco-filmes.sql
```

O script cria o banco `db_unifecaf_flix`, a tabela `tbl_filme` e insere 16 filmes.

### 3.3 Configurar o `.env`
Copie `.env.example` para `.env` e coloque o usuário e a senha do seu MySQL:

```
PORT=3000
DATABASE_URL="mysql://root:SUA_SENHA@localhost:3306/db_unifecaf_flix"
```

Se a senha tiver caracteres especiais, troque-os pelo código de URL
(`@` = `%40`, `#` = `%23`, `/` = `%2F`).

### 3.4 Instalar e iniciar

```bash
npm install      # instala as dependências e gera o Prisma Client
npm start        # ou: npm run dev (reinicia sozinho ao salvar um arquivo)
```

Saída esperada:

```
Banco de dados conectado (MySQL via Prisma).
API UniFECAF Flix rodando em http://localhost:3000
```

### 3.5 Testar
- No navegador: `http://localhost:3000/v1/controle-filmes/filme`
- No Postman: *Import* › `postman/UniFECAF-Flix.postman_collection.json`.
  A coleção tem os três endpoints e os casos de erro, cada um com testes
  automáticos (aba *Test Results*). Para rodar tudo de uma vez: *Run collection*.

---

## 4. Exemplos de resposta

**GET /v1/controle-filmes/filme/1** — 200

```json
{
  "id": 1,
  "nome": "Matrix",
  "sinopse": "Um programador descobre que a realidade em que vive é uma simulação criada por máquinas e se junta a um grupo de rebeldes para libertar a humanidade.",
  "genero": "Ficção científica",
  "diretor": "Lana Wachowski e Lilly Wachowski",
  "ano_lancamento": 1999,
  "duracao_minutos": 136,
  "nota": 8.7
}
```

**GET /v1/controle-filmes/filtro/filme?nome=sertão** — 200 (o termo está na sinopse)

```json
{
  "termo": "sertão",
  "quantidade": 2,
  "filmes": [
    { "id": 7, "nome": "Bacurau", "sinopse": "Os moradores de um povoado do sertão ...", "...": "..." },
    { "id": 3, "nome": "O Auto da Compadecida", "sinopse": "Dois amigos sem sorte no sertão nordestino ...", "...": "..." }
  ]
}
```

**GET /v1/controle-filmes/filme/9999** — 404

```json
{ "erro": "Filme não encontrado", "detalhe": "Não existe filme com o id 9999." }
```

**GET /v1/controle-filmes/filme/abc** — 400

```json
{ "erro": "Id inválido", "detalhe": "O id deve ser um número inteiro positivo. Exemplo: /v1/controle-filmes/filme/1" }
```

---

## 5. Tecnologias

| Tecnologia | Uso |
|---|---|
| Node.js | Ambiente de execução do JavaScript no servidor |
| Express | Servidor HTTP e rotas |
| Prisma (ORM) | Acesso ao MySQL com consultas parametrizadas |
| MySQL 8 | Banco de dados relacional do acervo |
| cors | Libera o consumo da API por front-ends de outros domínios |
| dotenv | Lê as configurações do arquivo `.env` |
| Postman | Testes dos endpoints |
