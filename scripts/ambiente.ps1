param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('Preparar', 'MySQL', 'Mailpit', 'Back', 'BackLocal', 'Compilar', 'Testes')]
    [string]$Acao
)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
$local = Join-Path $raiz '.local'
$arquivoConfiguracao = Join-Path $local 'ambiente.json'

function GerarSenha {
    $bytes = New-Object byte[] 24
    $gerador = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $gerador.GetBytes($bytes) } finally { $gerador.Dispose() }
    return [BitConverter]::ToString($bytes).Replace('-', '').ToLower()
}

function PortaAberta([int]$porta) {
    $cliente = New-Object System.Net.Sockets.TcpClient
    try { $cliente.Connect('127.0.0.1', $porta); return $true }
    catch { return $false }
    finally { $cliente.Dispose() }
}

function EsperarPorta([int]$porta, $processo) {
    for ($tentativa = 0; $tentativa -lt 120; $tentativa++) {
        if ($processo.HasExited) { throw 'Processo encerrado. Consulte os logs em .local.' }
        if (PortaAberta $porta) { return }
        Start-Sleep -Milliseconds 500
    }
    throw "Tempo de inicializacao excedido na porta $porta. Consulte .local."
}

function PrepararAmbiente {
    if (-not $env:JAVA_HOME -or -not (Test-Path (Join-Path $env:JAVA_HOME 'bin/java.exe'))) {
        throw 'Defina JAVA_HOME para o JDK 25 antes de preparar o ambiente.'
    }
    $mysql = Get-Command mysqld.exe -ErrorAction Stop
    New-Item -ItemType Directory -Force -Path $local | Out-Null
    if (-not (Test-Path $arquivoConfiguracao)) {
        $configuracao = [ordered]@{
            javaHome = $env:JAVA_HOME
            mysqlBin = Split-Path $mysql.Source -Parent
            usuario = 'sender_local'
            senha = GerarSenha
            senhaAdmin = GerarSenha
        }
        $configuracao | ConvertTo-Json | Set-Content -LiteralPath $arquivoConfiguracao -Encoding UTF8
    }
    $configuracao = Get-Content -LiteralPath $arquivoConfiguracao -Raw | ConvertFrom-Json
    $dados = Join-Path $local 'mysql'
    if (-not (Test-Path $dados)) {
        Write-Output 'Preparando diretorio MySQL isolado...'
        $servidor = Join-Path $configuracao.mysqlBin 'mysqld.exe'
        $base = Split-Path $configuracao.mysqlBin -Parent
        & $servidor --no-defaults --initialize-insecure "--basedir=$base" "--datadir=$dados" 2> (Join-Path $local 'mysql-inicializacao.log')
        if ($LASTEXITCODE -ne 0) { throw 'Falha ao inicializar MySQL; consulte .local/mysql-inicializacao.log. Nao apague dados automaticamente.' }
    }
    Write-Output 'Ambiente preparado. Credenciais somente em .local/ambiente.json (ignorado).'
}

if ($Acao -eq 'Preparar') { PrepararAmbiente; exit 0 }
$configuracao = $null
if (Test-Path $arquivoConfiguracao) {
    $configuracao = Get-Content -LiteralPath $arquivoConfiguracao -Raw | ConvertFrom-Json
    if (-not $env:JAVA_HOME) { $env:JAVA_HOME = $configuracao.javaHome }
}
if ($env:JAVA_HOME) { $env:PATH = (Join-Path $env:JAVA_HOME 'bin') + [IO.Path]::PathSeparator + $env:PATH }

# Execução principal: Spring carrega demo/.env; variáveis do processo/Azure têm prioridade.
# Não requer MySQL local ou arquivo .local/ambiente.json.
if ($Acao -eq 'Back' -or $Acao -eq 'Compilar') {
    $portaPrincipal = 8080
    if ($env:SERVER_PORT) { $portaPrincipal = [int]$env:SERVER_PORT }
    elseif ($env:PORT) { $portaPrincipal = [int]$env:PORT }
    if ($Acao -eq 'Back' -and (PortaAberta $portaPrincipal)) { throw 'Porta da API ocupada. Finalize a execução existente.' }
    Push-Location (Join-Path $raiz 'demo')
    try {
        if ($Acao -eq 'Compilar') { & .\mvnw.cmd -B -ntp -DskipTests package }
        else { & .\mvnw.cmd -B -ntp spring-boot:run }
        if ($LASTEXITCODE -ne 0) { throw 'Maven encerrou com erro. Consulte a saída da tarefa.' }
    } finally { Pop-Location }
    exit 0
}

if (-not $configuracao) { throw 'Prepare primeiro o MySQL local para esta tarefa.' }
$mysql = Join-Path $configuracao.mysqlBin 'mysql.exe'
$admin = Join-Path $configuracao.mysqlBin 'mysqladmin.exe'
$arquivoAdmin = Join-Path $local 'mysql-admin.cnf'

