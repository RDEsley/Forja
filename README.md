<div align="center">

<img src="icons/icon-192.png" width="96" alt="Brasa, o mascote da Forja">

# ðŸ”¥ Forja

**Treino, corrida, dieta e Ã¡gua num app sÃ³ â€” feito para o celular, funciona offline.**

[**â–¶ Abrir o app**](https://rdesley.github.io/Forja/) Â· [Como instalar](#-instalar-no-android) Â· [Backup na nuvem](#%EF%B8%8F-backup-na-nuvem-grÃ¡tis)

![PWA](https://img.shields.io/badge/PWA-offline-ff6b2c?style=flat-square) ![Vanilla JS](https://img.shields.io/badge/JS-sem%20frameworks-ffc83d?style=flat-square) ![Peso](https://img.shields.io/badge/peso-~150%20KB-2ee6a0?style=flat-square) ![Idioma](https://img.shields.io/badge/idioma-pt--BR-4cc2ff?style=flat-square)

<img src="docs/banner.png" alt="Telas do app: Hoje, treino com o mascote comemorando, modo academia, timer de intervalado, dieta e conquistas">

</div>

## O que tem

| | |
|---|---|
| ðŸ‹ï¸ **Treino A/B** | Alterna sozinho, puxa a carga da Ãºltima vez, sugere **â†‘ subir a carga**, timer de descanso com beep e vibraÃ§Ã£o, **modo academia** (tela acesa, letra grande) e calculadora de anilhas. |
| ðŸŽ¬ **Como fazer** | Cada exercÃ­cio tem uma animaÃ§Ã£o do movimento, o aparelho, os mÃºsculos trabalhados e um atalho para vÃ­deo. |
| ðŸ”¥ **Brasa, o mascote** | Reage a cada sÃ©rie marcada, comemora exercÃ­cio fechado e recorde pessoal, e muda de humor conforme o seu dia. |
| ðŸƒ **Corrida** | Plano de 12 semanas, **timer de intervalado** em tela cheia (forte/trote com cores e som), pace automÃ¡tico e alerta da regra dos 10%. |
| ðŸ½ï¸ **Dieta e Ã¡gua** | RefeiÃ§Ãµes do dia com check, receita do shake, refeiÃ§Ã£o livre, anel de Ã¡gua e lembretes. |
| ðŸ“ˆ **EvoluÃ§Ã£o** | Nota da semana, checklist automÃ¡tico, metas, fechamento semanal com imagem para compartilhar, grÃ¡ficos de peso, km e carga, calendÃ¡rio. |
| ðŸ… **Conquistas** | XP, 6 nÃ­veis (Recruta â†’ Lenda), 24 medalhas, recordes pessoais e desafio da semana. |

<details>
<summary><b>Mais telas</b></summary>
<br>
<p align="center">
<img src="docs/screens/treino.png" width="200"> <img src="docs/screens/modo-academia.png" width="200"> <img src="docs/screens/corrida.png" width="200"> <img src="docs/screens/semana.png" width="200"> <img src="docs/screens/progresso.png" width="200">
</p>
</details>

## ðŸ‘¤ Para qualquer pessoa usar
No primeiro acesso o app pergunta nome, sexo, idade, altura e peso e **calcula as metas** (calorias para ganho de massa, proteÃ­na 2 g/kg, Ã¡gua ~35 ml/kg). Tudo Ã© ajustÃ¡vel em ConfiguraÃ§Ãµes, inclusive *Recalcular metas* pelo peso atual. Os treinos A/B e o cardÃ¡pio vÃªm do plano padrÃ£o e podem ser editados no prÃ³prio app. Cada pessoa tem os prÃ³prios dados, salvos sÃ³ no aparelho dela (e no Gist dela, se ativar).

## ðŸ“± Instalar no Android
1. Abra **https://rdesley.github.io/Forja/** no Chrome.
2. Menu **â‹® â†’ Adicionar Ã  tela inicial** (ou *Instalar app*).
3. Pronto: abre como app e funciona sem internet.

## â˜ï¸ Backup na nuvem (grÃ¡tis)
Os dados ficam sempre no celular. Para ter cÃ³pia na nuvem, o app usa um **Gist privado do seu GitHub**:
1. Crie um token em [github.com/settings/tokens/new?scopes=gist](https://github.com/settings/tokens/new?scopes=gist&description=Forja) (sÃ³ a permissÃ£o **gist**, sem expiraÃ§Ã£o).
2. No app: **ConfiguraÃ§Ãµes â†’ Nuvem** â†’ cole o token â†’ **Conectar**.
3. Em outro aparelho, use o mesmo token para puxar os dados.

TambÃ©m dÃ¡ para exportar/importar um JSON em ConfiguraÃ§Ãµes.

## ðŸ› ï¸ Desenvolvimento
Sem build, sem dependÃªncias â€” Ã© sÃ³ HTML, CSS e JavaScript.
```bash
python -m http.server 8080   # abra http://localhost:8080
```
| Arquivo | Papel |
|---|---|
| `js/core.js` | utilidades, datas locais, dados do plano, `store` (localStorage) |
| `js/logic.js` | regras do plano, mÃ©tricas, XP, medalhas, recordes |
| `js/ui.js` | Ã­cones, mascote, toasts, timers, grÃ¡ficos SVG |
| `js/services.js` | lembretes e sincronizaÃ§Ã£o com o Gist |
| `js/views.js` | telas e aÃ§Ãµes |
| `sw.js` | cache offline â€” **aumente `CACHE_VERSION` a cada publicaÃ§Ã£o** |

LicenÃ§a [MIT](LICENSE). Fonte Fredoka sob SIL OFL 1.1.

> Guia geral de treino e alimentaÃ§Ã£o; nÃ£o substitui avaliaÃ§Ã£o mÃ©dica ou de nutricionista.
