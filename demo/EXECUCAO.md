# Execução do back-end

Entrega baseada diretamente em origin/madu (4059624ccc21d1cf04829811fa05be551d4bb6d4), com as alterações de demo/ em pedro/integracao (3c3eed9). Controllers, services, repositories, entidades, mappers e UUIDs originais preservados. Dockerfile, wrapper executável e demais arquivos exclusivos da branch continuam existentes; Docker não é requisito. As contribuições de Maria Eduarda Miranda Torres e da equipe permanecem no histórico original.

## Requisitos e execução no terminal do VS Code

JDK 25 (JAVA_HOME configurado), Maven Wrapper já incluído, MySQL local e SMTP local (por exemplo, Mailpit oficial). Não é necessário IntelliJ. Não instalar serviços automaticamente nem conectar à Aiven.

Prepare previamente uma instância MySQL isolada em 127.0.0.1:3308, um banco vazio sender_integracao em utf8mb4 e um usuário local limitado a esse banco. Para testes, prepare outro banco vazio sender_testes e permissões limitadas a ele. Nunca usar contas ou senhas pessoais. Hibernate ddl-auto=update cria a estrutura pelas entidades JPA; não depende de um arquivo SQL de estrutura. Em bancos locais antigos já existentes, alterações de nulabilidade de papel ou unicidade de telefone podem exigir conferência manual; não aplicar mudanças no banco remoto.

Defina as variáveis no terminal local, sem versionar seus valores:

- SENDER_MYSQL_USER e SENDER_MYSQL_PASSWORD: credenciais da instância isolada, obrigatórias.
- SENDER_MYSQL_PORT: padrão 3308; SENDER_MYSQL_DATABASE: padrão sender_integracao.
- SENDER_HTTP_PORT: padrão 8080; SENDER_MAIL_FROM: remetente local opcional.

SMTP é local em 127.0.0.1:1025, sem autenticação/TLS, adequado apenas ao ambiente isolado. Com Mailpit, leia a caixa em http://127.0.0.1:8025. Verificação obrigatória usa JavaMailSender; sem SMTP real o cadastro informa erro e não cria uma conta incompleta. Não inventar códigos nem ignorar a confirmação.

Na pasta demo, execute .\mvnw.cmd -B -ntp -DskipTests package para compilar e .\mvnw.cmd spring-boot:run para iniciar (no Linux/macOS, ./mvnw). Para o teste Java existente, defina SENDER_MYSQL_DATABASE=sender_testes no terminal e execute .\mvnw.cmd test. Nunca executar testes no banco de uso da equipe. demo/src/test/application.properties permanece no caminho original, mas não é resources e o Maven não o carrega automaticamente; as variáveis e application.properties principal definem a execução. O teste contextLoads valida apenas inicialização/JPA; não comprova todos os fluxos funcionais.

Use o front-end em http://127.0.0.1:4173 ou http://localhost:4173, sempre no mesmo hostname da API. Requisições precisam incluir credenciais do cookie e X-Sender-Request: 1 nos métodos de escrita protegidos. HttpSession identifica o usuário, sem JWT. Login/sessão/logout, cadastro por etapas/e-mail e leitura/edição textual de perfis já foram testados com MySQL local. Permissões e integração dos demais controllers ainda estão pendentes. Senhas fictícias seguem o escopo acadêmico sem criptografia; cookies HTTP locais e SMTP aberto não constituem configuração para publicação na internet.

Os arquivos de configuração atuais não contêm credenciais. O histórico original de madu já continha configuração sensível; esta entrega não reescreve nem limpa o histórico e não deve ser tratada como um histórico sanitizado. A responsável pelas credenciais deve avaliar sua revogação/rotação antes de qualquer distribuição pública. Nenhum push foi realizado.
