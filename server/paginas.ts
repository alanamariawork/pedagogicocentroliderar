/**
 * Atendimento do Worker do sistema pedagógico (o ponto de entrada é server/worker.ts, que só pode
 * exportar handlers). Não tem endereço público (workers_dev e preview_urls desligados):
 * só recebe o que o Worker do backoffice repassa pelo service binding, no mesmo domínio.
 *
 *   /api/ped/*                    API (equipe e portal da aluna)
 *   /produtos, /produtos/*        área da equipe (Administração, Coordenação, Suporte; login do backoffice)
 *   /diamante/entrar              login de alunas e mentoras (página própria do Diamante Business)
 *   /diamante/mentora/            área da mentora (a mesma tela da equipe, limitada pelo perfil)
 *   /portal/diamante-business*    portal da aluna (a mesma tela, que abre no modo portal)
 *
 * As páginas são liberadas ou redirecionadas aqui, no servidor, pela sessão do backoffice. A API
 * repete todas as verificações em cada chamada; o redirecionamento é só conforto.
 */
import { bancoD1, type BD } from './bd'
import { COOKIE, lerSessao } from './auth'
import { PREFIXO_API, criarApi, type Api } from './app'
import { arquivosR2, type ContextoApp } from './contexto'
import { acessoPeloBackoffice, clientesPeloBackoffice, type BackofficePedagogico } from './integracao'
import { BASE_MENTORA, PAGINA_ENTRAR } from './rotas/entrar'
import { paginaEntrar } from './paginaEntrar'
import { configDoAmbiente } from './confirmacoes'

export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  ANEXOS: R2Bucket
  BACKOFFICE: BackofficePedagogico
  /** Segredos opcionais (wrangler secret put). Sem eles, a confirmação fica "não configurada". */
  WHATSAPP_TOKEN?: string
  WHATSAPP_PHONE_NUMBER_ID?: string
  WHATSAPP_MODELO_CONFIRMAR?: string
  WHATSAPP_MODELO_ATUALIZAR?: string
  WHATSAPP_MODELO_CANCELAR?: string
  WHATSAPP_IDIOMA?: string
  GOOGLE_CLIENT_EMAIL?: string
  GOOGLE_PRIVATE_KEY?: string
  GOOGLE_AGIR_COMO_MENTORA?: string
  WHATSAPP_MODELO_AVISO?: string
}

export const BASE_EQUIPE = '/produtos/'
export const BASE_PORTAL = '/portal/diamante-business/'
/** Páginas antigas da vitrine estática do backoffice. */
const PAGINAS_ANTIGAS = new Set(['/produtos/diamante-business', '/produtos/mqa-master', '/produtos/empresaria-que-vende'])

let cache: { d1: D1Database; db: BD; api: Api; ctx: ContextoApp } | null = null
export function montar(env: Env) {
  if (!cache || cache.d1 !== env.DB) {
    const db = bancoD1(env.DB)
    const ctx: ContextoApp = {
      clientes: clientesPeloBackoffice(env.BACKOFFICE),
      acesso: acessoPeloBackoffice(env.BACKOFFICE),
      arquivos: arquivosR2(env.ANEXOS),
      confirmacoes: { config: configDoAmbiente(env as unknown as Record<string, unknown>), fetch: (i, o) => fetch(i, o) },
    }
    cache = { d1: env.DB, db, api: criarApi(db, ctx), ctx }
  }
  return cache
}

export function lerCookie(request: Request, nome: string): string | undefined {
  for (const parte of (request.headers.get('Cookie') ?? '').split(';')) {
    const i = parte.indexOf('=')
    if (i > 0 && parte.slice(0, i).trim() === nome) return decodeURIComponent(parte.slice(i + 1).trim())
  }
  return undefined
}

function redirecionar(url: URL, destino: string) {
  return new Response(null, { status: 302, headers: { Location: new URL(destino, url).toString(), 'Cache-Control': 'no-store' } })
}

