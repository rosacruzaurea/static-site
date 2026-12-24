# Biblioteca: piloto de uma palestra

24/12/2026. Implementação autorizada após a discussão do plano v3. Escopo: PR #8 e prévia de revisão, sem merge nem produção institucional. Aprovação editorial: grupo Presidium no Telegram, ainda pendente.

## Conteúdo e procedência

- Última palestra realizada identificada na aba de transmissões do canal oficial: [Pioneirismo espiritual: um novo dia para a humanidade](https://www.youtube.com/watch?v=MEUDBcVjK-k), realizada em **15/12/2026**, conforme a página pública. Não confundida com uploads mais novos de outros formatos.
- Título, descrição e capa da fonte oficial. Data de publicação e duração exata não confirmadas: campos nulos, sem inferências. Tags originais não disponíveis na consulta; três temas editoriais propostos, identificados como tal.
- Carlos César é identificado no texto como participante da apresentação. A grafia do nome do palestrante principal precisa de confirmação; não inferida por rosto ou voz. O campo público informa essa limitação.
- 673 segmentos recuperados do painel público “Mostrar transcrição”, sem autenticação alternativa ou download de áudio/vídeo. Não é um SRT exportado pelo Studio. Os inícios têm precisão de um segundo; fins são derivados do próximo início, não tempos exatos verificados com o áudio.
- 664 segmentos de fala publicados. Marcações não verbais isoladas removidas. O texto automático pode conter erros, inclusive em termos doutrinários: **revisão editorial pendente**. Não se apresentou esta revisão de privacidade como cotejo integral com o áudio.

## Desidentificação antes do primeiro commit

A fonte bruta permaneceu fora do repositório. Revisão integral do texto, incluindo perguntas, respostas e agradecimentos. 44 segmentos alterados para omitir identificadores de participantes, referências pessoais auxiliares e a localização vinculada à residência de uma participante. Perguntas preservadas. Marcador público: `[identificação omitida]` ou `[localidade omitida]`.

Não há lista pública dos identificadores removidos, pares antes/depois, fonte bruta, cookies ou credenciais. A verificação de identificadores usa uma lista restrita, fora do Git. JSON fonte, HTML e índice de busca são derivados somente da versão desidentificada. Originais do YouTube não foram alterados. A autorização da solicitante permite que áudio/vídeo originais continuem mencionando pessoas; isso não impede a publicação da transcrição desidentificada.

Revisão de privacidade não equivale a anonimização irreversível: o vídeo de origem continua público, conforme decisão explícita da solicitante. Nenhuma promessa de apagar caches ou terceiros. Correções futuras devem alcançar todas as variantes geradas e passar novamente por revisão antes do commit.

## Funcionalidades

- Biblioteca unificada: 17 textos existentes, duas gravações antes destacadas. Somente a última recebe a página enriquecida; a outra mantém o link existente e informa que a fala não está indexada. 19 entradas, sem duplicação da palestra piloto.
- Recência pela realização conhecida da palestra ou publicação do texto, com rótulos distintos. Ordenações recente, antiga e relevância. Alteração de transcrição não muda a data da palestra.
- Busca de títulos, descrições, corpo integral dos textos, participantes identificados, temas e transcrição. Normalização de acentos/maiúsculas, termos combinados e frases entre aspas. Busca literal, sem correção ortográfica, sinônimos automáticos ou respostas geradas.
- Filtros combináveis por formato, tema, participante, intervalo de realização/publicação e cobertura da fala. Datas desconhecidas não são inventadas. Período invertido gera aviso. Resultados vazios, limpeza, URL compartilhável e paginação progressiva.
- Até cinco trechos curtos por vídeo, ordenados por correspondência dos termos; links internos abrem e destacam o trecho. O link de vídeo aponta ao tempo correspondente **no YouTube**.
- Transcrição integral em HTML, seção expansível acessível sem JavaScript; Sem botão de download nem exportação pública SRT/VTT. Sem JavaScript, todos os conteúdos da biblioteca continuam disponíveis; busca avançada exige JavaScript. Falha de índice preserva os cartões estáticos.
- `article` reservado com estado e corpo próprios; o futuro artigo entra na mesma URL. Nenhum artigo espiritual novo gerado.
- “Palestras ao vivo”: aviso de retorno em **02/02/2027**, terças às **20h de Brasília**, e link oficial de transmissões. Não inventa títulos nem transmissões agendadas. Ingresso permanece no cadastro externo.

## Limitação de reprodução e SEO

**O vídeo não foi incorporado neste piloto.** A transcrição identifica música na abertura/encerramento. Para a reprodução desse material neste fluxo, é necessária uma cópia enviada pela solicitante ou acessível por biblioteca de arquivos conectada autorizada. Até lá, capa e links temporais abrem o vídeo no YouTube; não há iframe nem carregamento de mídia externa. A autorização para manter nomes no áudio é uma decisão separada e já foi aceita.

SEO textual preparado: URL permanente, título/descrição/capa próprios, canonical institucional, breadcrumbs, referência à transcrição, HTML legível e entrada no sitemap. A prévia continua `noindex/nofollow`, com robots de revisão. Não foi solicitado indexar a prévia nem publicar em produção.

Sem reprodução incorporada nem data exata de publicação confirmada, não há declaração de `VideoObject`, `SeekToAction` ou promessa de rich results. Essa parte do plano continua pendente. Uma cópia autorizada permite retomar a definição da fonte de reprodução, seus metadados e os testes reais, sem retranscrever o texto já obtido.

## Arquitetura e segurança

- `content/library-videos.json`: apenas conteúdo público desidentificado e seus estados.
- `tools/library-page.mjs`: validação, páginas e índice. Transcrição com conteúdo em estado não revisado é recusada no build; versão/data de revisão obrigatórias.
- `site/assets/library-search.mjs`: motor puro, sem dependências. Índice público de aproximadamente 160 KB neste piloto; não representa arquitetura de escala já validada para o canal inteiro.
- `library-ui.mjs`: atualização do DOM por `textContent`, sem execução/HTML vindo da consulta. Limite de 200 caracteres/20 termos. Fetch do índice somente na mesma origem; nenhuma busca enviada a terceiros.
- CSP mantém scripts locais e bloqueio de frames. A biblioteca permite conexão à própria origem para ler seu índice. `_headers` é orientação para hosts compatíveis, não evidência de headers ativos no Pages.
- O servidor loopback suporta módulos, preserva contenção de caminhos e métodos GET/HEAD. Não houve instalação de pacotes, alteração do YouTube, de DNS, de infraestrutura ou do Pentagrama.
- Serviços/conferências, endereços, artigos e rotas anteriores preservados. Não se incluiu biblioteca restrita no índice.

## Verificação e continuidade

Comandos locais:

```sh
node tools/build.mjs
node tools/check.mjs
node tools/check-library.mjs
node tools/check-ingresso.mjs
```

O teste de biblioteca inclui casos sintéticos para frases atravessando segmentos e rejeição de transcrição não revisada. Evidência de navegador e capturas desta revisão ficam em `docs/previews/biblioteca-piloto/`; conferir o estado atual para o candidato efetivamente publicado. Testes simulados de arquivos locais não equivalem a integração real de reprodução.

Antes de ampliar: revisão do Presidium, confirmação do nome do palestrante, qualidade da legenda automática e taxonomia; fonte autorizada para reprodução; política de atualização do catálogo/agenda, identificação de removidos/privados e importação incremental. Sem importação em lote ou automação ativada. Revalidar agenda antes de 02/02/2027 e substituir o aviso quando houver programação confirmada.

Validação local final: 183 páginas, 7100 referências locais, 54 URLs de sitemap sem órfãs; 12 grupos de testes de busca/schema; 8 combinações de navegador (320, 390, 1025 e 1365px, com/sem JavaScript) pelo servidor loopback. Contraste do botão verificado em repouso, hover e foco; nenhuma requisição automática a terceiros nos percursos testados. Build repetido com hashes idênticos após a verificação. Não há CI específica do PR.

Publicação verificada: Pages51573729581, artefato fe16e550edbc12d391702f8ea9c6b39bf784c428, aplicação2c01637221424ff72f40e9f362fc94382b23dfa4. 12HTTP/hash e 8combinaçõesChrome públicas passaram. Build/SEO de produção também verificados em worktree local separada, nunca publicada. Transcrição automática, revisão editorial e player permanecem com os limites acima.

## Ajuste de 24/12: sem download de transcrição

Removidos o link, o gerador de exportação e o arquivo público `assets/transcripts/MEUDBcVjK-k.vtt`. Leitura HTML e busca pública preservadas. Teste de regressão impede controle de download e exportação residual no artefato. As verificações anteriores de VTT documentam apenas a versão histórica do piloto; não autorizam reintroduzir a exportação.

Conteúdo público legível/indexável pode ser copiado ou salvo pelo navegador; retirar o download dedicado não constitui controle contra cópia. O texto desidentificado permanece no HTML, no índice e no GitHub, conforme o modelo público aprovado. Sem reescrita de histórico Git, promessa de remoção de caches ou bloqueio artificial de seleção/impressão.

Retirada verificada na prévia: aplicação `ebe91e1`, artefato `70c13c9`, Pages51581943032. Antigo VTT HTTP404; 13 grupos de testes e 3 cenários Chrome locais + 3 públicos passaram. 664 trechos legíveis, sem botão de download; texto e índice inalterados.
