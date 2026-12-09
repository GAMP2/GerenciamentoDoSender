# Sender — matriz funcional preliminar

> Registro histórico da fase isolada encerrada. Painéis/adaptadores/fixtures citados foram removidos com autorização; os links antigos não estão ativos. Evidências anteriores são preservadas, sem comprovar servidor real. Estratégia atual em TESTES.md; inventário em LIMPEZA_DEMONSTRATIVOS.md.

08/12/2026. Branch pedro/frontend, base 1ac2483. Configurações aprovada. Auditoria de funcionamento e preparação para integração; sem nova auditoria estética, sem consultar/alterar Figma, sem analisar o back-end ou a branch madu.

Correções locais concluídas em `41fc060` — fix: protege renderizacao e coleta de dados (seis scripts). Matriz, documentação e painel descartável permanecem locais, ignorados conforme restrição vigente.

## Como interpretar

1. **Exclusivamente visual:** estrutura/aparência/placeholder; não representa operação real.
2. **Funcional no front-end:** interação local que funciona sem servidor.
3. **Validada com adaptador de teste:** entrada/saída e comportamento exercitados com dados controlados. Não comprova servidor, persistência, segurança ou multiusuário.
4. **Dependente de integração:** só poderá funcionar de verdade após api.js/serviços/contratos/autorização. Inclui operações cujo comportamento local já tem evidência 3.
5. **Incompleta ou problemática:** lacuna/falha de front-end confirmada, distinta de simplesmente faltar servidor.

Cada linha classifica a operação no nível indicado. Por exemplo, coletar um formulário é 2/3; autenticar é 4. A evidência de adaptador não promove a operação real a funcional. As falhas 5 encontradas estão registradas com o resultado da correção abaixo.

Evidências anteriores reutilizadas: AUTENTICACAO_ETAPA_2.md, PERFIL_ETAPA_3.md e seus ajustes, DESCOBRIR_ETAPA_4.md, SOLICITACOES_ETAPA_5.md, CONVERSAS_ETAPA_6.md e CONFIGURACOES_ETAPA_7.md. Seus testes não foram integralmente repetidos nesta auditoria. Evidência nova: testes/auditoria-funcional.html, usando os arquivos reais de produção.

## Matriz atual

