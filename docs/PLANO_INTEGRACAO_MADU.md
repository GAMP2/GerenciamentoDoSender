# Plano de adaptação e testes reais — iniciar por autenticação

> Plano histórico, subordinado às decisões definitivas de 08/12/2026 em PLANO.md e PLANO_CORRECOES_ACADEMICAS.md: autorização incremental da Madu; pedro/integracao em worktree; api.js/HttpSession; MySQL local isolado; e-mail via SMTP/JavaMailSender. SMS/Suporte adiados, sem remover interfaces ou simular. Não repetir a análise; nada executado nesta atualização.

**Revisão de escopo SENAI:** consultar PLANO_CORRECOES_ACADEMICAS.md para a sequência simplificada proposta. Os requisitos profissionais do plano histórico abaixo não são todos obrigatórios; hash de senha foi dispensado pela professora, e JWT/WebSocket/Docker são opcionais.

Base: front `41fc060`, back `4059624ccc21d1cf04829811fa05be551d4bb6d4`. **Plano, não execução.** api.js não foi criado; código de produção/back-end/banco não alterados. Compatibilidade e bloqueios nos dois relatórios acompanhantes.

## Proposta de api.js

É adequada para centralizar baseURL por ambiente, requisições, mecanismo de credenciais acordado, parsing JSON/204 e erros HTTP/rede, cancelamento e mapeadores pequenos DTO→modelo local. A branch não contém implementação de api.js ou especificação detalhada da proposta; esta é a avaliação da centralização solicitada, não de um arquivo existente.

Manter DOM/renderização nos controllers atuais e regras/autorização no servidor. Carregar a ponte após os controllers, registrar suas funções de saída e então iniciar as leituras. Não carregar todos os controllers na mesma página nem criar framework/store geral. Não presumir JWT/cookie, localStorage de token, endpoint novo ou estado de sucesso para acomodar lacuna do back.

Mapeamentos iniciais: email do login→LoginRequest.login; IDs Java UUID→strings opacas, nunca índice/@; username→usuario; biografia→bio; avatarUrl/bannerUrl/musicaTitulo/musicaArtista/musicaCapaUrl→foto/banner/musica/artista/capa. Catálogo de interesses por UUID↔nome. Conexao.id é o convite; usuarios A/B são pessoas; BloqueioResponse.id é bloqueio, idBloqueado é pessoa. ConversaResponse.id é conversa e conexaoId é outro ID; MensagemResponse.remetenteId→autorId, conteudoTexto→texto. Não fabricar contatoId, revisão, entregue ou fuso: pactuar o que o modelo real fornece e adaptar apenas o comprovado. Não equiparar perfilPrivado aos controles aprovados nem 204 de desativação à conta excluída.

## Sequência proposta e critérios de saída

1. **Pré-condições:** Madu resolve P0, publica contrato de sessão/erros, ambiente isolado e casos de autenticação. Fixar novo SHA e revisar o delta sobre esta análise. Nenhuma conta real antes disso.
2. **Login primeiro:** adaptar coletarDadosAutenticacao/solicitarAcaoAutenticacao; mapear pedido local e erros sem avançar em falha; estabelecer identidade pela sessão real, não por guardar UsuarioResponse como prova de login. Testar credenciais válidas/inválidas, desativação, logout/expiração/recarregar e acesso sem sessão. Só avançar após observar requisição, resposta e identidade autorizada com duas sessões independentes.
3. **Cadastro/recuperação/onboarding:** antes de implementar, decidir como completar UsuarioRequest com etapas posteriores, sem gravar senha/OTP em storage ou inventar papel/idades. Ajustar validações à política real; usar canal de verificação de teste controlado. Testar uso único/expiração/limites e nova senha com persistência e reautenticação. Data-destino não é permissão de navegar. Não usar o código retornado pela recuperação atual como solução de integração.
4. **Perfil/interesses/Descobrir:** leituras autorizadas, mapear DTOs e carregar modelo; edição por campos realmente persistidos e DTO público seguro. Interesses: ler catálogo e enviar lista de UUIDs, não AtualizarInteressesRequest (rota atual usa array). Feed: mapear lista, sem inventar pendência/amigos a partir da ordem. Compor estado de amizade conforme contrato corrigido. Upload só após endpoint real; preservar File e rascunho no erro, substituir blob por URL definitiva apenas na confirmação.
5. **Solicitações/bloqueios:** mapear enum/status e ator real; testar receber/enviar/aceitar/recusar/cancelar/encerrar de A e B, duplicação e concorrência; reler perfil/feed/listas após mutação. Bloqueio precisa afetar também contato/chat existente e busca. Não conectar MATCH/curtidas ao FindLove.
6. **Conversas:** integrar apenas após autorização por participante e contrato de exclusão/imagem/status. Confirmar texto por resposta com ID real, lido por dado externo e entregue somente se o serviço o fornecer. Conciliar snapshot/eventos/reconexão, mensagens duplicadas, reenvio sem duplicação e File; não usar contador local como versão do servidor.
7. **Configurações/suporte:** mapear somente preferências equivalentes e realmente aplicadas; manter tema local independente. Testar reautenticação/OTP de alteração, lista de bloqueados e efeitos entre páginas; logout/revogação/exclusão conforme semântica real. Deixar controles sem contrato indisponíveis, com feedback natural.

