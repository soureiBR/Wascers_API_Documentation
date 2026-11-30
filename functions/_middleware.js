// A documentação mora em https://wascer.com/docs desde 30/11/2026. Quem chega
// pelo endereço antigo (docs.wascer.com) vai, num 301, para a mesma página lá.
// O wascer.com/docs lê este projeto pelo wascer-docs.pages.dev, que segue igual.
const HOST_ANTIGO = 'docs.wascer.com';
const DESTINO = 'https://wascer.com/docs';

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === HOST_ANTIGO) {
    const caminho = url.pathname === '/' ? '' : url.pathname;
    return Response.redirect(`${DESTINO}${caminho}${url.search}`, 301);
  }
  const resposta = await next();
  // O _headers não vale para resposta que passa por Function: repete o CORS dele.
  const comCors = new Response(resposta.body, resposta);
  comCors.headers.set('Access-Control-Allow-Origin', '*');
  return comCors;
}
