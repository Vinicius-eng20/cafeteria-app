const express = require('express');
const bodyParser = require('body-parser');
const redis = require('redis');
const path = require('path');

const app = express();
let cli = null;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Recebe o pedido do frontend
app.post('/pedido', async (req, res) => {
    try {
        const { itens } = req.body;

        if (!itens || itens.length === 0) {
            return res.status(400).json({ error: "Carrinho vazio" });
        }

        // Armazena o pedido como um stream (boa prática do Redis)
        await cli.xAdd('pedidos', '*', {
            dados: JSON.stringify(itens)
        });

        res.json({ status: "Pedido registrado!" });
    } catch (err) {
        console.error("Erro ao salvar pedido:", err);
        res.status(500).json({ error: "Erro ao registrar pedido" });
    }
});

app.listen(3000, async () => {

    cli = redis.createClient({
        socket: {
            host: '<IP_SERVIDOR_REDIS>',   // coloque o IP do Redis
            port: 6379
        }
    });

    cli.on("error", function (error) {
        console.error(error);
    });

    await cli.connect();

    console.log("Conectado ao Redis:", cli.isOpen);
    console.log(await cli.ping());
    console.log("Servidor Node iniciado na porta 3000");
});