| Área | Operação | Classe | Evidência e limite |
|---|---|---:|---|
| Geral | Navegar pelas páginas/sidebars e retornar pelas rotas locais | 2 | Grafo de 22 documentos sem referência ausente; atalhos de Configurações exercitados na etapa 7; sem prova de sessão autorizada |
| Geral | Abrir perfil visitante por ID codificado | 3 | Descobrir/Solicitações/Conversas preservam identidade da pessoa; nova prova de ID e rota visitante com caracteres reservados |
| Geral | Carregar o perfil autorizado correspondente à rota | 4 | Contexto id/visitante/edição e saída carregar preparados; leitura/autorização continuam externas |
| Geral | Tema local Claro/Escuro/Sistema | 2 | tema.js e Configurações; persistência local evidenciada na etapa 7; mudança de SO em tempo real só é acompanhada em Configurações, demais páginas atualizam na próxima carga |
| Geral | Aparência/estrutura de FindLove | 1 | Sem pessoas de demonstração na interface de produção; nenhum serviço de relacionamento |
| Geral | Inércia de FindLove e rejeição de resposta tardia no perfil | 3 | Provas novas de visualização/edição/navegação; demais módulos com evidência nas suas etapas |
| Login/cadastro | Required, email/telefone, senha/confirmar, mostrar/ocultar | 2 | Evidência da etapa 2; validação local não autentica nem define regra de servidor |
| Login/cadastro | Coletar dados da etapa e encaminhar por função única | 3 | Nova coleta/saída no login com erro e nova tentativa, sem navegar |
| Login/cadastro | Autenticar/criar conta e abrir próxima etapa autorizada | 4 | Nenhuma credencial é aceita localmente como autenticação; api.js terá de escolher transição autorizada |
| Verificação | Entrada/colagem/agregação de seis dígitos | 2 | Etapa 2; código permanece string, preservando zero à esquerda |
| Verificação | Enviar/reenviar/verificar OTP e expiração reais | 4 | Saída comum preparada; destinatário, desafio, prazo, limite e confirmação externos |
| Recuperação | Coletar identificação, senha e confirmação; feedback | 2 | Etapa 2; confirmação de senha não é enviada na nova coleta |
| Recuperação | Alterar senha, comprovar alteração, invalidar sessão/tokens | 4 | Página de confirmação não afirma sucesso sem resposta; serviço real não conectado |
| Onboarding | Campos de perfil, gênero, nome e nascimento | 2 | Etapa 2; data futura bloqueada, sem idade mínima inventada |
| Onboarding | Selecionar/filtrar até cinco interesses | 2 | Etapa 2 e reaproveitamento no perfil; sem mínimo obrigatório novo |
| Onboarding | Coletar interesses com os mesmos nomes usados no perfil | 3 | Nova prova coleta nomes, não pesquisa/slug/ícone; mesma função no modal do perfil |
| Onboarding | Persistir etapas e retomar dados após voltar/recarregar | 4 | Não há armazenamento de credenciais/dados de onboarding; sessão/rascunho persistente pertencem à integração |
| Onboarding | Loader/mensagem de preparação do feed | 1 | Progresso de produção oculto; exemplos de porcentagem apenas no adaptador |
| Onboarding | Preparar feed e concluir onboarding de verdade | 4 | Sem job, fonte de progresso ou conclusão real; definir retorno antes de conectar |
| Perfil | Renderizar próprio/visitante, interesses, destaques e fallback | 3 | Etapa 3; novas provas de texto seguro e ID; modelo autorizado deve vir do serviço |
| Perfil | Tentar novamente a leitura, com contexto de rota | 3 | Saída carregar e erro recuperável adicionados nesta auditoria |
| Perfil | Editar campos, abrir/cancelar modais, descartar rascunho | 2 | Etapa 3; nova proteção impede enviar edição antes da leitura |
| Perfil | Renomear destaque preservando metadados/ID externo | 3 | Falha reproduzida e corrigida nesta auditoria; item novo não recebe ID inventado |
| Perfil | Prévia de foto/banner/capa/destaque e coleta dos File originais | 3 | Identidade por referência e arrays independentes comprovados nos ajustes da etapa 3; associação de destaque ainda é por índice do rascunho |
| Perfil | Salvar no servidor, fazer upload, obter URLs definitivas | 4 | Erro preserva rascunho/File; representação de remoção e IDs de novos destaques ainda precisam de contrato |
| Perfil | Adicionar/aceitar/recusar/cancelar/desfazer amizade | 4 | Modais/estados exercitados com adaptador da etapa 3; nenhum efeito remoto comprovado |
| Perfil | Bloquear/denunciar usuário | 4 | Ações locais preparam pedido; aplicação real do bloqueio/denúncia depende do servidor |
| Descobrir | Renderizar card, vazio, erro e navegar pelo resultado recebido | 3 | Etapa 4 e nova prova de ID zero; anterior/próximo não escolhem pessoa localmente |
| Descobrir | Enviar convite e exibir pendência confirmada | 4 | Evidência local de pedido/callback/animação da etapa 4; timer só conclui efeito já confirmado |
| Solicitações | Abas, formulário @ e validação de formato | 2 | Etapa 5; regra de formato local não estabelece unicidade/limites de servidor |
| Solicitações | Renderizar recebidas/enviadas/resultado de busca | 3 | Etapa 5 e nova prova de payload inválido recuperável, ID zero e link com ID de pessoa |
| Solicitações | Buscar pessoas, enviar/aceitar/recusar/cancelar convite | 4 | Etapa 5 validou interface com adaptador; autorização/duplicatas/consistência reais ainda externas |
| Conversas | Filtrar contatos autorizados já recebidos e selecionar conversa | 2 | Etapa 6; sem busca de pessoas novas ou ID derivado do índice |
| Conversas | Renderizar histórico, autoria, texto, imagens e estados | 3 | Etapa 6 e novas provas de itens nulos/IDs; ausência e desconhecido continuam distintos |
| Conversas | Compor texto, Enter/Shift+Enter, prévia/visualizador/cópia | 2 | Etapa 6; operações locais não equivalem a enviar mensagem |
| Conversas | Coletar rascunho, File original e conversa correspondente | 3 | Etapa 6 e nova prova de referência File independente dos campos serializáveis |
| Conversas | Enviar/reenviar/editar/excluir mensagem no servidor | 4 | Confirmações de teste na etapa 6; sem transporte, persistência ou sucesso local de produção |
| Conversas | Entregue/lida/falha/editada, presença e digitação remota | 4 | Entradas externas preparadas e exercitadas com adaptador; não dependem de timers para confirmar estado |
| Conversas | Silenciar, bloquear, denunciar e excluir conversa | 4 | Modais/callbacks locais validados na etapa 6; efeitos reais não comprovados |
| Configurações | Abas, validações, modais e preferência local de tema | 2 | Etapa 7; tema local separado dos dados persistidos pelo servidor |
| Configurações | Coletar propostas e aplicar respostas de mesma conta/pedido | 3 | 39 verificações da etapa 7, reaproveitadas como evidência anterior |
| Configurações | Alterar email/telefone/senha e verificar contato | 4 | Desafio e confirmação precisam vir do servidor; sem OTP/senha aceita ficticiamente |
| Configurações | Privacidade e notificações efetivas/persistidas | 4 | Front conserva valor confirmado durante espera/erro; servidor deve aplicar as regras |
| Configurações | Exibir bloqueados/vazio/erro e preparar desbloqueio | 3 | Etapa 7; lista dinâmica, ID estável e retirada após confirmação controlada |
| Configurações | Desbloquear usuário de verdade | 4 | Não recria amizade/conversa localmente; conciliação com outros módulos e efeito real pendentes |
| Configurações | Sair/excluir conta e revogar sessão | 4 | Modais/validações de front existem; limpeza/navegação só após confirmação externa adequada |
| Suporte | Apresentar conteúdo/links recebidos | 3 | Texto seguro e validação HTTPS na etapa 7; nenhum documento legal/destino real inventado |
| Suporte | Canal real de ajuda/reporte/termos/política/versão | 4 | Recursos reais ainda não fornecidos; suporte da autenticação também é apenas saída preparada |
| Integração transversal | Atualizar amizade/bloqueio/privacidade ao trocar de página | 4 | Páginas recebem modelos independentes; não existe cache/store fictício compartilhado |
| Integração transversal | Bootstrap api.js, sessão, autorização e restauração após navegação | 4 | Arquivo/transporte ainda não implementados; depende da próxima análise e dos contratos |
| Legados | Aliases e assets/folha antiga não utilizados | 1 | Arquivos preservados, sem efeito de negócio; alias de visitante sem ID não identifica pessoa válida; limpeza requer aprovação |

