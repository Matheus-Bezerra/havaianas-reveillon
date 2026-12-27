# Havaianas Réveillon · experiência conceitual

Experiência conceitual independente (portfólio de Matheus Bezerra · @dev.matheusbezerra). Sem vínculo ou aprovação da Havaianas.
O aviso de conceito aparece só no rodapé. Projeto de vitrine para reels no Instagram: as animações
precisam ser impressionantes, suaves (60 fps), boas de gravar em tela e funcionar bem no celular.

## Trabalho por fatias (ênfase)
O projeto é feito em fatias (F0 a F8, em PROMPT-INICIAL.md). Uma fatia por vez, sem adiantar trabalho da próxima.
Ao fim de cada fatia: parar, mostrar o que mudou, propor o commit e esperar meu "ok". Não avançar sem ele.
O checkbox da fatia em PROMPT-INICIAL.md só é marcado ([x]) depois que eu aprovar e pedir o commit; o check entra
no mesmo commit. Fatia sem minha aprovação continua [ ], mesmo que o código esteja pronto e passando.

## Dúvidas e ideias
Não tenha medo de me perguntar. Na dúvida, ou para confirmar algo que mude o resultado, pergunte antes, já com uma recomendação.
O plano das fatias é ponto de partida: sugira ideias melhores quando tiver.

## Princípio do portfólio
Cada projeto apresenta uma INOVAÇÃO. Não repetir mecânicas dos projetos anteriores:
- Vero Latte: caixa que abre no scroll, padrão de picolés.
- Monster: clicar na lata, seletor de 4 latas, "Raio-X" de números, palavra gigante em contorno, catálogo em faixas.
- Bauducco: laço que se puxa, panettone que se parte, fita arrastável, scroll horizontal com a massa, mesa de produtos, cartão em PNG.
Aqui as mecânicas novas são: a chinelada que desvira o chinelo em 3D, chamar o par pela correnteza, pular 7 ondas que escrevem ANO NOVO,
tira que vira estilingue de fogos e pares fincados na areia.

## Decisões fixas
- Sem som nenhum, nem botão de som.
- Nada preso ao calendário: sem ano, data, relógio ou contagem regressiva. A meia-noite é só uma cena.
- A hero é uma animação automática: a cena se monta, o chinelo cai virado e a chinelada o desvira. Sem gesto e sem botão. A rolagem nunca dispara, completa nem trava nada dela.
- Textos da hero: "Chinelo virado, não!" e "Desvira que o ano vira".
- Não usar "pé direito" nem "pé esquerdo". Não copiar a arte em relevo da campanha oficial de Ano Novo.
- O chinelo da hero é o Top Max Comfort cinza com logo laranja de Matheus, limpo e em bom estado, igual ao real em modelo,
  cores, logo e desenho da sola. No reel, ele é jogado, cai virado e o site
  abre com ele na mesma posição.
- Significados: branco = paz, amarelo = dinheiro, vermelho = paixão, verde = esperança.
- A compra acontece só no site oficial. Sem preços aqui.

## Referência de estilo: ../bauducco-natal e ../monster_energy
Referência do MEU jeito de criar sites: pastas, src/data tipado, tema por seção, GSAP e scripts.
Reaproveite a organização e a qualidade, nunca as mecânicas visuais. Só leitura: não altere nada lá.

## Stack
Next.js (App Router) · React · TypeScript estrito · Tailwind v4 (@theme) · GSAP + ScrollTrigger (@gsap/react) · Lenis ·
Three.js (fixo em 0.182.0: da 0.183 em diante o React Three Fiber gera aviso no console) + React Three Fiber · sharp · pnpm. Outras libs só com motivo claro e depois de perguntar.

## Identidade visual
- Noite #07162B, mar #0D2A4A, areia #E9D3A8, espuma #F7F3E8, vermelho #D7001F (só logo e detalhes).
  Tons iniciais; cores dos pares a conferir nas fotos oficiais na F1.
- Títulos: Bagel Fat One. Texto: Manrope. Via next/font.
- Tom de voz: leve, brasileiro, bem-humorado. Português do Brasil.

## Regras de conteúdo
- Conteúdo em src/data/, tipado. Nada de texto, link ou número fixo em componente.
- Não inventar materiais, benefícios, preços ou história da marca. Texto de produto só do site oficial, com data de consulta.
- Pares conferidos em havaianas.com.br (26/12/2026), Chinelo Havaianas Top: Branco, Amarelo Pop, Vermelho Apache, Verde Pátria.

## Imagens
- Fotos do site oficial primeiro, baixadas por script, com origem em public/img/CREDITS.md.
- Imagens por IA (Codex) só entram com minha aprovação, registradas em CREDITS.md como "gerada por IA".
- Fotos do meu chinelo: não versionar os originais com mão, corpo ou casa ao fundo.
- Manter robots noindex e o aviso de conceito.

## Código
- Tema por seção via variáveis CSS (--bg, --bg2, --fg, --accent, --on).
- No DOM, animar só transform, opacity e clip-path. No 3D, uma cena e um canvas; pausar quando sair da tela.
- Respeitar prefers-reduced-motion. Sem WebGL, cenas paradas com todo o conteúdo.
- Server Components por padrão; "use client" só onde há interação, scroll, GSAP ou 3D.
- Lenis integrado ao ScrollTrigger (lenis.on("scroll", ScrollTrigger.update) + gsap.ticker).
- Sem comentários no código (TS, TSX, CSS, mjs). Nomes claros no lugar.
- Sem any. Sem warnings no console. Contraste AA. Interações acessíveis por teclado e toque.

## Comandos
pnpm dev · pnpm lint · pnpm tsc --noEmit · pnpm build
Para conferir uma mudança, basta `pnpm tsc --noEmit` e `pnpm lint` (com o dev rodando). `pnpm build` só quando eu pedir.

## Git
SÓ fazer commit com minha aprovação explícita no chat. Ao terminar uma mudança, mostrar o que mudou, propor a mensagem
de commit e esperar meu "ok". Conventional Commits em português (tipo(escopo): descrição no imperativo, minúsculas).
Branch própria, commits por fase. NUNCA git push, nem alterar remotes ou abrir PR. Sem --force nem reescrever histórico.
