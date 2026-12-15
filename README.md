# 🔥 Forja

App pessoal (PWA) de **treino, corrida, dieta e água** — mobile-first, visual cartoon escuro, funciona **offline** e faz **backup na nuvem** quando há internet.

## Funcionalidades
- **Hoje**: treino/corrida do dia, água (anel), dieta, creatina, próxima refeição, streak, nível/XP, frase do dia.
- **Treino A/B** alternado por sessão, cargas pré-preenchidas da última vez, sugestão "↑ Suba a carga", timer de descanso com beep/vibração, **modo academia** (tela acesa, fonte grande), histórico com busca, editor de treinos, calculadora de anilhas.
- **Corrida**: plano de 12 semanas, **timer de intervalado** em tela cheia, registro com pace, RPE, sensação e dor, alerta da regra dos 10%.
- **Dieta**: refeições com check, refeição livre, receita do shake, lembretes.
- **Evolução**: nota da semana, checklist automático, metas, desafio semanal, fechamento com reflexão e imagem para compartilhar; peso com linha de meta, km/semana, carga por exercício, medidas, reavaliação mensal, calendário; XP, níveis, 24 medalhas e recordes.

## Rodar localmente
```bash
python -m http.server 8080   # abra http://localhost:8080
```
(Abrir o `index.html` direto também funciona, mas sem modo offline/instalação.)

## Publicar no GitHub Pages
1. Envie os arquivos para o repositório (branch `main`).
2. GitHub → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)`.
3. Aguarde e abra `https://<usuario>.github.io/<repo>/`.
4. No Android (Chrome): menu ⋮ → **Adicionar à tela inicial / Instalar app**.
5. Atualizou o código? Aumente `CACHE_VERSION` em `sw.js` — o app mostra "Nova versão disponível".

## Backup na nuvem (Supabase, grátis)
1. Crie um projeto em supabase.com.
2. SQL Editor → rode `supabase/schema.sql`.
3. Authentication → URL Configuration → **Site URL** = URL do GitHub Pages (e adicione-a em *Redirect URLs*).
4. Copie *Project URL* e a chave **anon/publishable** para `js/config.js` (ou cole no app em Configurações → Nuvem).
5. No app: Configurações → Nuvem → seu e-mail → toque no link recebido.

Os dados ficam sempre no aparelho (localStorage); com login, cada alteração é enviada à nuvem e outro aparelho baixa tudo ao entrar. Há também exportar/importar JSON.

> Guia geral, não substitui avaliação médica ou de nutricionista.
