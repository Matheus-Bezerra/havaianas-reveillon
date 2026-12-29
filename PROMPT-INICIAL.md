Leia o CLAUDE.md antes de tudo. Experiência conceitual "Havaianas Réveillon" para o meu portfólio, em fases (F0 a F8).
Ao fim de cada fase, pare, mostre o que mudou e proponha o commit. Não avance sem meu ok.

**História:** o chinelo cai virado sobre ANO VELHO → a chinelada desvira → 4 pares passam andando, um desejo por tela, com "Quero a minha" → pares
fincados na areia → pegadas que levam ao par de cada público, com o entardecer → estilingue de chinelo e fogos, com o encerramento à noite → rodapé.

## Andamento
A numeração é a ordem de construção. Na página, a ordem é a da história: os pares e, por último, os fogos.
As pegadas (F7) ficam entre o golzinho (F5) e o estilingue (F6). Elas entraram no lugar das 7 ondas.
Marcar [x] só quando eu aprovar a fatia e pedir o commit (o check entra no mesmo commit).
- [x] F0 · Setup
- [x] F1 · Imagens
- [x] F2 · Teste do chinelo 3D
- [x] F3 · Hero: desvirar o chinelo
- [x] F4 · Chinelos andando
- [x] F5 · Pares para a virada
- [x] F6 · Fogos
- [x] F7 · Pegadas na areia
- [x] F8 · Rodapé e acabamento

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
Uma primeira versão, na areia, ficou guardada no git stash.

## F4 · Chinelos andando
Um desejo por tela: PAZ, DINHEIRO, PAIXÃO e ESPERANÇA, cada um com fundo na sua cor, palavra gigante, o par, o modelo e
"Quero a minha", que abre a página oficial daquele par em outra aba. Conforme a rolagem, o par sai andando, um pé depois
do outro, e o próximo chega andando: para o lado no desktop, de baixo para cima no celular. A seção entra por cima da hero
com a borda ondulada. Também dá para arrastar para o lado. Sem bolinhas nem miniaturas. Branco, amarelo e verde são o Brasil Logo, com a bandeirinha; o vermelho é o Top.
A água em shader (src/components/sea/Water.tsx) era para as 7 ondas e hoje não é usada; a primeira versão está em
assets/referencia/f4-mar-original.tar.gz.

## F5 · Pares para a virada
Golzinho de chinelo: praia de dia, com 6 pares fincados em pé na areia, fundo chapado e sombra longa. Cada par é uma trave.
Tocar em um par faz a bola rolar e passar no meio; o par salta da areia, gira e pousa numa canga nas cores dele, com nome, cor
e "Quero a minha", que abre a página oficial. Tocar na areia ou em "Voltar pra areia" finca o par de volta. Todos os pares visíveis de uma vez. Sem preços.
"Ver mais no site oficial" leva à página das originais.
Um único botão pequeno no canto, com um chinelinho e "Todos os pares", aparece só depois da hero e leva até esta seção.
Sem bolinhas nem miniaturas.

## F6 · Fogos
Estilingue de chinelo: a mesma praia do golzinho, de noite, logo depois dele. O Brasil Logo Branco fica fincado de ponta-cabeça
e a tira real, esticada, vira o estilingue. Quatro tiros, um por desejo (PAZ, DINHEIRO, PAIXÃO e ESPERANÇA): o chinelinho sobe,
explode em chinelinhos na cor do desejo e a palavra fica no céu, com reflexo no mar. Também funciona com um toque ou pelo teclado.
Depois do quarto, o show final vem sozinho e continua noite: os quatro desejos brilham no céu, com "Virou!" e "Lançar de novo".
A rolagem nunca trava. O "Quero a minha" já aparece na F4 e não se repete aqui.

## F7 · Pegadas na areia
"Tem pra todo pé": Mulher, Homem, Infantil e Kits. A tela fica parada, com a areia do golzinho vista de cima. Conforme a rolagem,
pegadas descalças se carimbam na areia, cada trilha com seu tamanho e jeito (a infantil é pequena e ziguezagueia, a dos kits são duas
pessoas lado a lado), e no fim de cada uma surge um par oficial. Uma onda apaga as pegadas e ficam os quatro, com "Ver coleção", que abre
a coleção oficial em outra aba. A areia entardece com a rolagem e liga o dia do golzinho à noite do estilingue. Sem preços.

Ideia para o conjunto: as cores contam o caminho da página: vermelho, amarelo, as cores dos desejos, areia e noite.

## F8 · Rodapé e acabamento
A mesma areia do estilingue, com uma fileira de chinelos. O branco começa virado, com "Ops, ficou um virado!"; ele se desvira
sozinho, vem "Agora sim. Boa sorte!" e o revezamento não para: os vizinhos pulam em onda e o próximo cai virado. Embaixo, logo,
aviso de conceito, link oficial e crédito. No celular em pé são duas fileiras, para os 7 aparecerem. Movimento reduzido: fileira parada.

Acabamento: celular em pé e deitado, texturas 3D menores em telas com menos de 900 px, teclado nos desejos e imagem de
compartilhamento (`pnpm images:share`).

O roteiro do reel fica para depois do site pronto, fora das fases.
