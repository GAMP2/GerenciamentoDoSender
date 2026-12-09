# Design system

O Figma desktop é a fonte visual definitiva. Valores abaixo são referências de trabalho, não substituem inspeção de propriedades do frame. `global.css` já contém tokens de paleta; preserve os úteis e adapte nomes existentes sem criar duplicação.

| Token | Referência |
|---|---|
| Desktop base | 1440×900 |
| Sidebar | 220px |
| Marca | Damion Regular, 40px na sidebar |
| Títulos | Sora (ver peso por frame) |
| Corpo | Inter (ver peso por frame) |
| Friendship | #9B72CF, #08BDBD, #90E39A |
| FindLove (visual) | #81001F, #E32E73, #FCA311 |
| Chat Friendship claro, recebido/enviado | #E1D3F1 / #D3F1D8 |
| Chat Friendship escuro, recebido/enviado | #3D3054 / #254B3C |
| Chat FindLove claro, recebido/enviado | #F5D0DF / #FCE1B5 |
| Chat FindLove escuro, recebido/enviado | #542238 / #603D21 |
| Status lido claro/escuro | #145A94 / #8FD8FF |
| Status neutro claro/escuro | #515151 / #D2D2D2 |

Consulte gradientes, orientação, fundos, bordas, radii, sombras, pesos e medidas diretamente no Figma. O CSS antigo define Roboto Mono para botões; não assuma que permanece válido. Reutilize tokens CSS e `data-tema`; tema inicial pela preferência existente ou sistema. Use fontes disponíveis/licenciadas; não invente arquivos de fontes. Layout flex/grid, áreas roláveis sem cortar ícones, textos, fotos ou modais. Contraste e foco visível, labels e botões semânticos, navegação por teclado, `aria-expanded`, `aria-pressed` quando apropriado. Modais: foco inicial, Escape quando adequado, retorno de foco e bloqueio de interação com fundo; confirmar ações destrutivas. Testar textos longos, imagens ausentes e janelas menores. Estados não devem depender só de cor (rótulo acessível para ícones).
