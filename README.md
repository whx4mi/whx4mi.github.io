# Portfólio — André Scherer / whx4mi

[Abrir portfólio](https://whx4mi.github.io)

Site estático sobre minha experiência em suporte e infraestrutura, transição para segurança ofensiva e projetos pessoais.

## Organização

- `index.html`: apresentação, experiência, projetos, repertório, formação e contato.
- `assets/style.css`: identidade visual compartilhada pelas páginas.
- `assets/shell.css` e `assets/shell.js`: apresentação animada da experiência.
- `assets/interactive.css` e `assets/terminal.js`: terminal interativo e guia de comandos.
- `assets/app.js`: filtros dos projetos e cópia do e-mail.
- `reconx/`, `geminirat/`, `nexus/` e `react-agent/`: páginas dos projetos.

As respostas do terminal usam o conteúdo da página principal. Edite os projetos, experiências e formações no HTML; os comandos passam a refletir esses dados.

## Publicação e substituição

Este repositório publica o site no GitHub Pages a partir da raiz da branch `main`.

Para substituir a versão, atualize `index.html`, a pasta `assets/` completa e as pastas dos projetos. Preserve `.nojekyll` para a publicação dos arquivos estáticos. Depois, faça commit e push para `main` e acompanhe o resultado em **Actions → pages build and deployment**.

O README exibido na página inicial do perfil pertence a outro repositório: [whx4mi/whx4mi](https://github.com/whx4mi/whx4mi). Alterar este arquivo não troca o README do perfil.

## Verificação

Antes de publicar, confira os comandos do terminal, filtros, links internos, visualização no celular, preferência por movimento reduzido e acesso ao conteúdo sem JavaScript.

Para desfazer uma publicação, use `git revert <commit>` e publique o commit de reversão. Isso preserva o histórico.
