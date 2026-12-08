# Portfólio — André Scherer / whx4mi

[Abrir portfólio](https://whx4mi.github.io)

Site estático sobre minha experiência em suporte, infraestrutura e operação cloud, transição para segurança ofensiva e projetos pessoais com uso frequente de IA.

## Organização

- `index.html`: apresentação, experiência, projetos, repertório, formação e contato.
- `assets/original.css`: estilos recuperados do portfólio vermelho original.
- `assets/red.css`: melhorias pontuais de leitura, responsividade e integração do terminal, preservando o original.
- `assets/style.css`: estilos das páginas de projeto, na mesma paleta vermelha.
- `assets/shell.css` e `assets/shell.js`: apresentação animada da experiência.
- `assets/interactive.css` e `assets/terminal.js`: terminal interativo e guia de comandos.
- `assets/red.js`: introdução em terminal, breve e opcional.
- `assets/stream.css` e `assets/stream.js`: comandos digitados e saída progressiva dos textos ao rolar a página, incluindo as respostas do terminal interativo.
- `assets/app.js`: filtros dos projetos e cópia do e-mail.
- `reconx/`, `geminirat/`, `nexus/`, `react-agent/` e `malware-lab/`: páginas dos projetos.

As respostas do terminal usam o conteúdo da página principal. Edite os projetos, experiências e formações no HTML; os comandos passam a refletir esses dados.

A apresentação profissional descreve atividades e competências, sem expor empresas, datas de emprego ou vínculo atual.

O comando `ia`, também disponível como `cat ia-workflow.md`, apresenta o uso frequente de Claude, ChatGPT e Gemini, com os contextos de pesquisa, automação, desenvolvimento e revisão.

As animações preservam o texto original no HTML e respeitam movimento reduzido. Pressionar `Esc` exibe todo o conteúdo; sair da aba ou redimensionar a janela preserva as animações das seções ainda não visitadas.

## Publicação e substituição

Este repositório publica o site no GitHub Pages a partir da raiz da branch `main`.

Para substituir a versão, atualize `index.html`, a pasta `assets/` completa e as pastas dos projetos. Preserve `.nojekyll` para a publicação dos arquivos estáticos. Depois, faça commit e push para `main` e acompanhe o resultado em **Actions → pages build and deployment**.

O README exibido na página inicial do perfil pertence a outro repositório: [whx4mi/whx4mi](https://github.com/whx4mi/whx4mi). Alterar este arquivo não troca o README do perfil.

## Verificação

Antes de publicar, confira os comandos do terminal, filtros, links internos, visualização no celular, preferência por movimento reduzido e acesso ao conteúdo sem JavaScript.

Para desfazer uma publicação, use `git revert <commit>` e publique o commit de reversão. Isso preserva o histórico.
