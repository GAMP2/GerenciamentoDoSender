# Executar o back-end

Use JDK 25 e o Maven Wrapper incluído, pelo terminal do VS Code. Não depende de IntelliJ, scripts privados ou Spring Profiles. Mantenha o terminal na pasta demo.

- Configuração principal: siga [BANCO.md](BANCO.md), copie .env.example para .env privado e configure Aiven/TLS e Resend. Execute .\mvnw.cmd spring-boot:run (Linux/macOS: ./mvnw spring-boot:run). O Spring carrega .env nativamente; variáveis de ambiente, inclusive no Azure, prevalecem.
- Compilação: .\mvnw.cmd -B -ntp -DskipTests package. O .env e certificados ficam fora do JAR e do Git.
- Banco compartilhado: ddl-auto=validate, sem criar/alterar estrutura automaticamente. A CA do projeto em truststore PKCS12 e VERIFY_IDENTITY são obrigatórios na configuração normal. Não coloque senhas na URL.
- Testes Java: prepare apenas MySQL isolado em 127.0.0.1:3308, schema sender_testes e usuário restrito a esse schema. Defina MYSQL_TEST_USER e MYSQL_TEST_PASSWORD no terminal e execute .\mvnw.cmd test. O teste fixa URL local, ddl-auto=update, ignora .env e configura SMTP exclusivamente em 127.0.0.1:1025 (Mailpit).
- Demonstração local independente: configure variáveis de processo para MYSQL_URL no schema local, MYSQL_USER/PASSWORD locais, MYSQL_SSL_MODE=DISABLED e SPRING_JPA_HIBERNATE_DDL_AUTO=update. Configure SPRING_MAIL_HOST=127.0.0.1, SPRING_MAIL_PORT=1025, SPRING_MAIL_USERNAME vazio, SPRING_MAIL_PASSWORD=local-sem-autenticacao, SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH=false, SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE=false, SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_REQUIRED=false, SPRING_MAIL_PROPERTIES_MAIL_SMTP_SSL_ENABLE=false e SENDER_MAIL_FROM=noreply@sender.local. Esses valores são apenas para a instância local; nunca configurar update/SSL desativado no compartilhado. Execute o Maven com -Dspring-boot.run.arguments=--spring.config.import= para ignorar o .env nessa execução.

O front local utiliza 127.0.0.1:4173 ou localhost:4173 e API 8080, sempre no mesmo hostname. Escritas protegidas precisam de X-Sender-Request: 1 e cookies de sessão. FindLove permanece estático. Os demais controllers/fluxos ainda dependem de sua integração; o teste de contexto não equivale à homologação funcional completa.

Preserve ci.yml, arquivos de IDE e contribuições da equipe. Credenciais antigas do histórico aguardam revogação pela responsável; nunca copiá-las de volta para os arquivos atuais. Não execute testes contra a Aiven nem envie e-mails externos sem autorização.
