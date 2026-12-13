// Middleware para rotas que não existem na API (404).

function rotaNaoEncontrada(req, res) {
  res.status(404).json({
    erro: 'Rota não encontrada',
    detalhe: `Não existe ${req.method} ${req.originalUrl} nesta API.`,
  });
}

module.exports = rotaNaoEncontrada;
