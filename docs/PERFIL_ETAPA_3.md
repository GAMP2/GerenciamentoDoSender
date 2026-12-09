# Etapa 3 — Perfil e edição de perfil

> Registro histórico da fase isolada encerrada. Painéis/adaptadores/fixtures citados foram removidos com autorização; os links antigos não estão ativos. Evidências anteriores são preservadas, sem comprovar servidor real. Estratégia atual em TESTES.md; inventário em LIMPEZA_DEMONSTRATIVOS.md.

Entrega de front-end em `pedro/frontend`, em 07/12/2026. Não houve push, alteração do Figma, exclusão de arquivo versionado ou avanço ao módulo Descobrir.

## Confirmação da etapa anterior
Autenticação e configuração inicial estavam implementadas, verificadas e commitadas em `a2e3ce2`, `af4dca3` e `8a16025` (correção dos campos aprovada pelo Pedro). Não foi encontrada pendência de interface que impedisse a etapa 3. A integração real continua pendente, conforme INTEGRACAO.md. Nesta etapa, a seleção compartilhada de interesses recebeu regressão no navegador: busca sem acentos, limite de cinco e ausência de navegação/sucesso fictício em produção aprovados.

## Implementação e reaproveitamento
- `src/pages/tela-inicial.html`: uma visualização para perfil próprio e visitante (`?perfil=visitante`), sem duplicar a interface. Banner, identidade, descrição, música, destaques e interesses; interseção de interesses calculada a partir dos dados recebidos. Estados de solicitação nenhuma/enviada/recebida e amigos, menus de segurança e confirmações.
- `src/pages/editar-perfil.html`: informações, descrição com limite existente de 101 caracteres, foto, banner, capa, artista/música, interesses e gestão de destaques. Rascunho em memória; cancelar modais preserva o estado anterior e descartar exige confirmação. Salvar um modal atualiza a prévia, não confirma persistência no servidor.
- `src/pages/Sobre-meu-amigo`: compatibilidade redireciona ao visualizador compartilhado; o arquivo foi preservado, sem renomeação. Servidores que não servem HTML para arquivos sem extensão podem baixar esse endereço antigo; os links novos usam `.html`.
- `src/styles/perfil.css`: CSS específico do módulo, flex/grid, tokens de tema, sidebar e modais nativos. Sem framework, dependência nova, animação especial ou `!important`. `global.css`, fontes locais e `tema.js` reaproveitados.
- `src/scripts/perfil.js`: funções pequenas para renderização, edição, estados e modais. Dados de usuário entram por `textContent`; arquivos de imagem têm MIME e decodificação conferidos e prévia por object URL. URLs temporárias são liberadas no descarte/saída. Ponto `solicitarAcaoPerfil` permanece explicitamente indisponível até os contratos reais; não há endpoint inventado nem armazenamento de perfil em localStorage. `mostrarEstadoPerfil` expõe espera/erro e bloqueia os campos durante espera.
- `src/scripts/interesses.js`: mesma busca, seleção e limite de cinco do onboarding, agora inicializáveis no conteúdo de um modal, sem listeners duplicados.
- Doze SVGs/PNGs originais extraídos para `src/assets/images/perfil-*`. O ícone de conversas recebeu recorte do fundo exportado junto da sidebar, mantendo os paths originais. O avatar de menu exportado separadamente foi reservado na auditoria local, pois a foto do perfil recebido já alimenta a navegação.

## Figma consultado
Arquivo `HqJwzpDYFUSDW4UyOdswxR`, acesso somente de leitura, skill figma-design-to-code. Contextos e imagens da página desktop:
- Friendship: próprio `2003:76/155`, visitante `2013:474/567`, edição `2015:392/518`.
- FindLove: próprio `2013:278/376`, visitante `2013:660/754`, edição `2087:11063/12910`.
- Dez modais Friendship nos dois temas: foto, banner, capa, remover música, interesses, gerenciar/adicionar/editar/remover destaque e descartar. Famílias `2056:5525–6535` e `2056:6906–7916` (IDs são referências, não frames intermediários gerados).
- Solicitação recebida, menus e confirmações de cancelar solicitação/desfazer amizade: `2062:9945–10820`.
- Segurança, bloqueio e denúncia: `2094:11739–12094`.

Geometria desktop conferida em 1440×900: sidebar 220, main x252, banner 1156×244, gaps de 24; nome x408/y236, usuário y281 e botão de edição y278/44, correspondentes ao Figma. Fonte Sora/Inter/Damion local. Os chips FindLove escuros seguem o laranja do frame específico; nenhuma correção foi feita no Figma.