function semAcesso() {
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sem acesso · Diamante Business · Centro Liderar</title>
<meta name="theme-color" content="#ebe4da">
<style>body{margin:0;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#ebe4da;color:#2c2522;display:grid;place-items:center;min-height:100vh;padding:16px;-webkit-font-smoothing:antialiased}
main{max-width:420px;background:#fff;border:1px solid #e9e2da;border-radius:12px;padding:28px;text-align:center;box-shadow:0 1px 2px rgb(44 37 34/.05),0 8px 20px -14px rgb(44 37 34/.35)}
h1{font-family:'Playfair Display',Georgia,serif;font-size:1.4rem;font-weight:600;color:#2c2522;margin:0 0 8px;text-wrap:balance}p{color:#574d47}a{color:#66293a;font-weight:600}a:focus-visible{outline:2px solid #66293a;outline-offset:2px}</style></head>
<body><main><h1>Sem acesso ao sistema pedagógico</h1>
<p>Sua conta não tem um perfil pedagógico. Peça a uma administradora para liberar o acesso.</p>
<p><a href="/">Voltar ao backoffice</a></p></main></body></html>`
  return new Response(html, { status: 403, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
}

/** Entrega a tela (index.html do build), sem cache para não prender uma versão antiga. */
async function tela(env: Env, url: URL) {
  const r = await env.ASSETS.fetch(new Request(new URL(BASE_EQUIPE, url)))
  const res = new Response(r.body, r)
  res.headers.set('Cache-Control', 'no-store')
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('Referrer-Policy', 'same-origin')
  return res
}

export async function atender(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const caminho = url.pathname
  const { db, api } = montar(env)

  if (caminho === PREFIXO_API || caminho.startsWith(`${PREFIXO_API}/`)) return api(request)

  // Arquivos do build (JS, CSS, ícones): públicos, sem dado nenhum.
  if (caminho.startsWith(`${BASE_EQUIPE}assets/`)) return env.ASSETS.fetch(request)

  const ehEquipe = caminho === '/produtos' || caminho.startsWith('/produtos/')
  const ehPortal = caminho === '/portal/diamante-business' || caminho.startsWith('/portal/diamante-business/')
  const ehDiamante = caminho === '/diamante' || caminho.startsWith('/diamante/')
  if (!ehEquipe && !ehPortal && !ehDiamante) return new Response('Não encontrado.', { status: 404 })
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Método não permitido.', { status: 405 })

  const s = await lerSessao(db, lerCookie(request, COOKIE))
  const mentora = s.situacao === 'ok' && s.escopo === 'equipe' && s.usuario?.perfil === 'mentora'

  if (ehDiamante) {
    // Login de alunas e mentoras: quem já tem sessão vai direto para a sua área.
    if (caminho === PAGINA_ENTRAR || caminho === `${PAGINA_ENTRAR}/`) {
      if (s.situacao === 'ok') return redirecionar(url, s.escopo === 'portal' ? BASE_PORTAL : mentora ? BASE_MENTORA : BASE_EQUIPE)
      return paginaEntrar()
    }
    if (caminho === '/diamante/mentora' || caminho.startsWith('/diamante/mentora/')) {
      if (caminho !== BASE_MENTORA) return redirecionar(url, BASE_MENTORA)
      if (s.situacao === 'sem_sessao') return redirecionar(url, PAGINA_ENTRAR)
      if (s.escopo === 'portal') return redirecionar(url, s.situacao === 'ok' ? BASE_PORTAL : PAGINA_ENTRAR)
      if (s.situacao === 'senha_provisoria') return redirecionar(url, '/definir-senha')
      if (s.situacao !== 'ok') return semAcesso()
      // Administração, Coordenação e Suporte usam a área da equipe, pelo backoffice.
      if (!mentora) return redirecionar(url, BASE_EQUIPE)
      return tela(env, url)
    }
    return redirecionar(url, PAGINA_ENTRAR)
  }

  if (ehEquipe) {
    if (PAGINAS_ANTIGAS.has(caminho.replace(/\/$/, ''))) return redirecionar(url, BASE_EQUIPE)
    if (caminho !== BASE_EQUIPE) return redirecionar(url, BASE_EQUIPE)
    if (s.situacao === 'sem_sessao') return redirecionar(url, `/entrar?de=${encodeURIComponent(BASE_EQUIPE)}`)
    // Sessão de portal nunca vê a área da equipe, mesmo que a pessoa também seja da equipe.
    if (s.escopo === 'portal') return redirecionar(url, s.situacao === 'ok' ? BASE_PORTAL : '/portal')
    if (s.situacao === 'senha_provisoria') return redirecionar(url, '/entrar')
    if (s.situacao !== 'ok') return semAcesso()
    // A mentora tem a área própria, com o login do Diamante Business.
    if (mentora) return redirecionar(url, BASE_MENTORA)
    return tela(env, url)
  }

  // Portal da aluna.
  if (caminho !== BASE_PORTAL) return redirecionar(url, BASE_PORTAL)
  if (s.situacao === 'sem_sessao') return redirecionar(url, PAGINA_ENTRAR)
  if (s.escopo === 'equipe') return redirecionar(url, s.situacao === 'ok' ? (mentora ? BASE_MENTORA : BASE_EQUIPE) : '/')
  if (s.situacao !== 'ok') return redirecionar(url, '/portal') // cliente do backoffice que não é aluna do pedagógico
  return tela(env, url)
}
