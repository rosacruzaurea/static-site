# Site estático · revisão de 23/12/2026

Fonte visual e editorial: páginas públicas de https://rosacruzaurea.org.br/. O conteúdo é um recorte datado, não sincronizado automaticamente. 182 páginas e 25 encaminhamentos. Dois endereços fora do localizador foram retirados. Ver [inventário](routes.json). A publicação neste estágio é apenas para revisão.

## Fontes editáveis

- Em content/visual, pages.json registra rotas, nomes e equivalências. Fragmentos HTML estáticos saneados contêm o texto visível, cabeçalho e rodapé. Não colar HTML ou scripts de terceiros sem revisão. O arquivo de estilos de cada modelo está indicado em pages.json, relativo a site/assets. Ajustes comuns em visual.css. Na atualização de conteúdo, conferir também os campos estruturados em content/site.json e as relações em content/visual/catalog.json.
- tools/visual.mjs resolve rotas, arquivo por tema e diretório. tools/build.mjs conserva modelos auxiliares e a [biblioteca de serviços](BIBLIOTECA-SERVICOS.md), com 270 registros em 58 coleções, por link direto e sem link no menu. As duas rotas de artigos que mudaram mantêm cópias de compatibilidade com canonical atualizado. Outras três rotas antigas que levavam à home mantêm o mesmo destino de conteúdo. Isto não implementa HTTP 301.
- Malha de estados: [IBGE, API de Malhas v3](https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo+json&qualidade=minima&intrarregiao=UF). Geometria simplificada em Web Mercator. Usar as 24 unidades do localizador, não todas as URLs do sitemap de origem. Preservar Nova Luz em Fortaleza. O arquivo estadual sem fichas do Paraná aponta ao diretório, fora do sitemap.
- Fontes locais: Montserrat, Lato e Font Awesome Free, avisos em site/assets/LICENSE-*.txt. Conferir direitos editoriais antes de qualquer uso além deste projeto.

## Verificação e escopo

1. Gerar com node tools/build.mjs e executar node tools/check.mjs e node tools/check-seo.mjs. A prévia fica em site/ com noindex. O sitemap lista 53 destinos no domínio institucional para revisão, não deve ser submetido a buscadores nesta fase.
2. Testes de interação: tools/browser-check.mjs e tools/check-services-browser.mjs. Informar PLAYWRIGHT_MODULE e um CDP_URL autorizado ou BROWSER_EXECUTABLE com sandbox. Validação do site no Chrome, incluindo 1365, 390 e 320 px, navegação, filtros, mapa e acesso sem JS. Não comprova paridade pixel a pixel, navegadores físicos ou acessibilidade integral.
3. A opção --release do gerador grava em dist/ separado e vazio. Verificar com node tools/check-seo.mjs --release. Não publicar sem homologar os conteúdos e os URLs canônicos no destino, substituir links de inscrição pelo serviço correto, rever política, headers, redirects, CSP e robots. As imagens sociais apontam para o CDN da Escola. Não há garantia de indexação ou posicionamento.

## Diferenças deliberadas

Sem cadastro, analytics ou embeds automáticos. Vídeos e áudio por ação do visitante, inscrição no canal oficial; horários e contatos sujeitos a revisão. A política institucional aparece acompanhada de aviso da prévia. Filtros são locais e o carrossel é manual. As listagens por assunto e estado usam modelos comuns; não foram inspecionadas visualmente uma a uma. As páginas auxiliares exclusivas do projeto preservam a interface própria. As evidências iniciais de outubro são históricas.

## Revisão da agenda e das palestras

Os encontros de 8 e 15/12/2026 passaram a apontar para as gravações na home, em palestras-ao-vivo e na biblioteca. O acervo de 17 textos permanece separado; a busca local só filtra textos. A lista de gravações destaca o ciclo de dezembro, sem pretensão de catalogar todo o canal. Fonte: agenda da Escola e aba de transmissões do canal oficial. Ao atualizar o ciclo, conferir estado e gravações em content/site.json e as posições dos slides em content/visual/home.html. O modelo atual serve encontros realizados com vídeo verificado, não infere realização ou gravação a partir da data.