## Falhas classe 5 confirmadas e corrigidas

| Falha antes da correção | Prova dirigida | Resultado atual |
|---|---|---|
| Autenticação sem coleta/saída comum; seleção de interesses não integrava FormData | Login/onboarding não encontravam funções de integração | 3: coletarDadosAutenticacao/solicitarAcaoAutenticacao e coleta compartilhada de interesses |
| Perfil sem tentativa de leitura/contexto público da rota | Revisão do caminho de leitura e novas provas de erro/rota | 3: pedirLeituraPerfil/coletarContextoPerfil e botão recuperável |
| Resposta tardia mostrava perfil em FindLove; editor mantinha formulário de pessoa | Falhas reproduzidas em visualização e edição | 3: guardas nas entradas, formulário oculto e navegação inerte |
| Editor enviava substituição antes de ler os dados reais | Callback de salvar recebia rascunho de perfil desconhecido | 3: envio impedido enquanto dadosPerfil é null |
| Renomear destaque descartava seu ID externo | Destaque com id=destaque-a retornava sem id após edição | 3: metadados do item existente preservados; sem inventar ID para novo item |
| Item nulo derrubava lista/histórico | Solicitações [null], contatos [null] e mensagens [null] geravam exceções | 3: entradas recusadas com erro/recarga; dados inválidos não viram lista vazia confirmada |
| Descobrir/Solicitações confundiam ID numérico zero com ausência | Botões/pedido permaneciam bloqueados para id=0 | 3: IDs finitos ou strings não vazias; comparação estrita preservada |

Nenhuma dessas falhas reproduzidas ficou pendente. Isso não significa ausência de outros defeitos: entradas com formatos fora do modelo ainda devem ser validadas no adaptador real; os testes dirigidos não constituem fuzzing, homologação completa ou teste de servidor.

## Identidades e formatos compartilhados

| Conceito | Campos de apresentação | Regra para o futuro api.js |
|---|---|---|
| Pessoa/perfil | perfil.id em Descobrir/Solicitações; dadosPerfil.id; contato.perfilId em Conversas | Mapear a mesma identidade sem usar @/nome/posição. A rota serializa ID como texto; não usar parseInt indiscriminadamente |
| Conta/sessão própria | usuarioId em Conversas/Configurações | Não presumir que equivale ao ID de contato ou perfil; identidade autorizada vem da sessão real |
| Convite | solicitacao.id separado de solicitacao.perfil.id | Não trocar destinatário por convite; mapear receber/enviar/aceitar/cancelar pelo ID correto |
| Contato/conversa/mensagem | contato.id, conversa.id/contatoId, mensagem.id/conversaId/autorId | IDs independentes. Autor compara com usuarioId; confirmação precisa conservar conversa/mensagem correspondentes |
| Bloqueado | id na lista de Configurações; contatoId no chat; perfil no pedido do perfil | Mapear explicitamente alvo/pessoa/bloqueio ao contrato real; não passar cegamente o mesmo objeto entre módulos |
| Destaque | id opcional externo, nome/imagem; File por índice do rascunho | ID recebido agora é preservado ao editar. Definir criação/remoção/reordenação e manter vínculo do File sem fabricar ID |
| Username | nomeUsuario no onboarding; usuario no perfil/busca/contato | Mapear nomes de campo, @ e normalização conforme contrato; busca tem pré-validação local, não identidade de negócio |
| Interesses | nomes como Música/Leitura | Coleta compartilhada devolve nomes; slugs data-interesse são apenas de UI/ícones. Mapear IDs de catálogo se o servidor os usar |
| Telefone/OTP/data | telefone string; codigo string; dataNascimento YYYY-MM-DD; dataHora de mensagem com fuso | Não converter telefone/código em número; não deduzir fuso nem expiração por apresentação |
| Arquivos | File separado de URL de prévia e de conteúdo definitivo | Preservar referência original até upload; não serializar File em JSON ou usar blob como upload |
| Pedido/revisão | pedido/geracao locais; revisao de mensagem externa | Pedido não é ID de servidor; definir mapeamento de revisão, idempotência e ordenação antes de conectar |

