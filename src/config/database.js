// CONFIG — conexão com o banco de dados via ORM Prisma.
//
// Uma única instância do PrismaClient é criada e compartilhada pela aplicação
// inteira: ela mantém um pool de conexões com o MySQL, que são reaproveitadas
// entre as requisições (abrir uma conexão nova a cada requisição seria lento).
//
// Só esta camada sabe como o banco é acessado; o Model apenas importa "prisma".

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Usada pelo server.js para avisar no terminal, logo ao iniciar,
// se o banco está acessível.
async function testarConexao() {
  await prisma.$queryRaw`SELECT 1`;
}

module.exports = { prisma, testarConexao };
