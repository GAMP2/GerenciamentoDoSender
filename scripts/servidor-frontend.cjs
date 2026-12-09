const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf' };

const servidor = http.createServer(function (pedido, resposta) {
    let caminho;
    try {
        caminho = decodeURIComponent(new URL(pedido.url, 'http://127.0.0.1').pathname);
    } catch {
        resposta.writeHead(400).end();
        return;
    }
    const arquivo = path.resolve(raiz, '.' + (caminho === '/' ? '/index.html' : caminho));
    const relativo = path.relative(raiz, arquivo);
    if (relativo.startsWith('..') || relativo.split(path.sep).some(function (parte) { return parte.startsWith('.'); }) || !(relativo === 'index.html' || relativo.startsWith('src' + path.sep))) {
        resposta.writeHead(403).end();
        return;
    }
    fs.readFile(arquivo, function (erro, conteudo) {
        if (erro) { resposta.writeHead(404).end(); return; }
        resposta.writeHead(200, { 'Content-Type': tipos[path.extname(arquivo)] || 'application/octet-stream' });
        resposta.end(conteudo);
    });
});
servidor.listen(4173, '127.0.0.1', function () {
    console.log('Front pronto em http://127.0.0.1:4173');
});
