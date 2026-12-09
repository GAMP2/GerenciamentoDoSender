# Conversas — entrega da etapa 6

> Registro histórico da fase isolada encerrada. Painéis/adaptadores/fixtures citados foram removidos com autorização; os links antigos não estão ativos. Evidências anteriores são preservadas, sem comprovar servidor real. Estratégia atual em TESTES.md; inventário em LIMPEZA_DEMONSTRATIVOS.md.

08/12/2026. Branch pedro/frontend, base 6430585. Solicitações aprovada pelo Pedro. Implementação nativa em mensagens.html, conversas.js e conversas.css; quatro ícones SVG originais locais. Página anterior consolidada, sem excluir arquivos antigos e sem criar telas por estado. Sidebar, fontes, tokens, temas e modal do perfil reaproveitados.

Commit local: `0186e1e` — feat: reformula conversas (sete arquivos de produção).

## Referências consultadas

Arquivo HqJwzpDYFUSDW4UyOdswxR, página Sender - Desktop. Base 2041:1647; tema 2041:2003; digitação 2041:1754; menu do contato 2060:6260; confirmações 2060:6359/6451/6543/6635; prévia 2060:6737; visualizador 2060:6918; menu/editar/excluir mensagem 2060:7007/7100/7194; vazios 2060:7286/7508; falha 2060:7593; status claros/escuros 2106:12099/12119; FindLove vazio 2060:10716. Somente leitura; módulos aprovados não reauditados. Ícones busca/menu/câmera/relógio extraídos dos assets originais, fotos demonstrativas não incorporadas à produção.

## Comportamentos

Contatos/pesquisa local por nome/@, conversa selecionada, histórico agrupado por data, autoria e status externos, texto seguro, Enter/Shift+Enter, menus/ações permitidas, edição/exclusão confirmadas, silenciar/reativar, bloquear/denunciar, perfil por ID, anexos e visualizador. Fotografia/avatar/imagem recebe conteúdo dinâmico com geometria, recorte e fallback em CSS. Preserva File original separado da prévia blob. Rascunho por conversa; falha não apaga texto/anexo. Sem sucesso fictício ou dados demonstrativos em produção. FindLove estático, vazio e inerte.

Nova mensagem 180ms; digitação 1200ms; exclusão confirmada 150ms; visualizador 200ms; status 150ms. Nó do indicador preservado ao atualizar status para permitir transição real de cor. Movimento reduzido remove animação/transição. Timers não determinam entrega/leitura nem sucesso. Integração detalhada em INTEGRACAO.md, incluindo coordenação de histórico/eventos e resultado incerto.

## Validação executada

- node --check para produção/adaptador/servidor local; verificação de diff, IDs e referências locais antes do commit.
- Navegador integrado: 18 asserções de lógica e 23 de operações aprovadas. IDs independentes, texto seguro, duplicatas, revisões antigas, tombstone, estado desconhecido/vazio/erro, geração antiga e FindLove; envio pendente/erro/identidade, reenvio sem duplicata, editar/excluir, mute/reativar, denunciar/bloquear/excluir conversa, File original, dados sem blob e rascunhos independentes.
- Interação de UI: pesquisa @beatriz, envio por Enter, menu por teclado, edição pelo modal, copiar e leitura do clipboard, denúncia sem motivo, cancelamento da prévia, imagem externa/visualizador, erro do histórico com recuperação. Seletor real do navegador integrado selecionou fixture local e abriu prévia; nenhuma transferência para servidor foi realizada.
- Geometria base 1440×900: moldura x252/y82, 1156×786. Claro/escuro inspecionados; desktop menor 1024×768 sem overflow horizontal. Prévia retrato mantém proporção; visualizador usa contain e altura414. Movimento reduzido emulado: nova mensagem e digitação com duração0; suporte CSS também cobre exclusão/visualizador/status.
- Produção sem adaptador apresenta desconhecido e falha recuperável ao solicitar carregamento, sem pessoas ou sucesso inventados. FindLove desabilita busca/navegação. Console final sem erros/warnings. Viewport restaurado; tema não gravado pelos controles deste painel.

Painel: http://127.0.0.1:4173/tests/conversas.html. Servidor: node tests/servidor-local.cjs (somente loopback). Rotas de teste servem os mesmos arquivos de produção, com adaptador isolado explicitamente identificado. Cenários normal, respostas manuais, erro e movimento reduzido; controles e verificações no painel descartável. Produção não referencia tests/.

## Pendências e limites

Servidor/REST/tempo real, autorização, upload e persistência reais, idempotência e reconciliação de snapshots/eventos continuam pendentes. Sem teste em outros navegadores, preferência real de movimento do SO ou mobile (alvo desktop). Histórico antigo e anexos não são dados de demonstração em produção. Configurações aguarda aprovação; back-end/Figma/branches remotas intocados, nenhum push/merge. Exclusão preexistente de olho.svg não pertence a esta entrega. Arquivos antigos, inclusive Henrique-amigo.svg, preservados. Docs/tests/AGENTS.md ignorados permanecem locais, fora do commit.