## Testes executados no navegador integrado
1. Perfil próprio e visitante; edição; imagens originais sem quebra; comparação visual das telas e amostras de modais com os contextos do Figma.
2. Visualização/edição × claro/escuro × larguras 1440, 1024 e 390: 12 verificações sem overflow horizontal nem imagens quebradas. Modal de interesses em 390: largura 358, altura 726, botões acessíveis. Não é homologação de um design mobile oficial.
3. Dez modais de edição abertos nos dois temas; foco dentro do diálogo, cancelamento, Escape e retorno ao acionador exercitados. Submodais retornam à gestão de destaques. Confirmado descarte com saída para o perfil e cancelamento de descarte preservando alterações.
4. Interesses: selecionar/desmarcar, sexto interesse bloqueado, filtro `musica`/`programacao` sem acentos, ausência de resultados, cancelamento sem aplicar e salvar no rascunho.
5. Destaques: abrir visualização, editar nome, nome obrigatório, adicionar com imagem, impedir adicionar sem imagem, remover/cancelar remoção. Atalho Adicionar no perfil abre gestão já preenchida após carregar os dados do cenário.
6. Música: edição e remoção confirmada; falta de artista/música correspondente impede envio e pode ser corrigida sem erro preso. Descrição limitada a 101 e obrigatoriedade do nickname conferidas.
7. Arquivos fictícios pelo adaptador isolado: imagem PNG válida, MIME inválido e PNG corrompido. Foto cancelada não muda o rascunho; salvar foto/banner/capa aplica blob à prévia; adicionar destaque com blob funciona. O processamento usa as funções de produção.
8. Solicitação recebida/aceite, envio, cancelamento e desfazer amizade exercitados com respostas exclusivamente locais. Segurança: abrir/cancelar bloqueio, exigir motivo e responder denúncia no adaptador. Nenhum serviço real chamado.
9. Espera: `aria-busy=true`, inputs/textareas/botões bloqueados; erro reabilita campos e conserva rascunho; resposta de sucesso isolada atualiza a versão inicial. Produção sem adaptador: erro de carregamento e salvar indisponível, sem perfil inventado e sem sucesso fictício.
10. FindLove no painel: paleta alternativa e controles do perfil inertes; em produção não carrega pessoas nem conecta ações. Navegação de módulos também fica inerte nesse modo. Tema anterior e viewport restaurados no encerramento.
11. Console da aba sem erros/warnings ao encerrar. `node --check` nos scripts modificados e adaptador; referências locais das páginas verificadas; `git diff --check` aprovado.

## Painel descartável
`http://127.0.0.1:4173/tests/perfil.html` (servidor `node tests/servidor-local.cjs`). Linkado pelo painel geral. Escolhe próprio/visitante, tela, tema, modo estático, amizade, dados vazios e sucesso/erro/espera. A opção de arquivos fictícios revela controles extras somente nos modais de teste. O servidor injeta o adaptador apenas nas rotas permitidas `/tests/perfil/`; a aplicação não importa nem depende de `tests/`. Figma/dados fictícios não são carregados como uma sessão real. O painel não persiste alterações entre recargas.

## Limitações e diferenças intencionais
- O seletor nativo `filechooser` do navegador integrado travou em duas tentativas. A seleção pelo diálogo do sistema não foi validada; a cadeia de processamento, erros e prévias foi exercitada com objetos File do adaptador de testes. Upload real não existe sem contrato/servidor.
- Sessão, identidade, leitura/persistência do perfil, upload seguro, amizade, bloqueio e denúncia reais dependem do servidor. Validação local e modais não são autenticação nem autorização.
- Fotografias: substituição/prévia da foto e das imagens de destaques, sem inventar galeria, recorte, limites de tamanho ou regras de quantidade não acordados. Um destaque contém nome e imagem nesta entrega; contrato e limites finais pendentes.
- Busca de interesses foi reaproveitada do onboarding no modal, aumentando sua altura em relação ao frame sem busca. Layout adaptativo em larguras menores não possui referência desktop equivalente. Detalhes opcionais da denúncia mantêm o controle acessível.
- As referências FindLove são demonstráveis com dados fictícios só no painel. A aplicação mostra o estado estático/indisponível sem reutilizar dados reais de Friendship nesse modo. Nenhum matchmaking, envio de interesse ou chat real.
- Configurações e demais módulos não foram implementados nesta etapa. Outros motores de navegador, leitor de tela e envio real ao servidor não testados.

