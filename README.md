<div align="center">

<img src="icons/icon-192.png" width="96" alt="Brasa, o mascote da Forja">

# 🔥 Forja

**Treino, corrida, dieta e água num app só — feito para o celular, funciona offline.**

[**▶ Abrir o app**](https://rdesley.github.io/ProjetoDemonHunter/) · [Como instalar](#-instalar-no-android) · [Backup na nuvem](#%EF%B8%8F-backup-na-nuvem-grátis)

![PWA](https://img.shields.io/badge/PWA-offline-ff6b2c?style=flat-square) ![Vanilla JS](https://img.shields.io/badge/JS-sem%20frameworks-ffc83d?style=flat-square) ![Peso](https://img.shields.io/badge/peso-~150%20KB-2ee6a0?style=flat-square) ![Idioma](https://img.shields.io/badge/idioma-pt--BR-4cc2ff?style=flat-square)

<img src="docs/banner.png" alt="Telas do app: Hoje, treino com o mascote comemorando, modo academia, timer de intervalado, dieta e conquistas">

</div>

## O que tem

| | |
|---|---|
| 🏋️ **Treino A/B** | Alterna sozinho, puxa a carga da última vez, sugere **↑ subir a carga**, timer de descanso com beep e vibração, **modo academia** (tela acesa, letra grande) e calculadora de anilhas. |
| 🔥 **Brasa, o mascote** | Reage a cada série marcada, comemora exercício fechado e recorde pessoal, e muda de humor conforme o seu dia. |
| 🏃 **Corrida** | Plano de 12 semanas, **timer de intervalado** em tela cheia (forte/trote com cores e som), pace automático e alerta da regra dos 10%. |
| 🍽️ **Dieta e água** | Refeições do dia com check, receita do shake, refeição livre, anel de água e lembretes. |
| 📈 **Evolução** | Nota da semana, checklist automático, metas, fechamento semanal com imagem para compartilhar, gráficos de peso, km e carga, calendário. |
| 🏅 **Conquistas** | XP, 6 níveis (Recruta → Lenda), 24 medalhas, recordes pessoais e desafio da semana. |

<details>
<summary><b>Mais telas</b></summary>
<br>
<p align="center">
<img src="docs/screens/treino.png" width="200"> <img src="docs/screens/corrida.png" width="200"> <img src="docs/screens/semana.png" width="200"> <img src="docs/screens/progresso.png" width="200">
</p>
</details>

## 👤 Para qualquer pessoa usar
No primeiro acesso o app pergunta nome, sexo, idade, altura e peso e **calcula as metas** (calorias para ganho de massa, proteína 2 g/kg, água ~35 ml/kg). Tudo é ajustável em Configurações, inclusive *Recalcular metas* pelo peso atual. Os treinos A/B e o cardápio vêm do plano padrão e podem ser editados no próprio app. Cada pessoa tem os próprios dados, salvos só no aparelho dela (e no Gist dela, se ativar).

## 📱 Instalar no Android
1. Abra **https://rdesley.github.io/ProjetoDemonHunter/** no Chrome.
2. Menu **⋮ → Adicionar à tela inicial** (ou *Instalar app*).
3. Pronto: abre como app e funciona sem internet.

## ☁️ Backup na nuvem (grátis)
Os dados ficam sempre no celular. Para ter cópia na nuvem, o app usa um **Gist privado do seu GitHub**:
1. Crie um token em [github.com/settings/tokens/new?scopes=gist](https://github.com/settings/tokens/new?scopes=gist&description=Forja) (só a permissão **gist**, sem expiração).
2. No app: **Configurações → Nuvem** → cole o token → **Conectar**.
3. Em outro aparelho, use o mesmo token para puxar os dados.

Também dá para exportar/importar um JSON em Configurações.

## 🛠️ Desenvolvimento
Sem build, sem dependências — é só HTML, CSS e JavaScript.
```bash
python -m http.server 8080   # abra http://localhost:8080
```
| Arquivo | Papel |
|---|---|
| `js/core.js` | utilidades, datas locais, dados do plano, `store` (localStorage) |
| `js/logic.js` | regras do plano, métricas, XP, medalhas, recordes |
| `js/ui.js` | ícones, mascote, toasts, timers, gráficos SVG |
| `js/services.js` | lembretes e sincronização com o Gist |
| `js/views.js` | telas e ações |
| `sw.js` | cache offline — **aumente `CACHE_VERSION` a cada publicação** |

Licença [MIT](LICENSE). Fonte Fredoka sob SIL OFL 1.1.

> Guia geral de treino e alimentação; não substitui avaliação médica ou de nutricionista.
