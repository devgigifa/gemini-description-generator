# Roadmap — Próximas Atualizações

Ideias e passos planejados para evoluir o **Gemini Description Generator**.

## 1. Migração para Banco de Dados Real (MongoDB)
- [ ] Criar um cluster gratuito no **MongoDB Atlas** (ou subir um MongoDB local).
- [ ] Preencher `STRING_CONEXAO` no arquivo `.env`.
- [ ] Descomentar a conexão e as queries do MongoDB em `src/models/postsModel.js`.
- [ ] Migrar os registros existentes de `src/data/posts.json` para a coleção `posts` no banco `imersao-instabytes`.

## 2. Foco em Imagens Astronômicas
- [ ] Adicionar campos opcionais no post (ex.: `constelacao`, `catalogo`, `telescopio`).
- [ ] Permitir filtrar ou buscar posts por constelação ou catálogo (NGC, IC, Messier).
- [ ] Melhorar o prompt do Gemini para retornar os metadados estruturados (JSON) além da descrição fluida.

## 3. Aumentar a Precisão na Identificação de Imagens
- [ ] **SerpApi (Google Lens):** usar o plano gratuito (até 100 buscas/mês) enviando a imagem para um host público (ex.: ImgBB ou Cloudinary) para fazer busca visual reversa antes de o Gemini gerar a descrição.
- [ ] **Gemini Search Grounding:** ativar `tools: [{ googleSearch: {} }]` no `@google/genai` (requer conta com faturamento ativo no Google AI Studio).
- [ ] **Astrometry.net API (Plate Solving):** para fotos astronômicas com campo de estrelas visível, identificar coordenadas e catálogo oficial via geometria estelar.

## 4. Melhorias Gerais
- [ ] Armazenamento de imagens em nuvem (ex.: Cloudinary, S3 ou Firebase Storage) em vez de salvar apenas em `uploads/`.
- [ ] Suporte a múltiplos formatos de imagem além de `.png` (preservar `.jpg`, `.webp`, etc. no `uploads/` e no `mimeType` enviado ao Gemini).
- [ ] Testes automatizados para rotas e controllers.