Cada fase exige persistência observada após nova leitura/reinício controlado, erro recuperável e testes de acesso por terceira conta; adaptador de teste continua útil para UI, sem comprovar esses critérios.

## Banco e execução futura isolada

**Encontrado:** Spring Boot 4.1.1 declarado no pom, Java/release 25, Maven wrapper 3.9.16, JPA/Hibernate e driver MySQL. Configuração principal aponta MySQL/Aiven remoto com ddl-auto=update e valores literais; não reutilizar nem iniciar com esses defaults. CI declara MySQL 8.0, mas isso não informa a versão efetiva do banco remoto nem prova que CI passou. H2 está duplicado como dependência runtime/test; o arquivo H2 está em `src/test/application.properties`, fora do diretório padrão de recursos de teste. Nenhum profile isolado/migração/dump SQL versionado encontrado. Teste único: DemoApplicationTests.contextLoads; não valida endpoints nem múltiplas contas.

**Estrutura declarada nas entidades:** usuarios, interesses e junção usuario_interesses; conexoes (dois usuários, tipo/status), conversas (conexão única), mensagens (conversa/remetente); bloqueios_usuario e curtidas (pares únicos declarados); fotos_usuario, destaques_perfil, codigos_recuperacao, denuncias, suspensoes, integracoes_externas. IDs UUID; datas LocalDate/LocalDateTime; vários UUIDs explicitam CHAR(36), outros dependem do mapeamento do provider. Conexão→conversa é OneToOne; conversa→mensagens tem cascade ALL/orphanRemoval. **Isso não comprova o schema remoto efetivo.** Uma constraint de ordenação do par é citada em CurtidaService, mas não há migração correspondente no repo.

**Preparação a aprovar antes de executar:**

- Obter da Madu migrações/DDL sanitizado, versão, charset/collation, índices/constraints e histórico necessários. Sem dados reais, credenciais ou consulta à base remota nesta sessão. Não inventar um banco simplificado para “fazer passar”.
- Criar futuramente checkout/worktree isolado no SHA aprovado, JDK 25 e dependências resolvidas. Validar build **separado** da subida do serviço. Resolver versão/dependências do pom e Dockerfile em ambiente próprio; nada foi compilado agora.
- Usar instância/container MySQL dedicado e descartável, mesma versão/collation/schema reais; conta limitada ao banco de testes, credenciais novas injetadas fora do Git, porta local e volume separados. Sem dados pessoais de produção e sem compartilhamento de schema/volume com Aiven.
- Configuração externa de teste explícita que **substitua**, sem fallback, a configuração principal (`SPRING_CONFIG_LOCATION` ou profile revisado com todas as propriedades necessárias). Definir datasource, credenciais, driver, dialeto MySQL, porta do servidor e origens CORS de teste; conferir destino com dados mascarados antes de iniciar. Após schema por migrações, preferir validate; nunca update/create-drop contra base compartilhada. H2 não substitui esse teste de MySQL.
- Aplicar a estrutura real na instância isolada, então subir o serviço a partir de demo pelo wrapper Maven ou JAR conforme build aprovado. O seed de interesses é uma operação de escrita: só executar depois de nova autorização, no banco isolado. Nenhum desses passos foi executado.

## Requisitos mínimos para E2E/persistência/múltiplas contas

Contas sintéticas A/B/C, sessões de navegador independentes e destinos de email/SMS de teste. Matriz positiva e negativa: A não lê/altera/exclui dados privados de B; C não participa/lê/marca mensagens de A–B; só destinatário aceita/recusa; remetente cancela; bloqueio bilateral impede contato e não recria amizade ao desbloquear. Duplicação concorrente de convites/mensagens deve preservar invariantes reais do schema. Conta desativada/suspensa e sessão expirada não continuam operando.

Confirmar no banco isolado as relações/IDs/estado e senha com hash, depois reler pela API e após reinício preservando o volume de teste. Testar falhas de rede, rollback, OTP usado/expirado, 400/401/403/404/409 conforme contrato, CORS no navegador e uploads com bytes/URL/remoção reais. Capturar evidências sanitizadas por caso: SHA, ambiente, request/response sem segredos, estado antes/depois e resultado. Observar que o DELETE conversa atual faz exclusão global/cascade e que DELETE usuário é desativação antes de aprovar qualquer cópia de sucesso.

**Retomada:** revisar os três relatórios com Madu/Pedro, escolher mecanismo de sessão e recorte da fase 1; somente após aprovação implementar api.js e autorizar ambiente de testes. Nenhuma tarefa de execução/banco está implicitamente autorizada por este plano.
