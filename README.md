<div align="center">

<img src="icons/icon-192.png" width="96" alt="Brasa, o mascote da Forja">

# 🔥 Forja

**Treino, corrida, dieta e água num app só. Feito para o celular, funciona offline.**

[**▶ Abrir o app**](https://rdesley.github.io/Forja/) · [Instalar](#-instalar-no-android) · [Backup na nuvem](#-backup-na-nuvem-grátis) · [Documentação](#-documentação)

![PWA](https://img.shields.io/badge/PWA-offline-ff6b2c?style=flat-square) ![JS puro](https://img.shields.io/badge/JavaScript-sem%20frameworks-ffc83d?style=flat-square) ![Peso](https://img.shields.io/badge/peso-~170%20KB-2ee6a0?style=flat-square) ![Idioma](https://img.shields.io/badge/idioma-pt--BR-4cc2ff?style=flat-square) ![Licença](https://img.shields.io/badge/licença-MIT-b18cff?style=flat-square)

<img src="docs/banner.png" alt="Telas do app: Hoje, treino com o mascote comemorando, como fazer o exercício, timer de intervalado, dieta e conquistas">

</div>

## O que tem

| | |
|---|---|
| 🏋️ **Treino A/B** | Alterna sozinho, puxa a carga da última vez, sugere **↑ subir a carga**, timer de descanso com beep e vibração, **modo academia** (tela acesa, letra grande) e calculadora de anilhas. |
| 🎬 **Como fazer** | Animação do movimento de cada exercício, o aparelho, os músculos trabalhados e um atalho para vídeo. |
| 🔥 **Brasa, o mascote** | Reage a cada série marcada, comemora exercício fechado e recorde, e muda de humor conforme o seu dia. |
| 🏃 **Corrida** | Plano de 12 semanas, **timer de intervalado** em tela cheia (forte/trote com cores e som), pace automático e alerta da regra dos 10%. |
| 🍽️ **Dieta e água** | Refeições do dia com check, receita do shake, refeição livre, anel de água e lembretes. |
| 📈 **Evolução** | Nota da semana, checklist automático, metas, fechamento semanal com imagem para compartilhar, gráficos de peso, km e carga, calendário. |
| 🏅 **Conquistas** | XP, 6 níveis (Recruta → Lenda), 24 medalhas, recordes pessoais e desafio da semana. |

<details>
<summary><b>Mais telas</b></summary>
<br>
<p align="center">
<img src="docs/screens/treino.png" width="200"> <img src="docs/screens/modo-academia.png" width="200"> <img src="docs/screens/corrida.png" width="200"> <img src="docs/screens/semana.png" width="200"> <img src="docs/screens/progresso.png" width="200">
</p>
</details>

## 👤 Para qualquer pessoa usar

No primeiro acesso o app pergunta nome, sexo, idade, altura e peso e **calcula as metas**: calorias para ganho de massa, proteína de 2 g/kg e água de ~35 ml/kg. Tudo é ajustável em Configurações, inclusive *Recalcular metas* pelo peso atual.

Os treinos A/B, a semana-tipo, o plano de corrida e o cardápio vêm de um plano padrão e **podem ser editados no próprio app**. Cada pessoa tem os próprios dados, guardados só no aparelho dela (e no Gist dela, se ativar a nuvem). Não existe servidor nem conta no app.

## 📱 Instalar no Android

1. Abra **https://rdesley.github.io/Forja/** no Chrome.
2. Menu **⋮ → Adicionar à tela inicial** (ou *Instalar app*).
3. Pronto: abre como app e funciona sem internet.

No iPhone: Safari → Compartilhar → *Adicionar à Tela de Início*. Lembretes por notificação são limitados no iOS.

## ☁️ Backup na nuvem (grátis)

Os dados ficam sempre no celular. Para ter uma cópia na nuvem, o app usa um **Gist privado do seu GitHub**:

1. Crie um token em [github.com/settings/tokens/new?scopes=gist](https://github.com/settings/tokens/new?scopes=gist&description=Forja) (só a permissão **gist**, sem expiração).
2. No app: **Configurações → Nuvem** → cole o token → **Conectar**.
3. Em outro aparelho, use o mesmo token para puxar os dados.

Também dá para exportar e importar um arquivo JSON em Configurações. Detalhes em [docs/NUVEM.md](docs/NUVEM.md).

## 🛠️ Rodar e desenvolver

Sem build e sem dependências: é só HTML, CSS e JavaScript.

```bash
python -m http.server 8080   # abra http://localhost:8080
```

(Abrir o `index.html` direto também funciona, mas sem modo offline e sem instalação.)

Para publicar sua própria cópia: faça um fork, ative o **GitHub Pages** (Settings → Pages → *Deploy from a branch* → `main` / raiz) e abra `https://<seu-usuario>.github.io/<repo>/`.

> Ao mudar qualquer arquivo do app, **aumente `CACHE_VERSION` em `sw.js`**. Sem isso, quem já instalou continua vendo a versão antiga.

## 📚 Documentação

| Documento | Conteúdo |
|---|---|
| [Guia de uso](docs/GUIA.md) | Como usar cada tela, passo a passo |
| [Personalizar](docs/PERSONALIZAR.md) | Editar treinos, refeições, metas e o plano de corrida |
| [Regras do plano](docs/REGRAS.md) | Como o app calcula nota, streak, XP e progressão de carga |
| [Backup e nuvem](docs/NUVEM.md) | Gist, conflitos entre aparelhos, exportar e importar |
| [Arquitetura](docs/ARQUITETURA.md) | Estrutura do código, módulos e fluxo de dados |
| [Formato dos dados](docs/DADOS.md) | Esquema do `localStorage` e migrações |
| [Contribuir](CONTRIBUTING.md) | Como rodar, testar e enviar mudanças |
| [Privacidade](PRIVACIDADE.md) | O que é guardado e onde |
| [Histórico de versões](CHANGELOG.md) | O que mudou em cada versão |

## Aviso

Guia geral de treino e alimentação. **Não substitui avaliação médica nem de nutricionista.** Com IMC abaixo de 18,5, pouco apetite crônico ou dor persistente, procure um profissional.

Licença [MIT](LICENSE). Fonte Fredoka sob SIL OFL 1.1.

---

<div align="center">

<a href="https://github.com/RDEsley"><img src="https://github.com/RDEsley.png?size=200" width="100" alt="Richard Oliveira"></a>

**Richard Oliveira**<br>
Full Stack Developer · Fundador da [Fate Eight Tech](https://fateeight.com.br)

[GitHub](https://github.com/RDEsley) · [LinkedIn](https://linkedin.com/in/richardesley) · [Portfólio](https://richardesley.dev)

<sub>Feito com 🔥 em Brasília, DF</sub>

</div>
