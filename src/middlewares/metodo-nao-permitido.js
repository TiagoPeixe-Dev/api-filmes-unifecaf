// 405 — a rota existe, mas não aceita o método usado
// (ex.: DELETE /v1/controle-filmes/filme/1 em uma API que hoje só lê dados).
// O cabeçalho "Allow" informa ao cliente quais métodos são aceitos.

function metodoNaoPermitido(metodosAceitos) {
  return (req, res) => {
    res.set('Allow', metodosAceitos.join(', '));
    res.status(405).json({
      erro: 'Método não permitido',
      detalhe: `${req.method} não é aceito em ${req.originalUrl}. Métodos aceitos: ${metodosAceitos.join(', ')}.`,
    });
  };
}

module.exports = metodoNaoPermitido;