if ($Acao -eq 'MySQL') {
    if (PortaAberta 3308) { throw 'Porta 3308 ocupada. Nao sera utilizada uma instancia desconhecida.' }
    $dados = Join-Path $local 'mysql'
    if (-not (Test-Path $dados)) { throw 'Execute a tarefa de preparacao.' }
    $servidor = Join-Path $configuracao.mysqlBin 'mysqld.exe'
    $base = Split-Path $configuracao.mysqlBin -Parent
    # O MySQL no Windows pode interpretar caminhos com acento na página de código errada.
    if ($dados -match '[^\x00-\x7F]') {
        $arquivosWindows = New-Object -ComObject Scripting.FileSystemObject
        $dados = $arquivosWindows.GetFolder($dados).ShortPath
    }
    $argumentos = @('--no-defaults', "--basedir=`"$base`"", "--datadir=`"$dados`"", '--bind-address=127.0.0.1', '--port=3308', '--mysqlx=0', '--skip-log-bin', '--console')
    Write-Output 'Iniciando MySQL local...'
    $processo = Start-Process -FilePath $servidor -ArgumentList $argumentos -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $local 'mysql-saida.log') -RedirectStandardError (Join-Path $local 'mysql-erros.log')
    # Manter o handle aberto permite consultar ExitCode no Windows PowerShell.
    $handleProcesso = $processo.Handle
    try {
        EsperarPorta 3308 $processo
        if (-not (Test-Path (Join-Path $local 'mysql-configurado'))) {
            $senha = $configuracao.senha
            $senhaAdmin = $configuracao.senhaAdmin
            $sql = "CREATE DATABASE IF NOT EXISTS sender_integracao CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci; CREATE DATABASE IF NOT EXISTS sender_testes CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci; CREATE USER IF NOT EXISTS 'sender_local'@'127.0.0.1' IDENTIFIED BY '$senha'; GRANT ALL PRIVILEGES ON sender_integracao.* TO 'sender_local'@'127.0.0.1'; GRANT ALL PRIVILEGES ON sender_testes.* TO 'sender_local'@'127.0.0.1'; ALTER USER 'root'@'localhost' IDENTIFIED BY '$senhaAdmin';"
            $sql | & $mysql --no-defaults --host=127.0.0.1 --port=3308 --user=root --skip-password
            if ($LASTEXITCODE -ne 0) { throw 'Falha ao configurar as contas locais. Nao execute o back-end.' }
            "[client]`nuser=root`npassword=$senhaAdmin`nhost=127.0.0.1`nport=3308" | Set-Content -LiteralPath $arquivoAdmin -Encoding ASCII
            Set-Content -LiteralPath (Join-Path $local 'mysql-configurado') -Value 'local' -Encoding ASCII
            $sql = $null
        }
        Write-Output 'MySQL pronto em 127.0.0.1:3308'
        $processo.WaitForExit()
        if ($processo.ExitCode -ne 0) { throw 'MySQL foi encerrado com erro. Consulte .local.' }
    } finally {
        if (PortaAberta 3308) {
            if (Test-Path $arquivoAdmin) {
                $caminhoAdmin = $arquivoAdmin
                if ($caminhoAdmin -match '[^\x00-\x7F]') {
                    $caminhoAdmin = $arquivosWindows.GetFile($caminhoAdmin).ShortPath
                }
                & $admin "--defaults-file=$caminhoAdmin" shutdown 2>$null
            } else {
                & $admin --no-defaults --host=127.0.0.1 --port=3308 --user=root --skip-password shutdown 2>$null
            }
        }
        if (-not $processo.HasExited -and -not $processo.WaitForExit(10000)) { $processo.Kill() }
    }
    exit 0
}

