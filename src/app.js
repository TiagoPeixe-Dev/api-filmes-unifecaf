// APP — monta o Express: middlewares globais, rotas e tratamento de erros.
// Fica separado do server.js para o app poder ser importado (ex.: em testes)
// sem abrir uma porta de rede.

const express = require('express');
const cors = require('cors');
const filmeRoutes = require('./routes/filme.routes');
const rotaNaoEncontrada = require('./middlewares/rota-nao-encontrada');
const tratarErros = require('./middlewares/tratador-erros');

const app = express();

// Não envia o cabeçalho "X-Powered-By: Express" (não expõe a tecnologia usada).
app.disable('x-powered-by');

// CORS: libera o consumo da API por front-ends de outros domínios
// (ex.: o site da UniFECAF Flix). Só leitura (GET) por enquanto.
app.use(cors({ methods: ['GET'] }));

// Interpreta corpo JSON (as rotas atuais são GET; fica pronto para POST/PUT).
app.use(express.json());

// Rota raiz: índice da API, útil para conferir no navegador se ela está no ar.
app.get('/', (req, res) => {
  res.status(200).json({
    api: 'UniFECAF Flix — API de Filmes',
    versao: 'v1',
    endpoints: [
      { metodo: 'GET', rota: '/v1/controle-filmes/filme', descricao: 'Lista todos os filmes' },
      { metodo: 'GET', rota: '/v1/controle-filmes/filme/:id', descricao: 'Busca um filme pelo id' },
      { metodo: 'GET', rota: '/v1/controle-filmes/filtro/filme?nome=xxx', descricao: 'Filtra por parte do nome ou da sinopse' },
    ],
  });
});

// Todas as rotas de filmes ficam sob o prefixo versionado /v1/controle-filmes.
app.use('/v1/controle-filmes', filmeRoutes);

// Rota inexistente (404) e, por último, o tratador central de erros.
app.use(rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;
