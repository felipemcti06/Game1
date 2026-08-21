# As Pequenas Exploradoras

Jogo 2D infantil feito com **React**, **Vite** e **Tailwind CSS**. A exploradora (👧) corre na grama pegando tesouros (🌟 💎) e desviando das aranhas (🕷️).

Feito para ser jogado **na horizontal** em um tablet (Samsung Galaxy Tab S10 FE), com botões grandes para os polegares.

## Como jogar

- Mova a personagem com os **botões laterais** (toque) ou com as **setas do teclado** (← →, A/D).
- Pegar um tesouro vale **10 pontos**.
- Uma aranha tira **1 vida**. Há 3 vidas (❤️❤️❤️).
- Quando as vidas acabam, aparece o modal **Fim de Jogo** com a pontuação e um botão grande para recomeçar.

## Desenvolvimento

```bash
npm install
npm run dev
```

Scripts padrão do Vite:

| Script | Comando |
| --- | --- |
| `dev` | servidor de desenvolvimento |
| `build` | gera os arquivos estáticos em `dist/` |
| `preview` | serve o `dist` (usa `PORT` se existir, senão `4173`) |
| `start` | servidor leve (`serve`) da pasta `dist`, para o Railway |

## Deploy no Railway

O repositório já inclui `railway.toml` e `nixpacks.toml`:

1. Railway usa o builder **Nixpacks**.
2. O build executa `npm run build`.
3. O start serve a pasta `dist` com `serve`, escutando em `0.0.0.0:$PORT`.

Conecte o repositório GitHub ao Railway; o deploy sobe sozinho a cada push.
