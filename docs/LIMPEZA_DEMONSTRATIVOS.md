# Limpeza autorizada dos recursos demonstrativos

Decisão do Pedro: encerrar a fase isolada e seguir para integração acadêmica real. Limpeza no diretório de trabalho de pedro/frontend, base 41fc060. Nenhuma mudança no código de produção/back-end, exceto retirada de sete imagens comprovadamente exclusivas do adaptador demonstrativo. Branches/históricos e exclusão preexistente de olho.svg preservados. Nenhum push, merge, banco ou Aiven acessado.

## Arquivos removidos — 25

Painéis/variantes (8):

- tests/playground.html
- tests/autenticacao.html
- tests/perfil.html
- tests/descobrir.html
- tests/solicitacoes.html
- tests/conversas.html
- tests/configuracoes.html
- tests/auditoria-funcional.html

Adaptadores e controlador de painel simulado (7):

- tests/adaptador-autenticacao.js
- tests/adaptador-perfil.js
- tests/adaptador-descobrir.js
- tests/adaptador-solicitacoes.js
- tests/adaptador-conversas.js
- tests/adaptador-configuracoes.js
- tests/auditoria-funcional.js

Fixtures exclusivas da interface demonstrativa (3):

- tests/fixtures/descobrir-foto.png
- tests/fixtures/descobrir-moldura-referencia.svg
- tests/fixtures/bbh-bartle.css

Fotografias usadas exclusivamente no adaptador de perfil (7):

- src/assets/images/perfil-avatar.png
- src/assets/images/perfil-banner.png
- src/assets/images/perfil-bruna.png
- src/assets/images/perfil-capa.png
- src/assets/images/perfil-friends.png
- src/assets/images/perfil-games.png
- src/assets/images/perfil-me.png

## Dependências e preservação

Antes da remoção, varridos index.html e HTML/CSS/JS/SVG de src/: nenhum callsite de produção referencia as sete imagens ou os recursos em tests/fixtures. O código de produção não importava painéis/adaptadores. Nomes/rotas citados em docs são evidências históricas, não dependências executáveis.

tests/servidor-local.cjs foi mantido como infraestrutura estática; retiradas todas as rotas de cenário, injeção de adaptadores e emulação de movimento. O processo antigo foi encerrado. Servidor não reiniciado durante a limpeza.

Preservados os cinco arquivos de tests/auditoria (fontes.css, icone-login.svg, login-referencia.png, original-perfil.png e perfil-avatar-menu.png) como acervo histórico da auditoria inicial, sem painel, injeção ou respostas simuladas. Documentação, matriz, relatos de testes e demais assets de produção preservados. Não foi feita limpeza geral de legados/arquivos sem uso.

As verificações de auditoria removidas eram acionadas pelo painel e acopladas a dados/respostas simulados. Seus resultados/casos continuam nos relatórios; não havia suíte independente útil nesses arquivos a preservar sem recriar um ambiente simulado. Nenhum teste automatizado do back-end ou de outra branch foi tocado. Não foi criado teste, mock, fixture ou substituto de servidor novo.

## Verificações e estado

Verificações restritas à limpeza: dependências antes/depois; 30 documentos/estilos e 190 referências locais válidas; ausência de painéis/adaptadores/fixtures de interface remanescentes; sintaxe do servidor estático aprovada. Nenhuma nova auditoria estética/funcional dos módulos. Produção já usava mensagens naturais e não continha badges/controles de playground ou simulação; os controles técnicos desaparecem com a retirada dos painéis. Erros e confirmações reais não foram escondidos/alterados. FindLove preservado estático e inerte.

Integração, testes com back-end real/MySQL isolado e api.js **não executados**. Dependências/pendências continuam nos planos. Relatórios antigos receberam aviso de arquivamento; seus links de painéis não são mais ambientes disponíveis.

Sem commit novo nesta etapa para preservar os históricos das branches originais; sete exclusões de imagens versionadas ficam no diretório de trabalho, fora do índice. Os demais recursos/documentos já eram ignorados localmente. A limpeza pode ser incluída num commit próprio na futura branch de integração quando autorizada. Exclusão preexistente de olho.svg permanece separada e não pertence a este lote.
