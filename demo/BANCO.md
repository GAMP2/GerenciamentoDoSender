# Banco principal e testes locais

O back-end continua com application.properties, sem Spring Profiles ou novas classes de configuração. A configuração principal usa Aiven e Resend; as execuções locais usam MySQL isolado e Mailpit.

## Configurar no VS Code

1. Na pasta demo, copie .env.example para .env e preencha MYSQL_URL, MYSQL_USER e MYSQL_PASSWORD somente no arquivo privado. Use o hostname, porta e banco fornecidos pela responsável; a URL deve ser JDBC, sem usuário/senha ou parâmetros SSL. Não use createDatabaseIfNotExist no banco compartilhado.
2. Para reproduzir a conexão comprovada em 09/12/2026, defina MYSQL_SSL_MODE=REQUIRED no .env e deixe MYSQL_TRUSTSTORE_URL/PASSWORD vazios. TLS obrigatório, sem validar certificado/hostname; SELECT 1 e Hibernate validate aprovados sem escrita. Para validar certificado, defina MYSQL_SSL_MODE=VERIFY_IDENTITY e obtenha o certificado CA do projeto pelo console da Aiven, conferindo a origem com a responsável. Guarde como demo/.local/ca.pem. Crie o truststore local com o JDK, a partir de demo:

   ~~~powershell
   New-Item -ItemType Directory -Force .local
   keytool -importcert -alias aiven-ca -file .local/ca.pem -keystore .local/aiven-truststore.p12 -storetype PKCS12
   ~~~

   Informe a senha do truststore no terminal, quando solicitada; não a coloque no comando/histórico. Preencha MYSQL_TRUSTSTORE_URL com a URI file:/// do caminho absoluto desse arquivo e MYSQL_TRUSTSTORE_PASSWORD com essa senha, somente no .env privado. Use barras / na URI. Certificado, truststore e credenciais não devem ir ao Git ou ao chat.
3. Use CHAVE=valor, sem export/aspas. O arquivo é lido como propriedades Java: uma barra invertida literal precisa ser duplicada. O Spring carrega .env do diretório de execução; por isso, inicie o Maven/JAR dentro de demo.
4. Depois de autorizada a primeira conexão, use a tarefa **Sender: Spring Boot** (ou, dentro de demo, .\mvnw.cmd spring-boot:run; no Linux, ./mvnw spring-boot:run). **Sender: iniciar completo** inicia front e essa execução principal com Resend. Não exige instalar o MySQL local. O JDK precisa estar no JAVA_HOME/PATH.

Sem MYSQL_SSL_MODE explícito, TLS usa VERIFY_IDENTITY por padrão, valida CA e hostname e não recorre ao truststore do sistema. Não configure useSSL, sslMode, certificados ou senhas na query de MYSQL_URL, pois a URL do Connector/J pode sobrepor propriedades. MYSQL_SSL_MODE=REQUIRED foi o modo remoto comprovado. DISABLED somente nas tarefas locais isoladas, nunca na Aiven. Sem configuração ou certificado válido, a execução deve falhar; não há fallback para MySQL local.

Hibernate usa ddl-auto=validate por padrão no banco compartilhado: confere a estrutura existente e falha se houver incompatibilidade, sem criar ou alterar tabelas automaticamente. update é aplicado somente pelas execuções locais e pelo teste Java isolado. show-sql=false evita logs SQL desnecessários. Não há senha root/root no código.

## E-mail

O EmailService original da Madu atende recuperação e envio de código de cadastro, com o mesmo JavaMailSender/remetente. Na execução principal, preencha SENDER_MAIL_HOST (padrão smtp.resend.com), SENDER_MAIL_PORT (587), SENDER_MAIL_USERNAME (resend), SENDER_MAIL_PASSWORD e SENDER_MAIL_FROM no .env privado ou ambiente. O remetente deve ser autorizado no Resend. Não há chaves ou senhas padrão no código. Não use a execução principal para testes de envio.

## Azure

Gere o JAR a partir da pasta demo com `.\mvnw.cmd -DskipTests package`. O Maven inclui index.html e src/ da raiz do repositório. Publique target/demo-0.0.1-SNAPSHOT.jar no App Service Java SE 25. A página inicial e a API usam a mesma origem HTTPS, e o servidor de desenvolvimento local continua na porta 4173.

Defina SENDER_WEB_ORIGIN como a origem HTTPS pública exata, por exemplo https://sender-exemplo.azurewebsites.net, sem caminho ou barra final. Defina SESSION_COOKIE_SECURE=true. PORT ou SERVER_PORT configuram a porta interna.

Configure MYSQL_URL, MYSQL_USER, MYSQL_PASSWORD, MYSQL_SSL_MODE=VERIFY_IDENTITY, MYSQL_TRUSTSTORE_URL, MYSQL_TRUSTSTORE_PASSWORD e as variáveis SENDER_MAIL_* do Resend no App Service. Disponibilize o truststore em um caminho privado acessível ao processo e use sua URI file:///. Mantenha o Hibernate em validate. As credenciais ficam nas variáveis de ambiente da hospedagem. O empacotamento e a execução do JAR foram verificados localmente; o deploy no Azure ainda precisa ser verificado.

## Testes e integração isolados

- **Sender: Spring Boot local** / -Acao BackLocal: força 127.0.0.1:3308/sender_integracao, ignora .env e usa as credenciais privadas geradas em .local/ambiente.json.
- **Sender: iniciar local**: front + Mailpit + Spring Boot/MySQL isolados. Os testes HTTP existentes dependem dessa tarefa local, nunca da principal.
- **Sender: testes MySQL** / -Acao Testes: usa sender_testes e MYSQL_TEST_USER/MYSQL_TEST_PASSWORD. O teste Java também fixa URL/schema local e desativa importação de .env, mesmo fora da tarefa. Nunca apontar esses nomes para o banco compartilhado.
- Somente as execuções locais usam ddl-auto=update e SSL desativado. Variáveis substituídas pelas tarefas são restauradas ao terminar. Host/porta/auth/TLS/remetente SMTP são fixados em Mailpit local, mesmo se variáveis Resend estiverem definidas no processo.

.env, .local/, *.p12 e *.jks estão ignorados; somente .env.example pode ser versionado. Aiven validada somente em leitura/schema, sem autorizar testes/escritas no compartilhado. Resend externo e Azure não homologados.

Referências: [configuração externa do Spring Boot](https://docs.spring.io/spring-boot/reference/features/external-config.html), [validação TLS no Connector/J](https://dev.mysql.com/doc/connectors/en/connector-j-server-authentication.html), [CA exigida pela Aiven](https://aiven.io/docs/platform/concepts/tls-ssl-certificates).