if ($Acao -eq 'Mailpit') {
    $executavel = Join-Path $local 'ferramentas/mailpit.exe'
    if (-not (Test-Path $executavel)) { $executavel = (Get-Command mailpit.exe -ErrorAction Stop).Source }
    if ((PortaAberta 1025) -or (PortaAberta 8025)) { throw 'Porta do Mailpit ocupada. Finalize a tarefa existente.' }
    Write-Output 'Iniciando Mailpit local...'
    $processo = Start-Process -FilePath $executavel -ArgumentList @('--smtp', '127.0.0.1:1025', '--listen', '127.0.0.1:8025', '--database', "`"$(Join-Path $local 'mailpit.db')`"") -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $local 'mailpit-saida.log') -RedirectStandardError (Join-Path $local 'mailpit-erros.log')
    # Manter o handle aberto permite consultar ExitCode no Windows PowerShell.
    $handleProcesso = $processo.Handle
    try {
        EsperarPorta 8025 $processo
        EsperarPorta 1025 $processo
        Write-Output 'Mailpit pronto em http://127.0.0.1:8025'
        $processo.WaitForExit()
        if ($processo.ExitCode -ne 0) { throw 'Mailpit foi encerrado com erro.' }
    } finally { if (-not $processo.HasExited) { $processo.Kill() } }
    exit 0
}

# Integração local e testes nunca usam as credenciais do banco compartilhado.
if (-not (PortaAberta 3308)) { throw 'Inicie primeiro a tarefa MySQL local.' }
if ($Acao -eq 'BackLocal' -and (PortaAberta 8080)) { throw 'Porta 8080 ocupada. Finalize a API existente.' }
$bancoLocal = 'sender_integracao'
if ($Acao -eq 'Testes') { $bancoLocal = 'sender_testes' }
$nomesVariaveisLocais = @(
    'MYSQL_URL', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_TEST_USER', 'MYSQL_TEST_PASSWORD', 'MYSQL_SSL_MODE',
    'SPRING_APPLICATION_JSON', 'SPRING_CONFIG_ADDITIONAL_LOCATION', 'SPRING_CONFIG_LOCATION',
    'SERVER_ADDRESS', 'SERVER_PORT', 'SPRING_DATASOURCE_URL', 'SPRING_DATASOURCE_USERNAME', 'SPRING_DATASOURCE_PASSWORD', 'SPRING_JPA_HIBERNATE_DDL_AUTO',
    'SPRING_MAIL_HOST', 'SPRING_MAIL_PORT', 'SPRING_MAIL_USERNAME', 'SPRING_MAIL_PASSWORD',
    'SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH', 'SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE',
    'SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_REQUIRED', 'SPRING_MAIL_PROPERTIES_MAIL_SMTP_SSL_ENABLE',
    'SENDER_MAIL_FROM'
)
$valoresAnteriores = @{}
foreach ($nomeVariavel in $nomesVariaveisLocais) {
    $valoresAnteriores[$nomeVariavel] = [Environment]::GetEnvironmentVariable($nomeVariavel, 'Process')
}
Push-Location (Join-Path $raiz 'demo')
try {
    $env:MYSQL_URL = 'jdbc:mysql://127.0.0.1:3308/' + $bancoLocal + '?connectionTimeZone=UTC&serverRSAPublicKeyFile=../.local/mysql/public_key.pem'
    $env:MYSQL_USER = $configuracao.usuario
    $env:MYSQL_PASSWORD = $configuracao.senha
    $env:MYSQL_TEST_USER = $configuracao.usuario
    $env:MYSQL_TEST_PASSWORD = $configuracao.senha
    $env:MYSQL_SSL_MODE = 'DISABLED'
    # O desenvolvimento e os testes nunca enviam para Resend ou outro SMTP externo.
    $env:SPRING_MAIL_HOST = '127.0.0.1'
    $env:SPRING_MAIL_PORT = '1025'
    $env:SPRING_MAIL_USERNAME = ''
    $env:SPRING_MAIL_PASSWORD = 'local-sem-autenticacao'
    $env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH = 'false'
    $env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE = 'false'
    $env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_REQUIRED = 'false'
    $env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_SSL_ENABLE = 'false'
    $env:SENDER_MAIL_FROM = 'noreply@sender.local'
    $env:SPRING_JPA_HIBERNATE_DDL_AUTO = 'update'
    # Fixar também variáveis Spring diretas para impedir a herança de um banco remoto.
    Remove-Item Env:SPRING_APPLICATION_JSON, Env:SPRING_CONFIG_ADDITIONAL_LOCATION -ErrorAction SilentlyContinue
    $env:SPRING_CONFIG_LOCATION = 'classpath:/application.properties'
    $env:SERVER_ADDRESS = '127.0.0.1'
    $env:SERVER_PORT = '8080'
    $env:SPRING_DATASOURCE_URL = $env:MYSQL_URL
    $env:SPRING_DATASOURCE_USERNAME = $configuracao.usuario
    $env:SPRING_DATASOURCE_PASSWORD = $configuracao.senha
    if ($Acao -eq 'Testes') { & .\mvnw.cmd -B -ntp test }
    if ($Acao -eq 'BackLocal') { & .\mvnw.cmd -B -ntp '-Dspring-boot.run.arguments=--spring.config.import=' spring-boot:run }
    if ($LASTEXITCODE -ne 0) { throw 'Maven encerrou com erro. Consulte a saida da tarefa.' }
} finally {
    Pop-Location
    # Não deixar a configuração local sobrescrever um .env na próxima execução do terminal.
    foreach ($nomeVariavel in $nomesVariaveisLocais) {
        [Environment]::SetEnvironmentVariable($nomeVariavel, $valoresAnteriores[$nomeVariavel], 'Process')
    }
}
