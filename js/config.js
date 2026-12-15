// Configuração opcional da nuvem (Supabase).
// Preencha para que todo aparelho já venha com o servidor configurado.
// A chave "anon/publishable" é pública por design: a segurança vem do RLS
// (cada usuário só lê/escreve a própria linha). Veja supabase/schema.sql.
// Deixe vazio para configurar pelo app em Configurações → Nuvem.
window.FORJA_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
};
