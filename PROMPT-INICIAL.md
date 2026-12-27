Leia o CLAUDE.md antes de tudo. Experiência conceitual "Havaianas Réveillon" para o meu portfólio, em fases (F0 a F8).
Ao fim de cada fase, pare, mostre o que mudou e proponha o commit. Não avance sem meu ok.

**História:** o chinelo cai virado sobre ANO VELHO → a chinelada desvira → 4 pares passam andando, um desejo por tela, com "Quero a minha" → 7 ondas escrevem
ANO NOVO → tira-estilingue e fogos → amanhecer → pares fincados na areia → rodapé.

## Andamento
Marcar [x] só quando eu aprovar a fatia e pedir o commit (o check entra no mesmo commit).
- [x] F0 · Setup
- [x] F1 · Imagens
- [x] F2 · Teste do chinelo 3D
- [x] F3 · Hero: desvirar o chinelo
- [x] F4 · Chinelos andando
- [ ] F5 · As 7 ondas
- [ ] F6 · Fogos e amanhecer
- [ ] F7 · Pares para a virada
- [ ] F8 · Rodapé e acabamento

## F0 · Setup
Next.js + TypeScript + Tailwind v4 + GSAP + Lenis + Three.js/React Three Fiber, com pnpm. Fontes, cores e dados tipados.

## F1 · Imagens
Fotos oficiais por script, recortes e CREDITS.md. A hero usa o Brasil Logo Branco: a vista de cima vem da
foto oficial e a sola é desenhada por script.

## F2 · Teste do chinelo 3D
Só o chinelo girando na tela, para avaliar realismo e fluidez no celular. Se não convencer ou travar, passa a ser foto em
camadas com giro em perspectiva. A história não muda.

## F3 · Hero (a peça principal do reel)
Animação automática, sem gesto e sem depender da rolagem.
1. Num fundo vermelho Havaianas, a logo assenta inteira e logo em seguida ANO VELHO sobe e os chinelos coloridos
   chovem. O chinelo branco cai já virado e a tela treme.
   Quem cai é uma imagem do próprio 3D, que balança até o modelo carregar e dar lugar a ele.
2. "Chinelo virado, não!" Um chinelo amarelo voa e acerta a ponta do virado.
3. Ele sobe girando quase até o alto da tela. Lá em cima o vermelho explode em amarelo, ANO VELHO vira ANO NOVO e os
   chinelos coloridos voam. Depois ele desce e pousa desvirado. Logo, chinelo e palavras ficam empilhados, sem se cobrir.
4. "Desvira que o ano vira." Sem botão; recarregar a página repete.
A versão na areia ficou guardada no git stash, como referência para a F5. A F5 precisa de outra palavra: ANO NOVO já aparece aqui.

## F4 · Chinelos andando
Um desejo por tela: PAZ, DINHEIRO, PAIXÃO e ESPERANÇA, cada um com fundo na sua cor, palavra gigante, o par, o modelo e
"Quero a minha", que abre a página oficial daquele par em outra aba. Conforme a rolagem, o par sai andando, um pé depois
do outro, e o próximo chega andando: para o lado no desktop, de baixo para cima no celular. A seção entra por cima da hero
com a borda ondulada. Também dá para arrastar para o lado. Sem bolinhas nem miniaturas. Branco, amarelo e verde são o Brasil Logo, com a bandeirinha; o vermelho é o Top.
A água em shader ficou em src/components/sea para a F5; a primeira versão está em assets/referencia/f4-mar-original.tar.gz.

## F5 · As 7 ondas
Segurar agacha, soltar pula. Cada onda deixa uma letra de A-N-O-N-O-V-O na areia. Errar só molha; ninguém perde.
Ideia a decidir: trocar ANO NOVO (que já aparece na hero) por ALEGRIA, também com 7 letras, uma por onda. Visual chapado,
com letras gigantes.

## F6 · Fogos e amanhecer
A tira vira estilingue: puxar e soltar lança os fogos, refletidos na areia molhada. Depois amanhece. O "Quero a minha" já aparece na F4 e não se repete aqui.
Ideia a decidir: como na F4 não se escolhe um par, soltar os fogos nas quatro cores dos desejos.
Ideia a decidir: manter o estilingue e fazer os fogos com a mesma explosão recortada da hero, nas cores dos desejos.

## F7 · Pares para a virada
Praia de dia, com chinelos fincados em pé na areia. Tocar em um solta, gira e mostra nome, cor e link oficial. As 4 cores da
Top e alguns modelos da página oficial de Ano Novo. Sem preços. Primeira a ser simplificada se o prazo apertar.
Ideia a decidir: manter os pares fincados, mais simples, com fundo chapado e sombra longa.

Ideia para o conjunto: as cores contam o caminho da página: vermelho, amarelo, as cores dos desejos, areia, noite e amanhecer.

## F8 · Rodapé e acabamento
Aviso de conceito, link oficial e crédito. Celular, acessibilidade, desempenho, imagem de compartilhamento e roteiro do reel.