## Arquivos para avaliação posterior
- `src/styles/style.css`: folha antiga sem import/link encontrado em `src/` e `index.html` após esta consolidação. Candidata a exclusão após revisão da equipe; preservada.
- `src/pages/Sobre-meu-amigo`: alias legado sem extensão. Avaliar exclusão ou configuração de redirecionamento do servidor quando rotas forem acordadas; preservado.
- A exclusão preexistente de `src/assets/images/olho.svg` já estava no working tree ao iniciar; não foi feita nem stageada nesta etapa. O login usa o ícone original extraído `olho-sender.svg`.
- Demais fotos/SVGs antigos podem ter uso nos módulos ainda não reformulados. Não foram excluídos ou classificados definitivamente como obsoletos.

## Git
Commits locais: `8f4986d` (doze recursos originais) e `b508dfd` (seis arquivos de interface/estilo/lógica), ambos com autor Suawpe <pdrocagens@gmail.com>. Índice vazio após os commits; única alteração restante é a exclusão preexistente de olho.svg, preservada fora deles. `AGENTS.md`, `docs/` e `tests/` continuam ignorados por `.git/info/exclude`, sem force-add. Nenhum push.

## Ajuste pontual do rascunho de imagens — 07/12/2026

O rascunho agora tem duas estruturas separadas em perfil.js:
- `rascunhoPerfil`: campos e URLs usadas na visualização, incluindo URLs `blob:` temporárias.
- `arquivosRascunhoPerfil`: `foto`, `banner`, `capa` como File original ou null; `destaques` como array de File/null alinhado por índice a `rascunhoPerfil.destaques`.

A seleção só entra no rascunho depois da decodificação válida e de Salvar no modal. Cancelar não altera o File já aplicado. Renomear um destaque mantém seu File; substituir sua imagem troca a referência; remover destaque remove a mesma posição no array de arquivos. Remover música limpa o File da capa. Descartar/recarregar por `carregarEdicaoPerfil(dados)` limpa as seleções anteriores. Nenhum File é guardado em localStorage, JSON ou contrato fictício de servidor.

`coletarEdicaoPerfil()` mantém seu formato anterior. `coletarArquivosPerfil()` retorna novo objeto/array com as referências originais dos File, sem cloná-los. O formulário chama `solicitarAcaoPerfil('salvar', dados, arquivos)`. O terceiro argumento é opcional para preservar as outras ações. Ainda não há upload nem endpoint implementado. Após um salvamento real, carregar os dados/URLs definitivos retornados pela API; em erro, preservar o rascunho e os arquivos. Os índices são uma associação do rascunho atual, não IDs ou schema de API aprovados. O significado de remoção/ausência de arquivo deverá ser acordado no contrato.

perfil.js teve instruções separadas por linha, blocos e mapas de textos expandidos e comentários nos pontos de integração. Sem novas dependências ou reorganização de módulos. As mensagens de desenvolvimento foram substituídas por textos naturais no perfil, nos avisos compartilhados de autenticação e na orientação de bem-vindo. Não foram criados caminhos de sucesso sem servidor. FindLove permanece estático e com ações inativas; sua explicação técnica fica apenas no painel/documentação.

Testes nesta revisão: navegador integrado com arquivos File do painel isolado, identidade por referência original comprovada para foto/banner/capa/destaques; separação dos campos/URLs; array coletado independente; cancelamento de seleção e substituição; substituir e renomear; adicionar/remover destaque com índices alinhados; remoção da capa; envio dos mesmos File ao terceiro argumento; espera/erro preservando referências; MIME inválido e imagem corrompida rejeitados; cancelamento de descarte preserva e descarte confirmado limpa. Regressão do limite de interesses, visualização da edição escura, mensagens naturais de produção, reenvio/suporte e bem-vindo, FindLove inativo; console sem erros/warnings. Tema e viewport restaurados. Sintaxe e diff de whitespace verificados. O seletor nativo continua sem homologação; esta revisão usou o fluxo File por controles isolados, não upload real.

Arquivos antigos preservados, inclusive style.css e alias Sobre-meu-amigo. A exclusão local preexistente de olho.svg permanece fora do stage/commit. Correção do registro anterior: o ícone atual se chama `olho-login.svg`, não `olho-sender.svg`.

Commit deste ajuste: `614dac2` (perfil.js, autenticacao.js e bemvindo.html). Painel e documentação atualizados apenas localmente, ignorados pelo Git.
