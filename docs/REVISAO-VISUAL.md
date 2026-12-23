# Site estático · revisão de 23/12/2026

Fonte visual e editorial: páginas públicas de https://rosacruzaurea.org.br/. O conteúdo é um recorte datado, não sincronizado automaticamente. As 73 URLs anteriores permanecem; 136 são novas. Ver [inventário](routes.json). A publicação neste estágio é apenas para revisão.

## Fontes editáveis

- Em content/visual, pages.json registra rotas, nomes e equivalências. Fragmentos HTML estáticos saneados contêm o texto visível, cabeçalho e rodapé. Não colar HTML ou scripts de terceiros sem revisão. O arquivo de estilos de cada modelo está indicado em pages.json, relativo a site/assets. Ajustes comuns em visual.css. Na atualização de conteúdo, conferir também os campos estruturados em content/site.json e as relações em content/visual/catalog.json.
- tools/visual.mjs resolve rotas, arquivo por tema e diretório. tools/build.mjs conserva modelos auxiliares e a [biblioteca de serviços](BIBLIOTECA-SERVICOS.md), com 270 registros em 58 coleções, por link direto e sem link no menu. As duas rotas de artigos que mudaram mantêm cópias de compatibilidade com canonical atualizado. Outras três rotas antigas que levavam à home mantêm o mesmo destino de conteúdo. Isto não implementa HTTP 301.
- Malha de estados: [IBGE, API de Malhas v3](https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo+json&qualidade=minima&intrarregiao=UF). Geometria simplificada, projeção linear x=10(76+longitude), y=10(7-latitude). O localizador da Escola fornece 24 pontos. As fichas adicionais de Curitiba e Fortaleza permanecem consultáveis, sem inventar posições. O mapa nacional agrupa pontos próximos e não substitui um mapa de ruas. Não solicita localização.
- Fontes locais: Montserrat, Lato e Font Awesome Free, avisos em site/assets/LICENSE-*.txt. Conferir direitos editoriais antes de qualquer uso além deste projeto.

## Verificação e escopo

1. Gerar com node tools/build.mjs e executar node tools/check.mjs e node tools/check-seo.mjs. A prévia fica em site/ com noindex. O sitemap lista 80 destinos no domínio institucional para revisão, não deve ser submetido a buscadores nesta fase.
2. Testes de interação: tools/browser-check.mjs e tools/check-services-browser.mjs. Informar PLAYWRIGHT_MODULE e um CDP_URL autorizado ou BROWSER_EXECUTABLE com sandbox. Resultado local: 111 + 46 verificações no Chrome, incluindo 1365, 390 e 320 px, navegação, filtros, mapa e acesso sem JS. Não comprova paridade pixel a pixel, navegadores físicos ou acessibilidade integral.
3. A opção --release do gerador grava em dist/ separado e vazio. Verificar com node tools/check-seo.mjs --release. Não publicar sem homologar os conteúdos e os URLs canônicos no destino, substituir links de inscrição pelo serviço correto, rever política, headers, redirects, CSP e robots. As imagens sociais apontam para o CDN da Escola. Não há garantia de indexação ou posicionamento.

## Diferenças deliberadas

Sem cadastro, analytics, embeds automáticos ou geolocalização. Vídeos e áudio por ação do visitante, inscrição no canal oficial; horários e contatos sujeitos a revisão. A política institucional aparece acompanhada de aviso da prévia. Filtros são locais e o carrossel é manual. As listagens por assunto e estado usam modelos comuns; não foram inspecionadas visualmente uma a uma. As páginas auxiliares exclusivas do projeto preservam a interface própria. As evidências iniciais de outubro são históricas.

## Revisão da agenda e das palestras

Os encontros de 8 e 15/12/2026 passaram a apontar para as gravações na home, em palestras-ao-vivo e na biblioteca. O acervo de 17 textos permanece separado; a busca local só filtra textos. A lista de gravações destaca o ciclo de dezembro, sem pretensão de catalogar todo o canal. Fonte: agenda da Escola e aba de transmissões do canal oficial. Ao atualizar o ciclo, conferir estado e gravações em content/site.json e as posições dos slides em content/visual/home.html. O modelo atual serve encontros realizados com vídeo verificado, não infere realização ou gravação a partir da data.

## Autoria institucional e links de seção

Lectorium Rosicrucianum é o autor institucional do site e dos artigos. Rosacruz Áurea é o nome pelo qual a Escola se apresenta. A mesma entidade é indicada em WebSite, WebPage, Article e como assunto principal de Sobre. Isso não altera a autoria de citações, obras referenciadas ou falas individuais.

Os IDs dos subtítulos ficam nas fontes HTML em content/visual e nas seções geradas de tools/visual.mjs. Conservar o ID mesmo ao ajustar a redação do título. Adicionar IDs únicos, legíveis e estáveis aos novos subtítulos editoriais sem link prévio. O gerador cria um link para o próprio subtítulo. Os fragmentos não são páginas adicionais nem novas entradas no sitemap.
