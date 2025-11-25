# Exercício: Carrinho com Redis

## Pré-requisitos
- Node.js e `npm` instalados
- Uma das opções a seguir para executar o Redis: Docker (recomendado), WSL/Ubuntu (fácil) ou um servidor Redis nativo/alternativa para Windows

## Baixar imagens
As imagens usadas pelo frontend estão neste repositório upstream:

https://github.com/esensato/nosql-2025-02/tree/main/img

Baixe os arquivos de imagem e coloque-os dentro da pasta `public/` do projeto (o `index.html` referencia imagens no mesmo diretório). Exemplo: `public/super_coffee.png`, `public/mocha_delicious.png`, `public/latte_love.png`.

## Opção A — Docker (recomendada, funciona no Windows)
1. Instale o Docker Desktop para Windows (se ainda não tiver).
2. Puxe e inicie o contêiner Redis:

```bash
docker pull redis:7
docker run -d --name redis -p 6379:6379 redis:7
```

3. Verifique se está rodando:

```bash
docker ps
```

4. Teste o Redis (usando o cliente dentro do container):

```bash
docker exec -it redis redis-cli ping
# deve responder: PONG
```

Para parar/remover o container:

```bash
docker stop redis
docker rm redis
```

## Opção B — WSL2 (Ubuntu) no Windows
1. Abra sua distribuição WSL (ex.: Ubuntu).
2. Instale e inicie o Redis:

```bash
sudo apt update
sudo apt install redis-server -y
sudo service redis-server start
```

3. Teste:

```bash
redis-cli ping
# deve responder: PONG
```

Observação: por padrão o servidor vai escutar em `127.0.0.1:6379`. Se você executar a sua aplicação Node.js no Windows (fora do WSL), use `redis://127.0.0.1:6379` ou ajuste conforme a rede do WSL.

## Opção C — Redis nativo no Windows / alternativo
Redis oficial não tem suporte ativo para Windows nativo; opções:
- Usar Memurai (comercial/para dev) — https://www.memurai.com/
- Usar uma build não oficial (não recomendado para produção)

## Testando a conexão a partir do Node.js
1. Na raiz do projeto, instale a dependência Redis:

```cmd
cd %CD%  
npm install redis
```

2. Exemplo mínimo de conexão (arquivo `redis-client-example.js`):

```js
const { createClient } = require('redis');

const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const client = createClient({ url });

client.on('error', (err) => console.error('Redis Client Error', err));

(async () => {
  await client.connect();
  console.log('Conectado ao Redis:', url);

  // exemplo simples: armazenar um item no hash do carrinho
  await client.hSet('carrinho:usuario1', 'super_coffee', JSON.stringify({ nome: 'Super Coffee', quantidade: 2, preco: 4.5 }));
  const itens = await client.hGetAll('carrinho:usuario1');
  console.log('Itens no carrinho:', itens);

  await client.quit();
})();
```

Execute com `node redis-client-example.js` (certifique-se de que o Redis está rodando).

## Integrando ao `server.js` (exemplo rápido)
No `server.js` da aplicação, conecte-se ao Redis e guarde o pedido do frontend. Exemplo simplificado:

```js
const { createClient } = require('redis');
const client = createClient({ url: process.env.REDIS_URL || 'redis://127.0.0.1:6379' });
await client.connect();

// ao receber POST /pedido
// salve o pedido como um hash ou lista: `carrinho:<sessionId>`
// exemplo: await client.hSet(`carrinho:${userId}`, itemId, JSON.stringify(item));
```

Adapte `userId`/identificador conforme sua lógica (session, cookie, header, etc.).

## Como rodar a aplicação (Windows `cmd.exe`)
1. Certifique-se de que o Redis está rodando (uma das opções acima).
2. Na raiz do projeto:

```cmd
npm install
set REDIS_URL=redis://127.0.0.1:6379
node server.js
```

3. Abra o navegador em `http://localhost:3000` (ou na porta que seu `server.js` usar).

## Dicas e resolução de problemas
- Se receber erro de conexão, verifique firewall/localhost e a porta `6379`.
- Se usar WSL e app Node rodando fora, verifique se o endereço de binding do Redis é acessível; use `127.0.0.1` para simplificar.
- Use `redis-cli` ou `docker exec -it redis redis-cli ping` para testes rápidos.
