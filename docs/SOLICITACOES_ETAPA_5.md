# Solicitações — etapa 5 (08/12/2026)

> Registro histórico da fase isolada encerrada. Painéis/adaptadores/fixtures citados foram removidos com autorização; os links antigos não estão ativos. Evidências anteriores são preservadas, sem comprovar servidor real. Estratégia atual em TESTES.md; inventário em LIMPEZA_DEMONSTRATIVOS.md.

Descobrir e suas animações aprovados pelo Pedro nesta retomada; Solicitações explicitamente autorizada. Branch pedro/frontend, base ff93a27. Apenas a exclusão preexistente de olho.svg estava pendente; preservada fora do stage. Sem troca de branch, exclusões próprias, push/merge, back-end, Figma ou avanço para Conversas.

## Entrega

busca-amigos.html reformulada como interface única: abas Recebidas, Enviadas e Buscar usuário. Conteúdo antigo de conversas e pessoas fictícias removido dessa página, sem excluir arquivos/recursos. Não há um HTML por estado. CSS global/perfil, fonte local, tokens/temas, sidebar, ícones, estrutura de modal e padrões simples de DOM/eventos reaproveitados. Três arquivos de produção nesta etapa: página existente, solicitacoes.css e solicitacoes.js; nenhum asset/dependência novo.

Cards com nome/ID/foto dinâmicos, avatar circular 64×64, object-fit cover, inicial calculada como fallback e retorno ao fallback quando imagem falha. Bordas, cor, recorte e dimensão pertencem ao CSS. Identificadores separados para convite e perfil; Ver perfil usa a rota de visitante existente com ID codificado.

Aceitar atualiza contagem e retira o card após confirmação externa; recusar/cancelar usam confirmação nativa com Voltar/Escape, erro recuperável e retorno de foco. Espera bloqueia repetição da operação; sucesso/retirada não ocorre por timeout sem confirmação. Controles de outro card continuam disponíveis durante animação. Botões dos cards em retirada permanecem desabilitados e o ID já retirado é rejeitado mesmo antes da remoção visual.

Busca com validação superficial de @, envio por formulário/Enter, inicial, inválido, indisponível, encontrado, enviado/pendente, amizade correspondida, solicitação recebida e erro. Indisponibilidade é resposta explícita, não interpretação de falha de rede. Estado de amizade vem dos dados recebidos; não é determinado pela posição. Pesquisa/convites sem endpoint até acordo de integração. Contagens desconhecidas não são mostradas como zero; null e [] distintos.

Animações: aceite 250ms, recusa/cancelamento 200ms, resultado 200ms, barrinha de espera até resposta (ciclo 900ms). CSS/JS simples, animationend com fallback de retirada; timers não confirmam servidor. prefers-reduced-motion elimina os efeitos; retirada imediata na preferência reduzida. A conclusão da animação só devolve foco se ele ainda precisar sair do card, preservando navegação posterior do usuário.

FindLove usa somente o estado vazio estático de referência: sem pessoas, pesquisa ou ações reais, abas desabilitadas e navegação inert. Troca de modo limpa resultado e invalida respostas em trânsito; funções de dados rejeitam atualizações no modo estático. Operação de amizade em trânsito invalidada exige recarga das listas ao retornar, pois seu resultado real ainda precisará ser conciliado com servidor.

## Figma consultado

Skill figma-design-to-code, somente leitura. Recebidas 2017:510/670; enviadas 2017:587; busca inicial/encontrado/indisponível/enviado/já adicionado 2049:2991/3041/3096/3146/3201; encontrado escuro 2049:3306; inválido 2068:11012; vazios finais recebidas/enviadas 2064:10646/10663 (família final escolhida, sem duplicação dos anteriores 2058); FindLove vazio 2019:783; modal de cancelamento já compartilhado com perfil 2062:10231. Não revisitados módulos aprovados para auditoria.

Geometria em 1440×900: abas x252/y145, 1156×48; título da lista y217; primeiro card x252/y266, 1156×112; ações x884/y301. Vazio: ícone y334, título y382, descrição y419. Busca: formulário y292 e resultado y376, estrutura fluida. Fotos da referência tratadas como conteúdo substituível; testes reutilizam fixture existente, não exportam fotografia emoldurada. Ícone vazio existente aplicado com máscara CSS e coração existente na navegação estática FindLove.

