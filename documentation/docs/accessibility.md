# Acessibilidade (WCAG 2.1 AA)

O SafeWork foi desenvolvido em conformidade com as diretrizes **WCAG 2.1 nível AA** do W3C e utiliza atributos **WAI-ARIA** em todos os elementos interativos.

---

## Resumo de Conformidade

| Nível | Critérios Atendidos | Status |
|-------|-------------------|--------|
| **A** | 1.1.1, 1.3.1, 1.3.3, 1.4.1, 2.1.1, 2.1.2, 2.4.1, 2.4.2, 2.4.3, 2.4.4, 3.1.1, 3.2.1, 3.2.2, 4.1.1, 4.1.2 | ✅ Atendidos |
| **AA** | 1.4.3, 1.4.4, 1.4.10, 1.4.11, 2.4.6, 2.4.7, 3.1.2, 4.1.3 | ✅ Atendidos |

---

## Critérios Implementados

### 1.1.1 — Conteúdo Não Textual (Nível A)

Todos os botões que contêm apenas ícones (emojis) possuem `aria-label` descritivo:

```html
<!-- Emojis decorativos são ocultados de leitores de tela -->
<span class="nav-icon" aria-hidden="true">📊</span>
<span class="nav-text">Dashboard</span>

<!-- Botões com ícone têm rótulo explícito -->
<button aria-label="Diminuir tamanho do texto">A-</button>
<button aria-label="Alternar entre tema claro e escuro">🌙 Tema Escuro</button>
```

### 1.3.1 — Informações e Relações (Nível A)

Estrutura HTML5 semântica completa:

```html
<header role="banner">...</header>
<aside role="complementary">
  <nav aria-label="Menu Principal">...</nav>
</aside>
<main role="main" id="main-content">...</main>
<footer role="contentinfo">...</footer>
```

Todos os formulários possuem `<label>` explícito ou `aria-label` para cada campo.

### 1.4.3 — Contraste (Mínimo) (Nível AA)

| Tema | Relação Texto/Fundo | Critério |
|------|---------------------|---------|
| Claro | ≥ 4.5:1 (texto normal) | ✅ AA |
| Escuro | ≥ 4.5:1 (texto normal) | ✅ AA |
| Alto Contraste | ≥ 7:1 (texto normal) | ✅ AAA |

### 1.4.4 — Redimensionar Texto (Nível AA)

O sistema oferece controle explícito de tamanho de fonte via botões A- / A+:

```javascript
// Fonte ajustada em passos de 2px, de 14px a 22px
const FONT_SIZES = [14, 16, 18, 20, 22]; // px
// Aplicado como variável CSS no elemento :root
document.documentElement.style.setProperty('--base-font-size', `${size}px`);
```

### 1.4.10 — Reflow (Nível AA)

Layout responsivo usando CSS Grid e Flexbox. O menu lateral colapsa em telas menores que 768px:

```css
@media (max-width: 768px) {
  .app-aside { /* transição para overlay */ }
  .app-main { /* ocupa 100% da largura */ }
}
```

### 2.1.1 — Teclado (Nível A)

Toda a interface é navegável por teclado:
- `Tab` / `Shift+Tab` — navegação entre elementos focáveis
- `Enter` / `Espaço` — ativação de botões e links
- `Escape` — fecha modais e sidebar em mobile
- `tabindex="-1"` aplicado corretamente em elementos de conteúdo (não interativos)

### 2.4.1 — Ignorar Blocos (Nível A)

Link de "skip" visível ao receber foco via teclado:

```html
<a href="#main-content" class="skip-link">Pular para o conteúdo principal</a>
```

```css
.skip-link {
  position: absolute;
  transform: translateY(-100%);
}
.skip-link:focus {
  transform: translateY(0); /* Visível quando focado */
}
```

### 2.4.6 — Cabeçalhos e Rótulos (Nível AA)

Hierarquia de headings correta em todas as views:
- `<h1>` — Nome da aplicação (SafeWork) no header
- `<h2>` — Título de cada seção/módulo
- `<h3>` — Sub-seções dentro de cada módulo

### 4.1.2 — Nome, Função, Valor (Nível A)

Atributos ARIA para elementos interativos:

```html
<!-- Sidebar toggle -->
<button 
  id="btn-toggle-sidebar"
  aria-label="Abrir ou fechar o menu lateral"
  aria-expanded="true"
  aria-controls="app-aside">

<!-- Navegação ativa -->
<button class="nav-link active" 
  data-tab="dashboard" 
  aria-current="page">

<!-- Região de anúncios para leitores de tela -->
<div id="sr-announcer" 
  class="sr-only" 
  aria-live="polite" 
  aria-atomic="true">
```

### 4.1.3 — Mensagens de Status (Nível AA)

Mudanças de página e ações importantes são anunciadas para leitores de tela via `aria-live`:

```javascript
// Anuncia a mudança de seção ao leitores de tela
function announceToScreenReader(message) {
  const announcer = document.getElementById('sr-announcer');
  announcer.textContent = '';
  setTimeout(() => { announcer.textContent = message; }, 100);
}
// Exemplo: announceToScreenReader('Seção Colaboradores carregada.');
```

---

## Temas Visuais

### 🌞 Tema Claro (padrão)

```css
[data-theme="light"] {
  --bg-primary: #ffffff;
  --bg-secondary: #f1f5f9;
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  --accent-color: #3b82f6;
  --border-color: #e2e8f0;
}
```

### 🌙 Tema Escuro

```css
[data-theme="dark"] {
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --accent-color: #60a5fa;
  --border-color: #334155;
}
```

### 🌓 Alto Contraste

```css
[data-theme="high-contrast"] {
  --bg-primary: #000000;
  --bg-secondary: #1a1a1a;
  --text-primary: #ffffff;
  --text-secondary: #ffff00;
  --accent-color: #00ffff;
  --border-color: #ffffff;
}
```

---

## Como Ativar as Funcionalidades

| Funcionalidade | Como Ativar | Onde |
|---------------|-------------|------|
| Tema Escuro | Botão "🌙 Tema Escuro" | Header |
| Alto Contraste | Botão "🌓 Alto Contraste" | Header |
| Aumentar Fonte | Botão "A+" | Header |
| Diminuir Fonte | Botão "A-" | Header |
| Fechar Sidebar | Botão "☰" no header ou "×" no aside | Header / Aside |
| Skip Link | Pressione `Tab` ao carregar a página | DOM invisível |

---

## Referências Normativas

- [WCAG 2.1](https://www.w3.org/TR/WCAG21/) — Web Content Accessibility Guidelines
- [WAI-ARIA 1.1](https://www.w3.org/TR/wai-aria-1.1/) — Accessible Rich Internet Applications
- [HTML5 Semantics](https://html.spec.whatwg.org/) — WHATWG HTML Living Standard
- [ABNT NBR 9050](https://www.abntcatalogo.com.br/) — Acessibilidade a edificações, mobiliário, espaços e equipamentos urbanos
