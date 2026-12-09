# Sender no VS Code

## Retomada em outro computador

Leia [docs/CONTINUIDADE.md](docs/CONTINUIDADE.md). Clone pedro/integracao, abra a raiz no VS Code, instale ferramentas/recomendações, prepare MySQL isolado novo e use Sender: iniciar local com Mailpit. .local é gerado na nova máquina; não copiar arquivos privados. Credenciais compartilhadas somente por canal privado com a responsável.

Mailpit/cadastro completo, login, perfil/logout/edição e ações sociais já homologados; bloqueios antigos abaixo são históricos. Próxima prioridade: Conversas básicas com texto/histórico/polling. Resend principal sem envio externo homologado; Aiven validada em leitura/schema com REQUIRED, que não verifica certificado.

## Configuração atual do banco

Preparação do principal compartilhado e TLS em [demo/BANCO.md](demo/BANCO.md). Execute o Maven dentro de demo para carregar o .env privado; variáveis do Azure têm prioridade. Aiven posteriormente validada: SELECT 1, TLS REQUIRED e Hibernate validate (09/12/2026), sem escrita; veja BANCO.md. Use as tarefas **locais** para testes e demonstrações isolados. Os registros históricos abaixo não substituem esse guia.

## Escopo da preparação original

Front consolidado em 86505c4; back original de madu em 4059624ccc21d1cf04829811fa05be551d4bb6d4, atualizado/conferido em 09/12/2026. Proveniência em demo/ORIGEM.md. Trabalhar em pedro/integracao e preservar as branches originais. A preparação preservou os fontes originais; o incremento de login/HttpSession/api.js descrito ao final evolui diretamente essa base.

## Ferramentas

