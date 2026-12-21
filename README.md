# Projeto Integrador Full Stack — Controle de Estoque

Sistema acadêmico da Faculdade Gran para cadastro de produtos, fornecedores e associações.

O backend já está publicado em https://vps66042.publiccloud.com.br. O frontend em React consome essa API REST.

## Frontend

Requisitos: Node.js 20 ou superior.

```sh
cd frontend
npm install
npm run dev
```

Abra http://localhost:5173. Nesse modo, o frontend encaminha as chamadas para a API publicada.

Para usar outra API, copie `frontend/.env.example` para `frontend/.env` e ajuste `VITE_API_URL`.

Build de produção:

```sh
cd frontend
npm run build
npm run preview
```

O preview também usa a porta 5173.

### Páginas

- Produtos: cadastro, consulta, alteração e exclusão.
- Fornecedores: cadastro, consulta, alteração e exclusão.
- Associações: vincular, consultar e desvincular fornecedores dos produtos.

## Backend local

Requisitos: Node.js 24 ou superior.

```sh
cd backend
npm start
npm test
```

Servidor local em http://localhost:3000. Para o frontend apontar ao backend local, defina `VITE_API_URL=http://localhost:3000` e inicie a API com `CORS_ORIGIN=http://localhost:5173`.

Detalhes das rotas estão em `backend/README.md`. A publicação da API está em `backend/PUBLICACAO_VPS.md`.

Use somente dados fictícios. A API acadêmica não exige autenticação.