## Autoria institucional e links de seção

Lectorium Rosicrucianum é o autor institucional do site e dos artigos. Rosacruz Áurea é o nome pelo qual a Escola se apresenta. A mesma entidade é indicada em WebSite, WebPage, Article e como assunto principal de Sobre. Isso não altera a autoria de citações, obras referenciadas ou falas individuais.

Os IDs dos subtítulos ficam nas fontes HTML em content/visual e nas seções geradas de tools/visual.mjs. Conservar o ID mesmo ao ajustar a redação do título. Adicionar IDs únicos, legíveis e estáveis aos novos subtítulos editoriais sem link prévio. O gerador cria um link para o próprio subtítulo. Os fragmentos não são páginas adicionais nem novas entradas no sitemap.


## Localizador

Em content/site.json, `units` é a fonte única de endereços, contatos e pontos. Usar o diretório institucional de 2026 para endereço, CEP, telefone e destino do localizador, sem recuperar números ausentes de versões antigas. Um endereço com dois contatos mantém uma única ficha com `contacts`. Não criar pontos a partir de contatos sem endereço físico. A posição é a do destino, não o centro da câmera. `locations` mantém os horários, títulos, estados e caminhos anteriores. O teste cruza chaves, rotas, arquivos e sitemap. O JavaScript de Endereços é local; sem ele, as fichas e rotas continuam disponíveis.

Leaflet 1.9.4 (BSD-2-Clause em site/assets/leaflet/LICENSE.txt), pacote oficial npm leaflet@1.9.4, SHA-512 nxS1ynzJOmOlHp+iL3FyWqK89GtNL8U8rvlMOsQdTTssxZwCXh8N2NB3GDQOL+YR3XnWyZAxwQixURb+FA74PA==. CSS e licença com espaços finais e fins de linha normalizados. Em leaflet.js, apenas a URL do GIF transparente interno foi trocada por new URL("empty.gif",document.currentScript.src).href. Mesmos bytes, sem liberar data: na CSP. Ao atualizar, testar ativação e remoção da camada de ruas sem erros de console. Não há instalação nem dependência de CDN.

A localização só é solicitada com ação do visitante. As distâncias são calculadas no navegador, sem enviar a posição ao mapa, persistir ou registrar coordenadas do visitante. A camada de ruas recebe IP, origem e área exibida ao ser ativada; rotas externas levam apenas o destino. [Política de uso do mapa](https://operations.osmfoundation.org/policies/tiles/). Sem download em lote. Antes de migrar, validar privacidade, capacidade do provedor e cabeçalhos do host: o modelo conservador _headers não é aplicado pelo Pages; se adotado sem adaptação, bloqueará geolocalização e ruas. Limitar exceções à página de Endereços, localização na própria origem e imagens de tile.openstreetmap.org.

O diretório único é /enderecos/. Os cartões de listagens estaduais e por categoria usam content/visual/unit-cards.html. A rota antiga /localizador-enderecos/ só encaminha por HTML, sem JavaScript, fora do sitemap. Em hospedagem com controle HTTP, preferir 301 direto para /enderecos/.


### Endereços: migração e SEO
As 24 unidades estão no HTML de /enderecos/, com IDs permanentes em units e uma ItemList de Place. Os arquivos enderecos__*.html das fichas anteriores são históricos, não modelos ativos. Manter o ID mesmo se o título mudar. Os atalhos e as páginas de estado e categoria apontam para as seções, não para redirecionamentos. Horários só quando informados.

O [mapa de migração](redirects-addresses.json) é gerado para configurar HTTP 301 no host definitivo, não configura o servidor. Aplicar também à variante sem barra final e preservar o fragmento no cabeçalho Location, sem cadeia. No GitHub Pages há apenas meta refresh imediato, link de reserva e canônica sem fragmento. No sitemap, manter a página consolidada e não os caminhos antigos. Em produção conferir status, Location, conteúdo de destino, canônica escolhida e cobertura no Search Console. Não há garantia de preservar o tráfego ou a posição individual das URLs antigas.
