import { renderToString } from "react-dom/server";
import {
  StaticRouterProvider,
  createStaticHandler,
  createStaticRouter,
} from "react-router-dom";
import { routes } from "./routes";
import { allPaths, metaFor, NOT_FOUND_META, SITE_URL } from "./data/seo";

export { allPaths, metaFor, NOT_FOUND_META, SITE_URL };

/**
 * Prerender girişi — build sırasında Node içinde koşar, tarayıcıda ASLA.
 *
 * Neden gerekli: site tamamen istemci tarafında render ediliyordu, yani JS
 * çalıştırmayan bir istemcinin gördüğü tek şey `<div id="root"></div>`
 * oluyordu. Google JS çalıştırır ama Bing ve sosyal medya kazıyıcılarının
 * çoğu çalıştırmaz — tanıtım sitesinin işi bulunmaksa bu kabul edilemez.
 *
 * Sıfır yeni bağımlılık: `createStaticHandler`/`StaticRouterProvider`
 * react-router 7'nin kendi API'si, `renderToString` de zaten kurulu olan
 * react-dom'un parçası.
 */
export async function render(url: string): Promise<string> {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(SITE_URL + url));

  // Rota tablosunda `redirect()` yok; bir Response dönerse tablo sessizce
  // değişmiş demektir ve build'i durdurmak doğrusu — yoksa o sayfa boş
  // yayına giderdi.
  if (context instanceof Response) {
    throw new Error(
      `prerender: ${url} bir Response döndürdü (${context.status}). ` +
        `Rota tablosuna yönlendirme mi eklendi?`,
    );
  }

  const router = createStaticRouter(routes, context);
  return renderToString(
    <StaticRouterProvider router={router} context={context} />,
  );
}
