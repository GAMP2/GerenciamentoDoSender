<div align="center">

  <p>
    <img src="https://img.shields.io/badge/SENAI-Projeto%202%C2%BA%20Semestre%202026-81001F?style=for-the-badge" alt="SENAI 2026" />
    <img src="https://img.shields.io/badge/Friendship-00BBB0-00BBB0?style=for-the-badge" alt="Friendship" />
    <img src="https://img.shields.io/badge/FindLove-E22271-E22271?style=for-the-badge" alt="FindLove" />
  </p>

  <h1>Sender</h1>
  <p><strong>Novas conexões começam aqui.</strong></p>
  <p>
    Aplicação web de relacionamento e integração estudantil desenvolvida para a comunidade do <strong>SENAI</strong>.<br />
    Conecta alunos da instituição por afinidade de interesses nos modos <strong>Amizade (Friendship)</strong> e <strong>Romance (FindLove)</strong>.
  </p>

</div>

<hr />

<h2>Sobre o Projeto</h2>

<p>
  O <strong>Sender</strong> é uma plataforma web criada na disciplina de <strong>Projetos do 2º Semestre de 2026</strong> no <strong>SENAI</strong> com o propósito de aproximar estudantes da instituição em um ambiente moderno, seguro e personalizável.
</p>
<p>
  O sistema adapta automaticamente toda a sua identidade cromática de acordo com o objetivo escolhido pelo usuário — alternando entre <strong>Friendship</strong> (tons frios de verde, ciano e roxo) e <strong>FindLove</strong> (tons quentes de vinho, magenta e laranja) — além de contar com suporte completo para <strong>Tema Claro</strong> e <strong>Tema Escuro</strong> em todas as telas.
</p>

<hr />

<h2>Design System: Cores e Tipografia</h2>

<h3>Tipografia</h3>

<table>
  <thead>
    <tr>
      <th>Elemento</th>
      <th>Fonte</th>
      <th>Pesos Utilizados</th>
      <th>Uso na Interface</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Logotipo</strong></td>
      <td><code>Lobster</code></td>
      <td>Regular (400)</td>
      <td>Assinatura visual da marca <em>Sender</em> nas telas de acesso e barra lateral</td>
    </tr>
    <tr>
      <td><strong>Títulos (H1 – H3)</strong></td>
      <td><code>Plus Jakarta Sans</code></td>
      <td>Bold (700) / SemiBold (600)</td>
      <td>Cabeçalhos de seção, nomes nos cards de descoberta e títulos de modais</td>
    </tr>
    <tr>
      <td><strong>Corpo e Botões</strong></td>
      <td><code>Plus Jakarta Sans</code></td>
      <td>Medium (500) / Regular (400)</td>
      <td>Formulários, biografias, tags de interesses, mensagens e navegação</td>
    </tr>
  </tbody>
</table>

<h3>Paleta de Cores</h3>

<table>
  <thead>
    <tr>
      <th>Modo / Categoria</th>
      <th>Amostra</th>
      <th>Token</th>
      <th>Hexadecimal</th>
      <th>RGB</th>
      <th>Aplicação</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td rowspan="3"><strong>Friendship (Amizade)</strong></td>
      <td><img src="https://placehold.co/24x24/90DD9A/90DD9A.png" alt="#90DD9A" /></td>
      <td><code>color-100</code></td>
      <td><code>#90DD9A</code></td>
      <td><code>rgb(144, 221, 154)</code></td>
      <td>Destaques suaves, tags e início do gradiente</td>
    </tr>
    <tr>
      <td><img src="https://placehold.co/24x24/00BBB0/00BBB0.png" alt="#00BBB0" /></td>
      <td><code>color-200</code></td>
      <td><code>#00BBB0</code></td>
      <td><code>rgb(0, 187, 176)</code></td>
      <td>Botões principais, ícones ativos e status online</td>
    </tr>
    <tr>
      <td><img src="https://placehold.co/24x24/9B73CF/9B73CF.png" alt="#9B73CF" /></td>
      <td><code>color-300</code></td>
      <td><code>#9B73CF</code></td>
      <td><code>rgb(155, 115, 207)</code></td>
      <td>Acentos secundários, bordas e fechamento do gradiente</td>
    </tr>
    <tr>
      <td rowspan="3"><strong>FindLove (Romance)</strong></td>
      <td><img src="https://placehold.co/24x24/81001F/81001F.png" alt="#81001F" /></td>
      <td><code>color-100</code></td>
      <td><code>#81001F</code></td>
      <td><code>rgb(129, 0, 31)</code></td>
      <td>Cabeçalhos profundos, botões de ação e início do gradiente</td>
    </tr>
    <tr>
      <td><img src="https://placehold.co/24x24/E22271/E22271.png" alt="#E22271" /></td>
      <td><code>color-200</code></td>
      <td><code>#E22271</code></td>
      <td><code>rgb(226, 34, 113)</code></td>
      <td>Ações de convite/match, badges e destaques interativos</td>
    </tr>
    <tr>
      <td><img src="https://placehold.co/24x24/FCA211/FCA211.png" alt="#FCA211" /></td>
      <td><code>color-300</code></td>
      <td><code>#FCA211</code></td>
      <td><code>rgb(252, 162, 17)</code></td>
      <td>Notificações, alertas e fechamento do gradiente</td>
    </tr>
    <tr>
      <td rowspan="2"><strong>Fundos (Temas)</strong></td>
      <td><img src="https://placehold.co/24x24/FFFFFF/FFFFFF.png" alt="#FFFFFF" /></td>
      <td><code>fundo-100</code></td>
      <td><code>#FFFFFF</code></td>
      <td><code>rgb(255, 255, 255)</code></td>
      <td>Superfície principal e cards no Modo Claro</td>
    </tr>
    <tr>
      <td><img src="https://placehold.co/24x24/0B0B0B/0B0B0B.png" alt="#0B0B0B" /></td>
      <td><code>fundo-200</code></td>
      <td><code>#0B0B0B</code></td>
      <td><code>rgb(11, 11, 11)</code></td>
      <td>Superfície principal e cards no Modo Escuro</td>
    </tr>
  </tbody>