- Windows com PowerShell 5.1 ou superior, VS Code, JDK 25, Node.js e MySQL 8.0. O wrapper Maven vem no projeto; não é necessário instalar Maven global nem IntelliJ.
- Definir JAVA_HOME para o JDK e incluir o diretório bin do MySQL no PATH do terminal antes da preparação. Não gravar caminhos pessoais nos arquivos compartilhados. Reiniciar o terminal/editor após alterar variáveis locais.
- Instalar as recomendações de .vscode/extensions.json: Extension Pack for Java e Spring Boot Extension Pack. As tarefas usam ferramentas de terminal e não dependem do IntelliJ ou de extensões para executar.
- Mailpit portátil oficial: [instalação](https://mailpit.axllent.org/docs/install/). Colocar mailpit.exe em .local/ferramentas ou no PATH. Não precisa de serviço do Windows. As tarefas não fazem download automático.

## Preparar uma vez

Abrir a raiz deste worktree no VS Code e executar **Terminal > Executar Tarefa > Sender: preparar ambiente**. A tarefa exige JDK/MySQL existentes e não instala serviços.

Ela cria .local/ambiente.json com caminhos locais e senhas fictícias aleatórias e inicializa um diretório MySQL novo em .local/mysql. Esse diretório inteiro é ignorado pelo Git. Não compartilhar nem versionar configuração, dados, chaves ou logs locais. Uma preparação repetida preserva dados e credenciais; não apaga/recria a instância. Se a inicialização falhar, consultar o log antes de qualquer ação manual.

## Executar

| Tarefa | Finalidade |
|---|---|
| Sender: MySQL local | Processo isolado em 127.0.0.1:3308, sem serviço; cria os bancos vazios e usuário restrito a eles na primeira inicialização |
| Sender: front-end | Arquivos estáticos em http://127.0.0.1:4173; sem injeção ou respostas de negócio; apenas index.html e src ficam acessíveis |
| Sender: Spring Boot | Execução principal com demo/.env ou variáveis de ambiente; banco compartilhado somente após autorização |
| Sender: Spring Boot local | Inicia MySQL isolado e API em 127.0.0.1:8080, sem carregar .env |
| Sender: Mailpit | SMTP 127.0.0.1:1025 e caixa em http://127.0.0.1:8025, sem encaminhamento para fora |
| Sender: iniciar completo | Front + execução principal com Resend; exige configuração privada e autorização de conexão/envio |
| Sender: iniciar local | Front + Mailpit + Spring Boot/MySQL isolados, para testes e demonstrações |
| Sender: compilar | Gera o JAR, sem executar testes |
| Sender: testes MySQL | Executa os testes originais no banco sender_testes, com MySQL local como dependência |

As tarefas podem também ser executadas por powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/ambiente.ps1 -Acao Preparar (ou MySQL, Back, BackLocal, Compilar, Testes, Mailpit). O front usa node scripts/servidor-frontend.cjs. O parâmetro ExecutionPolicy vale somente para esse processo; não altera a política da máquina e não contorna bloqueios de Controle de Aplicativo.

Encerrar as tarefas pelo VS Code (Terminal > Encerrar Tarefa), começando pelo Spring Boot, depois front/Mailpit e por último MySQL. Não encerrar processos MySQL de outras instalações. Reabrir tarefas já ativas não cria outra instância. Uma porta ocupada causa erro; não há uso automático de banco desconhecido.

## Banco e configuração

- Instância e diretório próprios em .local/mysql, bind apenas em 127.0.0.1 e porta 3308, sem utilizar os serviços MySQL já existentes ou seus diretórios. MySQL X desativado.
- Bancos sender_integracao e sender_testes, conta sender_local restrita a esses schemas e senha de administrador independente. Senhas ficam somente no arquivo ignorado, sem argumentos de linha de comando.
- application.properties usa MYSQL_URL, MYSQL_USER e MYSQL_PASSWORD obrigatórios; a execução principal carrega demo/.env e exige TLS com validação. As tarefas BackLocal/Testes sobrescrevem o destino com loopback e injetam somente credenciais locais. Não há fallback de banco; não usar H2 para validar integração.
- Nas execuções locais, Hibernate ddl-auto=update gera as tabelas e relacionamentos a partir das entidades/anotações JPA originais. Não é necessário arquivo SQL externo. O SQL do script prepara apenas bancos e permissões, não a estrutura de negócio.
- Não foram consultados dados/DDL remotos. Versão, collation, índices/constraints e alterações manuais do banco remoto permanecem desconhecidos; não impedem a geração local pelas entidades. Local: MySQL 8.0.46, utf8mb4/utf8mb4_0900_ai_ci. Não afirmar equivalência ao schema remoto.
- Testes funcionais futuros usam exclusivamente esse back/MySQL e contas fictícias cadastradas pelos fluxos reais. O teste contextLoads confirma o contexto/JPA, não comprova cadastro, sessão, permissões, upload ou envio de e-mail. Não há mocks de negócio ou playgrounds novos.

## Verificação desta preparação — 09/12/2026

JDK 25.0.4.1, Node 26.13.1 e Maven Wrapper 3.9.16 verificados. Extensões Java/Spring instaladas no VS Code desta máquina; recomendações compartilhadas sem configuração pessoal. Build original concluído; Spring Boot 4.1.1 iniciado com MySQL local; 14 tabelas criadas pelo Hibernate em cada banco. Teste original contextLoads: 1 executado, sem falhas/erros. Front HTTP 200; tentativa de ler .local por HTTP recebeu 403. Reinicialização controlada do MySQL confirmou as 14 tabelas preservadas em cada banco; encerramento normal conferido. Todos os processos desta verificação foram encerrados, com dados locais preservados.

**Impedimento Mailpit:** versão portátil 1.34.1 obtida da publicação oficial, SHA256 conferido; execução bloqueada pelo Controle de Aplicativo do Windows. Tarefa preparada, mas SMTP/Mailpit e início completo ainda não foram validados. Não alterar/contornar a política de segurança. A inicialização independente do front/MySQL/Spring Boot funciona sem Mailpit nesta etapa, pois integração JavaMailSender ainda não existe.

**Avisos existentes:** pom declara H2 duas vezes e o teste emite aviso de agente da dependência de testes; não impediram build/contexto. Preservados para revisão pontual futura, sem refatoração nesta etapa. Não houve integração funcional, seed, criação de contas da aplicação ou chamada de endpoints de negócio.

Login, api.js e HttpSession foram autorizados e implementados no incremento descrito abaixo. Cadastro/onboarding foram autorizados no incremento abaixo; a conclusão segue bloqueada por SMTP. Recuperação, perfil e demais módulos aguardam nova aprovação. SMS e Suporte adiados; FindLove estático. Preservar o visual aprovado e deixar uma revisão de polimento para o final.

## Primeiro incremento funcional — login e sessão

Implementados POST /auth/login (LoginRequest: login/senha), GET /auth/sessao e POST /auth/logout. Login e consulta retornam o UsuarioResponse existente, sem senha; logout retorna 204 sem corpo. Falta de sessão/credenciais inválidas retorna 401, campos vazios 400 e origem/envio indevido 403.

AuthController guarda apenas o UUID do usuário na HttpSession; login válido troca a sessão e invalida o cookie anterior. Consulta/logout utilizam exclusivamente essa identidade e verificam a conta no repository. Cookie JSESSIONID: HttpOnly, SameSite=Lax, Path=/, sem domínio compartilhado, timeout de inatividade de 30 minutos. Secure=false somente para o HTTP local. Respostas /auth não ficam em cache.

CORS com credenciais aceita somente http://127.0.0.1:4173 e http://localhost:4173. Usar o mesmo hostname no front e API; não alternar localhost/127 durante uma sessão. POST /auth exige X-Sender-Request: 1; cabeçalho não é identidade nem substitui a sessão. A lista de origens e o preflight impedem formulários e scripts de outras origens de enviarem essas operações com cookies. Clientes HTTP autorizados podem usar o cabeçalho sem Origin; não há JWT ou novas dependências.

api.js centraliza fetch, credentials: include, JSON/FormData, resposta vazia e erros HTTP/rede/timeout. O login usa o formulário existente e consulta a sessão antes de avançar. Não usa localStorage para autenticar. Demais páginas ainda não foram ligadas a api.js: o perfil após login mostra seu erro real de leitura; logout na API está pronto, mas a integração do modal de Configurações fica para o módulo correspondente. As rotas antigas de outros módulos ainda precisam receber autorização nas próximas etapas; este incremento não comprova proteção global do back-end. Cadastro/onboarding/recuperação não foram integrados.

**Testes reais:** tarefa Sender: testar login real (ou node scripts/testar-login.cjs, com MySQL/Spring ativos). Na versão atual, exige duas contas fictícias previamente cadastradas de verdade; as contas persistem no banco local. O script não limpa dados nem faz seed SQL. Dados de acesso ficam apenas em .local/contas-login.json ignorado. Não há mocks ou respostas inventadas.

Resultado em 09/12/2026: 57 verificações HTTP aprovadas, incluindo login por e-mail/username, credenciais inválidas, sessão/logout anônimos, campos vazios, CORS/preflight, bloqueio de POST sem cabeçalho, cookie, 204, troca de conta, invalidação do cookie antigo e isolamento entre duas contas/sessões. No navegador, formulário inválido mostrou erro recuperável; login válido e consulta da sessão confirmados em 127.0.0.1 e login válido em localhost. Esses testes usaram Spring Boot/MySQL reais e não dependem de contextLoads. Build e sintaxe JS aprovados.

## Cadastro e onboarding — 09/12/2026

Implementação conectada aos componentes/DTOs originais da Madu; conclusão positiva ainda bloqueada pela ausência de SMTP. Sem Mailpit alternativo, código retornado pela API, confirmação manual de banco ou bypass de teste. JavaMailSender foi acrescentado com spring-boot-starter-mail (dependência necessária ao requisito). Host SMTP continua local 127.0.0.1:1025, sem iniciar serviço ou contornar o bloqueio. Remetente opcional por SENDER_MAIL_FROM; credenciais SMTP futuras somente em configuração externa. Timeouts de conexão/leitura/escrita: 3 segundos.

| Operação | Contrato |
|---|---|
| POST /usuarios/cadastro | UsuarioRequest parcial: email, telefone, senha; cria rascunho na HttpSession e envia código por SMTP. Falha SMTP retorna 503, sem confirmar envio ou criar conta |
| GET /usuarios/cadastro | Estado real do rascunho e etapa pendente; nunca retorna senha ou código |
| POST /usuarios/cadastro/reenviar | Envia novo código; só altera o código pendente depois de aceitação pelo SMTP |
| POST /usuarios/cadastro/verificar | {codigo}; só confirma o e-mail diante do código realmente enviado pela sessão correspondente |
| POST /usuarios/cadastro/perfil | UsuarioRequest parcial: nome, username, genero; valida e guarda na sessão |
| POST /usuarios/cadastro/pessoais | UsuarioRequest parcial: nomeCompleto, dtNasc; valida e guarda na sessão |
| POST /usuarios/cadastro/interesses | Array de UUIDs reais do catálogo, no máximo cinco, sem repetições/IDs inexistentes |
| POST /usuarios | Agora conclui somente o rascunho completo e com e-mail confirmado; o corpo do cliente não comprova verificação. Retorna 201/UsuarioResponse e cria sessão autenticada somente após commit |

POSTs exigem X-Sender-Request: 1 e origens locais permitidas. A criação antiga por JSON completo sem rascunho verificado está fechada. As etapas podem validar/guardar dados na sessão enquanto o envio está bloqueado, mas isso não muda o estado de verificação nem autoriza a conclusão/navegação. A transação final utiliza salvar/UsuarioMapper/UsuarioRepository e a relação original de interesses; não deve haver usuário parcial se uma validação falhar. Esse caminho positivo transacional ainda depende de teste real com SMTP.

Mapeamento: nickname → username; nomeUsuario (como deseja ser chamado) → nome de exibição; nomeCompleto e genero persistidos em campos próprios. Gênero aceita somente as opções existentes (masculino, feminino, outro, naoInformar), sem atribuição automática. Papel, objetivo e preferências de idade ficam sem valor porque não são coletados. Campos e enums existentes foram mantidos. Senha segue o formulário: 8 a 20 caracteres, sem obrigar a composição adicional do DTO antigo. Telefones são normalizados para dígitos; e-mail para minúsculas. Nome/username/telefone/e-mail e data são validados no servidor; duplicidades retornam 409.

O rascunho e a senha permanecem somente na memória da HttpSession (persistência de sessão desativada); são removidos ao concluir ou substituídos ao reiniciar. A API não expõe senha/código. O código de seis dígitos vale 15 minutos, é consumido ao confirmar, admite cinco tentativas e reenvio após 60 segundos. Esses limites/fluxos positivos não foram testados com uma mensagem recebida, pois SMTP está indisponível. Não liberar confirmação por console/reflexão/SQL para testar.

**Banco local existente:** JPA adicionou nome_completo/genero, mas não removeu o NOT NULL antigo de papel nem criou a unicidade de telefone. Foram aplicados uma vez, em sender_integracao e sender_testes locais, somente os ajustes equivalentes às anotações atuais: ALTER TABLE usuarios MODIFY papel ENUM('ALUNO','FUNCIONARIO') NULL; ALTER TABLE usuarios ADD CONSTRAINT uk_usuarios_telefone UNIQUE (telefone). Nenhum registro foi excluído/reatribuído; os valores/UUIDs existentes foram preservados. Banco novo é gerado pelas entidades JPA atuais; não depende de SQL externo. Não aplicar comandos contra Aiven.

O catálogo real vazio foi populado pelo endpoint /interesses/seed original da Madu: 13 itens persistidos com UUIDs gerados pelo banco/JPA. O front liga esses UUIDs aos componentes/ícones existentes; não envia nomes como IDs. Nenhum fixture/playground/adaptador de interface foi criado.

**Evidências:** 73 verificações HTTP reais na primeira execução (incluindo população do catálogo), 71 na execução final com catálogo já existente, de cadastro (validações, duplicidades de e-mail/telefone/username, recuperação dos dados do rascunho, isolamento, catálogo/UUIDs e recusa de criação sem verificação); 53 verificações de regressão do login com contas reais anteriores. SQL de leitura confirmou zero contas criadas para os e-mails pendentes e 13 interesses. Navegador: confirmação de senha, coleta, erro de envio/reenvio, restauração sem senha e redirecionamento de interesses/bem-vindo para a verificação. CSS, assets, FindLove, perfil e demais módulos preservados.

Tarefa **Sender: testar cadastro sem SMTP** ou node scripts/testar-cadastro.cjs exige Spring/MySQL reais. O roteiro verifica o erro SMTP real 503; se SMTP estiver funcionando, exige um novo roteiro com recebimento real, não deve fingir falha/sucesso. Duplicidades usam contas já existentes de .local/contas-login.json; se ausentes, o roteiro registra esses casos como bloqueados e continua o restante. Não cria contas por atalho.

**Bloqueados:** envio/recebimento positivo de e-mail, confirmação com código recebido, expiração/consumo/reenvio positivo, navegação completa após confirmação e persistência final atômica de usuário/interesses/autologin. Código preparado, mas não homologado nesses caminhos. Recuperação de senha, SMS, Suporte e perfil fora deste incremento.

## Perfis e logout integrados — 09/12/2026

Escopo autorizado: perfil próprio, logout pelo modal de Configurações, visitante, interesses em comum e edição textual. API centralizada em api.js; identidade vem da HttpSession, nunca de storage. FindLove permanece estático/inativo. Upload, edição dos interesses/destaques, ações de amizade/bloqueio/denúncia e demais configurações ainda não foram integrados neste incremento. Seleções File originais permanecem no rascunho; o salvamento textual recusa alterações não textuais sem descartá-las ou confirmar upload.

| Operação | Contrato atual |
| --- | --- |
| GET /usuarios/perfil | Perfil próprio identificado pela sessão |
| GET /usuarios/{id} | Perfil público do visitante, sessão obrigatória; 404 inexistente, 403 bloqueio entre contas ou perfil privado sem amizade |
| PATCH /usuarios/perfil ou /usuarios/{id} | Somente proprietário; campos opcionais nome (1–150), username (3–50), biografia (até 101), musicaTitulo/musicaArtista (até 150, ambos preenchidos ou ambos vazios). Campos externos são recusados (400); username duplicado retorna 409; transação evita alterações parciais |
| POST /auth/logout | Modal utiliza exclusivamente o 204 real existente; limpa dados da tela e retorna ao login |

PerfilResponse expõe apenas UUID, nome, username, biografia, URLs/música, interesses reais (id/nome/icone), destaques, amizade, proprio e interessesEmComum (UUIDs). Não inclui e-mail, telefone, nascimento, nome completo ou senha. A comparação por UUID foi extraída da lógica original de gerarFeed e é reutilizada no servidor; o JS apenas apresenta sua classificação, mantendo todos os interesses do visitante. Perfil próprio lista seus próprios interesses, sem comparação fictícia. Chips verdes e molduras existentes preservados; compartilhados recebem contorno e descrição acessível. Referência consultada apenas: perfil visitante 2013:474.

Nickname corresponde a username e Nome de exibição a nome, como no cadastro. Textos retornados usam textContent/value. O UUID do perfil carregado acompanha a edição pela rota existente: trocar a sessão por outra conta não autoriza salvar o rascunho anterior nessa outra identidade. Respostas tardias são ignoradas ao mudar para FindLove/sair da página; retorno pelo histórico reconsulta a sessão. CORS/cabeçalho também protegem PUT/PATCH/DELETE em /usuarios/**. Rotas antigas de exclusão, interesses, feed e status conferem o proprietário para não contornar a identidade introduzida aqui. Isso não representa integração completa dos demais controllers; listagem/busca antigas e permissões de outros módulos continuam para seus incrementos.

Verificado: compilação; 51 verificações direcionadas HTTP/MySQL local (mais restauração pelas rotas reais); navegador com conta fictícia: leitura após login, edição e recarga, texto semelhante a HTML exibido literalmente, erro de duplicidade com rascunho preservado, visitante com Leitura compartilhada/Esportes distinto, FindLove inerte, cancelamento/confirmação da saída e retorno pelo histórico sem dados autenticados. Não foram repetidos os 71 testes de cadastro. Estados de amizade enviada/recebida/ativa e as recusas por bloqueio/perfil privado usam os repositories reais, mas esses cenários relacionais não foram exercitados neste recorte; não afirmar homologação das suas ações.

Executar node scripts/testar-perfil.cjs ou a tarefa Sender: testar perfis reais com o ambiente ativo. Usa as duas contas fictícias reais de .local/contas-login.json (mesmo arquivo do teste de login); exige catálogo real com pelo menos três interesses e conta A sem capa musical. Altera apenas textos/interesses dessas contas pelos endpoints existentes, confere persistência diretamente no MySQL e restaura pelos endpoints no finally. Não usar contas pessoais. Não contém credenciais compartilhadas, seed de usuários, mocks ou acesso remoto.

Iniciador completo: serviços iniciados pelo VS Code conferidos ativos (front 4173, API 8080, MySQL 3308, Mailpit 1025/8025), front/caixa HTTP 200 e sessão anônima 401; usuário/interesses previamente cadastrados sobreviveram à reinicialização. A invocação do atalho superior não foi capturada automaticamente; validação registra disponibilidade dos seus serviços, sem inventar evento do editor. Spring Boot foi reiniciado isoladamente para carregar este incremento, mantendo os outros serviços/dados locais.

## Integração social — 09/12/2026

Descobrir, busca @, solicitações/amizades e bloqueio/desbloqueio conectados aos controllers/services originais, UUIDs e HttpSession. Requisições centralizadas em api.js; CORS/cabeçalho/no-store abrangem conexoes/bloqueios. Nunca serializar Usuario em resposta social. APIs de relação usam UUID de Conexao, distinto do UUID do contato. FindLove inerte; MATCH não é permitido nas rotas sociais integradas. SMTP/Mailpit mantidos.

Roteiros reais: node scripts/testar-social.cjs (27 verificações de feed/busca), acrescentar --amizades (74, três contas e permissões/concorrência), ou --bloqueios (87, bloqueios bilaterais/privacidade/concorrência/persistência). Tarefas VS Code equivalentes adicionadas. Exigem Spring/MySQL locais e .local/contas-social.json com contas fictícias reais a/b/c (id, email, senha), cadastradas pelos fluxos reais; nunca versionar credenciais. Não criam mocks, não cadastram usuários por atalho. Os testes restauram interesses/preferências e removem seus bloqueios; histórico de relações fictícias encerradas fica persistido.

O teste de bloqueios configura temporariamente perfil_privado diretamente no MySQL local para preparar a condição, restaurando-a no finally; isso não homologa alteração de privacidade pela interface. Todas as operações sociais são verificadas pelo HTTP real; SQL também confirma encerramento no banco. Compilação limpa corrigiu uma classe inconsistente de target (ConversaRequest), sem alterar fontes de Conversas; em caso semelhante usar Maven clean package -DskipTests antes do Back. Não confundir aviso antigo de H2 duplicado com falha do MySQL.

## Conciliação de e-mail

Resend é o padrão principal da Madu; Mailpit fica restrito a BackLocal/Testes e iniciar local. EmailService original foi preservado e recebeu somente o envio de cadastro antes existente em UsuarioService, evitando dois emissores independentes. Instruções compartilháveis estão em demo/BANCO.md e demo/EXECUCAO.md.