## Verificações executadas

- node --check solicitacoes.js, adaptador-solicitacoes.js e servidor-local.cjs; referências HTML/CSS, diff/stage e recursos reaproveitados conferidos antes do commit.
- Navegador integrado: três abas × temas claro/escuro × larguras 1440, 1024, 390 = 18 verificações sem overflow horizontal. A largura estreita é adaptação funcional, não novo design mobile oficial.
- Cards e modal comparados com referências; recebidas/enviadas e vazios, pesquisa inicial/encontrado e estados conferidos. Avatares panorâmico, retrato e quadrado mantiveram 64×64/cover; ausente/corrompido voltaram à inicial com a mesma moldura.
- Aceitar, recusar, cancelar e enviar contra adaptador isolado; Voltar/Escape preservam convite; erro no cancelamento mantém modal/contagem e permite nova tentativa; sucesso só após resposta. Espera com três cards preservados e botão desabilitado; erro de aceite conservou os três. Durações computadas de aceite 0.25s, cancelamento 0.2s e barrinha 0.9s conferidas.
- @ inválido não chama integração. Encontrado/indisponível/amigos/enviada/recebida, envio pendente e incremento de Enviadas testados; texto semelhante a HTML permanece literal. Busca alterada enquanto aguarda invalida a resposta anterior; falha gera estado próprio de erro. Link de visitante contém ID de perfil codificado.
- Dez verificações do painel aprovadas: listas/contagens, inválido sem pedido, texto seguro/amizade, limpeza/rejeição de respostas/inércia FindLove, resposta antiga ignorada, vazio explícito, indisponível distinto e ausência de overflow.
- Último convite recebido e enviado retirados: contagens zero e textos vazios correspondentes; foco no painel ao acabar recebidas. Navegação de abas com setas/Home/End, Enter no formulário e confirmações/Escape exercitados. Cliques em sequência não produziram duplicação de registros; a lista só muda para os eventos efetivamente recebidos.
- Movimento reduzido emulado somente em tests/ (sinal JS e regras reais do @media): card retirado sem efeito e resultado com animation-name none, mantendo pendência/contagem. Não foi alterada/homologada a preferência real do sistema operacional.
- Produção sem adaptador: recarga/busca mostram erro natural, sem pessoas ou sucesso inventado. FindLove com listas vazias, busca/abas inertes e sem perfil visível confirmado na árvore acessível. Console final sem erros/warnings; fixture corrompida foi intencional no cenário específico. Tema de teste só altera atributo da página; viewport restaurado.

## Painel e limites

http://127.0.0.1:4173/tests/solicitacoes.html — servidor node tests/servidor-local.cjs. Mesmo HTML/CSS/JS de produção, adaptador injetado apenas em /tests/solicitacoes/. Respostas manuais também disponíveis dentro do modal, identificadas como teste. Dados/nomes/fotos/respostas de demonstração somente no painel. Sem dependência de tests/ em produção.

API, autorização, persistência, seleção real, consistência entre módulos e leitura do visitante por ID dependem de contrato/servidor. Formato local de @ é pré-validação, não regra definitiva de unicidade/segurança. Paginação/totais reais e regras de nomes precisam ser alinhados antes da integração; listas atuais são o conjunto recebido, sem inventar paginação. Outros navegadores não homologados.

Assets antigos antes referenciados em busca-amigos foram preservados: foto-amigo, Beatriz-amiga, Amanda-amiga, Paulo-amigo, Rafaela-amiga, Kiara-amiga, Marina-amiga e Imagem_garota agora sem dependência desta tela; Henrique-amigo ainda usado em mensagens. Transferência/remoção em lote continua pendente de autorização e revisão final, conforme PROGRESSO.md.

docs/, tests/ e AGENTS.md permanecem locais e fora dos commits. Conversas depende da próxima aprovação do Pedro.

Commit local: `6430585` — feat: implementa solicitacoes de amizade. Índice vazio; única alteração Git restante é a exclusão preexistente de olho.svg.