</table>

<hr />

<h2>Como o Sistema Funciona</h2>

<ol>
  <li>
    <strong>Autenticação, Cadastro em Etapas e Recuperação de Conta</strong><br />
    O acesso inicia nas telas de <em>Login</em> e <em>Cadastro</em>, que guiam o estudante por etapas progressivas (dados de acesso, criação de <code>@username</code>, data de nascimento, faixa etária de preferência e seleção de até <strong>5 interesses</strong>). Caso esqueça a senha, o usuário conta com fluxo completo de recuperação com envio e validação de código de 6 dígitos por e-mail ou SMS.
  </li>
  <li>
    <strong>Descobrir (Feed de Recomendação)</strong><br />
    Na tela principal, os perfis são apresentados em cards interativos contendo foto, nome, idade, biografia e interesses. O sistema ordena as sugestões pela quantidade de interesses em comum com o usuário logado e exibe o status do convite diretamente no card (<em>Enviar convite</em>, <em>Convite enviado</em>, <em>Aguardando resposta</em> ou estado vazio quando não há novos perfis).
  </li>
  <li>
    <strong>Busca de Amigos e Gestão de Conexões</strong><br />
    Além da navegação pelo feed, o usuário pode pesquisar colegas diretamente pelo <code>@username</code>, visualizar perfis como visitante e gerenciar solicitações recebidas (aceitar, recusar ou desfazer amizade/match).
  </li>
  <li>
    <strong>Perfil Próprio e Personalização</strong><br />
    Na área de perfil, o estudante edita avatar, banner, biografia, música favorita (com capa e artista), interesses e alterna em tempo real entre os modos <strong>Friendship</strong> e <strong>FindLove</strong>, bem como entre os temas <strong>Claro</strong> e <strong>Escuro</strong>.
  </li>
  <li>
    <strong>Conversas e Privacidade</strong><br />
    Quando dois usuários se conectam, a aba de <em>Conversas</em> é habilitada com lista lateral de contatos, histórico de mensagens, indicador de status online/digitando, confirmação de leitura e opções de privacidade ou bloqueio de usuário.
  </li>
</ol>

<hr />

<h2>Tecnologias e Ferramentas Utilizadas</h2>

<table>
  <thead>
    <tr>
      <th>Área</th>
      <th>Tecnologias / Ferramentas</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Front-end</strong></td>
      <td>HTML5, CSS3 (variáveis dinâmicas para temas Claro/Escuro e modos Friendship/FindLove) e JavaScript</td>
    </tr>
    <tr>
      <td><strong>Back-end</strong></td>
      <td>Java 25, Spring Boot, Spring Web, Spring Data JPA e Bean Validation</td>
    </tr>
    <tr>
      <td><strong>Banco de Dados</strong></td>
      <td>MySQL</td>
    </tr>
    <tr>
      <td><strong>Design e Identidade Visual</strong></td>
      <td>Figma (prototipação e Design System) e Canva (Manual da Marca)</td>
    </tr>
  </tbody>
</table>

<hr />

<h2>Equipe de Desenvolvimento</h2>

<p>
  Projeto desenvolvido pelos alunos do <strong>2º Semestre</strong> na aula de <strong>Projetos</strong> do <strong>SENAI (2026)</strong>:
</p>

<table>
  <thead>
    <tr>
      <th>Integrante</th>
      <th>Instituição</th>
      <th>Contexto</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Maria Eduarda Miranda Torres</strong></td>
      <td>SENAI</td>
      <td>Aula de Projetos — 2º Semestre (2026)</td>
    </tr>
    <tr>
      <td><strong>Pedro Henrique Matos</strong></td>
      <td>SENAI</td>
      <td>Aula de Projetos — 2º Semestre (2026)</td>
    </tr>
    <tr>
      <td><strong>André de Oliveira</strong></td>
      <td>SENAI</td>
      <td>Aula de Projetos — 2º Semestre (2026)</td>
    </tr>
    <tr>
      <td><strong>Maria Gabriela Cruz</strong></td>
      <td>SENAI</td>
      <td>Aula de Projetos — 2º Semestre (2026)</td>
    </tr>
  </tbody>
</table>