## Preparação para api.js e pendências prioritárias

1. Inicializar a ponte **depois** dos controllers da página (funções globais existentes seriam sobrescritas se definidas antes). Registrar as saídas necessárias e só então iniciar as leituras. Não carregar todos os controllers juntos: cada um pressupõe o DOM do seu módulo; tema.js/interesses.js são os auxiliares compartilhados.
2. Mapear DTOs autorizados para os modelos documentados em INTEGRACAO.md. Preferir uma representação canônica e opaca de ID na ponte; manter tipos consistentes nas comparações. Não inferir estados de amizade por texto ou estado visual de outro módulo.
3. Repassar pedido/geracao/contexto nas respostas de Descobrir/Solicitações/Conversas/Configurações/autenticação. Perfil tem uma saída de leitura com contexto de rota, mas ainda não gerencia versão de sessão/pedido por callback: a ponte deve conferir sessão, pessoa e mudança de modo antes de renderizar, especialmente ao sair e voltar de FindLove. Não criar framework/store para isso nesta auditoria.
4. Depois de amizade/bloqueio/desbloqueio/privacidade, invalidar/reler os modelos relevantes. Aceitar convite em Solicitações não atualiza outro documento HTML aberto; bloquear no perfil/chat não popula automaticamente a lista de Configurações. Essa consistência ainda precisa de respostas/autorização reais.
5. Coordenar snapshot/eventos, buffer inicial e reconexão em Conversas. Histórico desconhecido rejeita eventos parciais; snapshot não mescla mensagens novas ausentes. Confirmar revisões, idempotência e leitura com serviço real, sem timers para sucesso.
6. Definir retomada de cadastro/onboarding, desafio OTP, resultado de feed, upload/remoção e encerramento de sessão. data-destino é referência editorial, não permissão de navegação. Não conectar sucesso arbitrário ou confiar em redirecionamento de URL externa não validada.

## Evidências e limites desta rodada

- Grafo: 22 documentos, sem IDs estáticos duplicados ou recursos/rotas locais ausentes. Varredura de 30 documentos/estilos sem referência local ausente/vazia. O único import remoto encontrado está na folha style.css antiga, sem dependência das páginas atuais; não foi removida.
- Produção: nenhuma importação de tests/, código de demonstração/OTP fixo, conta fictícia ou foto demonstrativa referenciada nos módulos ativos. Nomes restantes em comentário de style.css e imagens antigas sem callsite não são dados exibidos em produção. Arquivos antigos foram preservados.
- Segurança básica por inspeção: conteúdo externo usa textContent; os dois innerHTML do perfil têm texto constante de UI; links de visitante codificam ID; suporte valida HTTPS; apenas tema é gravado em storage. Sem eval, token/OTP/senha persistidos ou timers para confirmar operações reais. Isso não é pentest nem comprovação de autorização.
- Provas novas: 31 verificações nas sete rotas de teste, mais sete verificações do mesmo perfil em contexto visitante com ID reservado; produção de login sem adaptador mantém rota e erro natural. Console final sem erros/warnings. Testes novos restritos às falhas/contratos alterados; sem repetir os testes estéticos ou as suítes completas anteriores.
- Files: referências originais e separação URL/File inspecionadas; nova prova do coletor de chat, evidências anteriores de foto/banner/capa/destaques e fluxo de seleção de imagem de Conversas reutilizadas. Upload real não testado.
- Sintaxe/diff/isolamento verificados antes do commit. Sem novo framework, dependência, endpoint ou api.js fictício. Sem alterações do back-end, outras branches, Figma, exclusão própria, push ou merge. Exclusão preexistente de olho.svg preservada fora do commit. Docs/tests/AGENTS.md permanecem locais e ignorados.

Fora da homologação: servidor, sessão/segurança real, persistência, rede/reconexão, múltiplas abas/usuários, upload real, outros navegadores/leitor de tela e inspeção do back-end. A análise da branch madu permanece pendente de autorização específica após esta entrega.
