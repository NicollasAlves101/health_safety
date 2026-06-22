/**
 * SafeWork - Frontend Application Logic
 * Programado em Javascript Puro, Orientado a Objetos e Eventos.
 */

class SafeWorkApp {
  constructor() {
    this.activeTab = 'dashboard';
    this.fontScale = 1.0;

    // Tema atual: 'light' | 'dark' | 'contrast'
    this.currentTheme = 'light';

    // Estado da sidebar
    this.sidebarOpen = true;
    this.isMobile = window.innerWidth <= 600;

    // Cache de elementos do DOM
    this.dom = {
      mainContent:       document.getElementById('main-content'),
      dynamicContent:    document.getElementById('dynamic-content'),
      srAnnouncer:       document.getElementById('sr-announcer'),
      navLinks:          document.querySelectorAll('.nav-link'),
      btnIncreaseFont:   document.getElementById('btn-increase-font'),
      btnDecreaseFont:   document.getElementById('btn-decrease-font'),
      btnToggleContrast: document.getElementById('btn-toggle-contrast'),
      btnToggleTheme:    document.getElementById('btn-toggle-theme'),
      btnToggleSidebar:  document.getElementById('btn-toggle-sidebar'),
      btnCloseSidebar:   document.getElementById('btn-close-sidebar'),
      appAside:          document.getElementById('app-aside'),
      asideOverlay:      document.getElementById('aside-overlay'),
      themeIcon:         document.getElementById('theme-icon'),
      themeLabel:        document.getElementById('theme-label'),
      htmlEl:            document.documentElement
    };

    // Coleções de dados em memória
    this.cache = {
      colaboradores: [],
      setores: [],
      cargos: [],
      epis: [],
      entregasEpi: [],
      acidentes: [],
      examesMedicos: [],
      treinamentos: [],
      participacoesTreinamentos: [],
      inspecoes: []
    };
  }

  // Inicializa o sistema
  async init() {
    this.setupTheme();
    this.setupSidebar();
    this.setupAccessibility();
    this.setupNavigation();
    this.setupNavTooltips();
    this.setupResizeListener();

    await this.refreshCache();
    this.switchTab(this.activeTab);

    this.announce('Sistema SafeWork carregado com sucesso. Bem-vindo ao painel de controle.');
  }

  // Anuncia alterações dinâmicas para leitores de tela (WCAG)
  announce(message) {
    if (this.dom.srAnnouncer) {
      this.dom.srAnnouncer.textContent = message;
    }
  }

  // ══════════════════════════════════════
  // TEMA CLARO / ESCURO / ALTO CONTRASTE
  // ══════════════════════════════════════

  setupTheme() {
    // Lê preferência salva (migra legado se necessário)
    const saved = localStorage.getItem('safeWorkTheme')
      || (localStorage.getItem('safeWorkContrast') === 'true' ? 'contrast' : 'light');
    this.applyTheme(saved, false);
  }

  /**
   * Aplica um tema ao elemento <html> via data-theme.
   * @param {'light'|'dark'|'contrast'} theme
   * @param {boolean} save - persiste no localStorage
   */
  applyTheme(theme, save = true) {
    this.currentTheme = theme;
    this.dom.htmlEl.setAttribute('data-theme', theme);
    if (save) localStorage.setItem('safeWorkTheme', theme);

    // Atualiza rótulo e ícone do botão de tema escuro/claro
    if (theme === 'dark') {
      this.dom.themeIcon.textContent  = '☀️';
      this.dom.themeLabel.textContent = 'Tema Claro';
    } else {
      this.dom.themeIcon.textContent  = '🌙';
      this.dom.themeLabel.textContent = 'Tema Escuro';
    }
  }

  /** Alterna entre tema claro e escuro */
  toggleDarkTheme() {
    const next = this.currentTheme === 'dark' ? 'light' : 'dark';
    this.applyTheme(next);
    this.announce(`Tema ${next === 'dark' ? 'escuro' : 'claro'} ativado.`);
  }

  /** Alterna o modo de alto contraste */
  toggleContrast() {
    const next = this.currentTheme === 'contrast' ? 'light' : 'contrast';
    this.applyTheme(next);
    this.announce(next === 'contrast'
      ? 'Modo de alto contraste ativado.'
      : 'Modo de alto contraste desativado.');
  }

  // ══════════════════════════════════════
  // SIDEBAR RETRÁTIL
  // ══════════════════════════════════════

  setupSidebar() {
    // Restaura estado salvo (somente desktop)
    const savedOpen = localStorage.getItem('safeWorkSidebar');
    if (!this.isMobile && savedOpen === 'false') {
      this.setSidebarOpen(false, false);
    }

    // Botão hambúrguer no header
    this.dom.btnToggleSidebar.addEventListener('click', () => this.toggleSidebar());

    // Botão ✕ dentro do aside
    this.dom.btnCloseSidebar.addEventListener('click', () => this.setSidebarOpen(false));

    // Overlay mobile
    this.dom.asideOverlay.addEventListener('click', () => this.setSidebarOpen(false));
  }

  toggleSidebar() {
    this.setSidebarOpen(!this.sidebarOpen);
  }

  setSidebarOpen(open, save = true) {
    this.sidebarOpen = open;
    const { appAside, asideOverlay, btnToggleSidebar } = this.dom;

    if (this.isMobile) {
      // Modo drawer no mobile
      if (open) {
        appAside.classList.add('mobile-open');
        asideOverlay.classList.add('visible');
      } else {
        appAside.classList.remove('mobile-open');
        asideOverlay.classList.remove('visible');
      }
    } else {
      // Modo retrátil (collapsed) no desktop
      if (open) {
        appAside.classList.remove('collapsed');
        document.body.classList.remove('sidebar-closed');
      } else {
        appAside.classList.add('collapsed');
        document.body.classList.add('sidebar-closed');
      }
      if (save) localStorage.setItem('safeWorkSidebar', open ? 'true' : 'false');
    }

    // Atualiza aria-expanded no botão hambúrguer
    btnToggleSidebar.setAttribute('aria-expanded', String(open));
    this.announce(open ? 'Menu lateral expandido.' : 'Menu lateral recolhido.');
  }

  setupResizeListener() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth <= 600;

        // Ao mudar de mobile para desktop, limpa classes de drawer
        if (wasMobile && !this.isMobile) {
          this.dom.appAside.classList.remove('mobile-open');
          this.dom.asideOverlay.classList.remove('visible');
          // Restaura estado desktop
          const savedOpen = localStorage.getItem('safeWorkSidebar') !== 'false';
          this.setSidebarOpen(savedOpen, false);
        }
        // Ao mudar de desktop para mobile, garante sidebar fechada
        if (!wasMobile && this.isMobile) {
          this.dom.appAside.classList.remove('collapsed');
          document.body.classList.remove('sidebar-closed');
          this.setSidebarOpen(false, false);
        }
      }, 150);
    });
  }

  // Adiciona tooltips aos itens de nav para modo colapsado
  setupNavTooltips() {
    const labels = {
      'dashboard':      'Dashboard',
      'colaboradores':  'Colaboradores',
      'setores-cargos': 'Setores & Cargos',
      'epis':           'Controle EPI',
      'acidentes':      'Acidentes',
      'exames':         'Exames Médicos',
      'treinamentos':   'Treinamentos',
      'inspecoes':      'Inspeções'
    };
    this.dom.navLinks.forEach(link => {
      const tab = link.getAttribute('data-tab');
      if (labels[tab]) link.setAttribute('data-tooltip', labels[tab]);
    });
  }

  // ══════════════════════════════════════
  // ACESSIBILIDADE — Fonte
  // ══════════════════════════════════════
  setupAccessibility() {
    const savedFontScale = parseFloat(localStorage.getItem('safeWorkFontScale')) || 1.0;
    if (savedFontScale !== 1.0) this.updateFontScale(savedFontScale);

    this.dom.btnToggleContrast.addEventListener('click', () => this.toggleContrast());
    this.dom.btnToggleTheme.addEventListener('click',   () => this.toggleDarkTheme());
    this.dom.btnIncreaseFont.addEventListener('click',  () => this.adjustFont(0.1));
    this.dom.btnDecreaseFont.addEventListener('click',  () => this.adjustFont(-0.1));
  }

  adjustFont(delta) {
    let newScale = this.fontScale + delta;
    // Limites de escalabilidade (80% a 150%)
    if (newScale >= 0.8 && newScale <= 1.5) {
      this.updateFontScale(newScale);
      this.announce(`Tamanho do texto ajustado para ${Math.round(newScale * 100)}%.`);
    }
  }

  updateFontScale(scale) {
    this.fontScale = scale;
    document.documentElement.style.setProperty('--font-scale', scale.toString());
    localStorage.setItem('safeWorkFontScale', scale.toString());
  }

  // Configura a navegação entre as abas do Aside
  setupNavigation() {
    this.dom.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const tab = e.currentTarget.getAttribute('data-tab');
        this.switchTab(tab);
      });

      // Acessibilidade por Teclado nas abas
      link.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          const tab = e.currentTarget.getAttribute('data-tab');
          this.switchTab(tab);
        }
      });
    });
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    
    // Atualiza classes do menu
    this.dom.navLinks.forEach(link => {
      const isCurrent = link.getAttribute('data-tab') === tabName;
      if (isCurrent) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    // Renderiza a aba ativa
    this.renderActiveTab();
  }

  // Wrapper para chamadas de API nativas com Fetch
  async apiFetch(endpoint, options = {}) {
    const defaultHeaders = {
      'Content-Type': 'application/json; charset=utf-8'
    };
    
    options.headers = { ...defaultHeaders, ...options.headers };
    if (options.body && typeof options.body === 'object') {
      options.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(`/api/${endpoint}`, options);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.erro || `Erro HTTP: ${response.status}`);
      }
      return data;
    } catch (error) {
      console.error(`Erro na chamada /api/${endpoint}:`, error);
      this.showToast(`Erro: ${error.message}`, 'danger');
      throw error;
    }
  }

  // Atualiza cache de dados local
  async refreshCache() {
    try {
      this.cache.setores = await this.apiFetch('setores');
      this.cache.cargos = await this.apiFetch('cargos');
      this.cache.colaboradores = await this.apiFetch('colaboradores');
      this.cache.epis = await this.apiFetch('epis');
      this.cache.entregasEpi = await this.apiFetch('entregas-epi');
      this.cache.acidentes = await this.apiFetch('acidentes');
      this.cache.examesMedicos = await this.apiFetch('exames');
      this.cache.treinamentos = await this.apiFetch('treinamentos');
      this.cache.participacoesTreinamentos = await this.apiFetch('participacoes');
      this.cache.inspecoes = await this.apiFetch('inspecoes');
    } catch (err) {
      console.error('Erro ao atualizar cache de dados:', err);
    }
  }

  // Renderizador principal das telas do Dashboard
  async renderActiveTab() {
    this.dom.dynamicContent.innerHTML = `
      <div class="loading-state">
        <div class="spinner" aria-hidden="true"></div>
        <p>Carregando dados...</p>
      </div>
    `;

    // Garante que o cache local está sincronizado
    await this.refreshCache();

    // Roteamento interno
    switch (this.activeTab) {
      case 'dashboard':
        await this.renderDashboard();
        break;
      case 'colaboradores':
        this.renderColaboradores();
        break;
      case 'setores-cargos':
        this.renderSetoresCargos();
        break;
      case 'epis':
        this.renderEpis();
        break;
      case 'acidentes':
        this.renderAcidentes();
        break;
      case 'exames':
        this.renderExames();
        break;
      case 'treinamentos':
        this.renderTreinamentos();
        break;
      case 'inspecoes':
        this.renderInspecoes();
        break;
      default:
        this.dom.dynamicContent.innerHTML = '<h2>Página não encontrada.</h2>';
    }
    
    // Move o foco para o elemento principal para leitores de tela
    this.dom.mainContent.focus();
  }

  // ==========================================
  // MÓDULO 1: DASHBOARD E RELATÓRIOS
  // ==========================================
  async renderDashboard() {
    try {
      const stats = await this.apiFetch('relatorios/estatisticas');
      const acidentesSetor = await this.apiFetch('relatorios/acidentes');
      const treinosPendentes = await this.apiFetch('relatorios/treinamentos');

      let html = `
        <div class="dashboard-title-area">
          <h2 class="page-title" id="page-title-desc">Painel Geral de Saúde & Segurança</h2>
        </div>

        <!-- Cards de Métricas -->
        <div class="metrics-grid" role="region" aria-label="Métricas Principais">
          <div class="metric-card">
            <div class="metric-icon-wrapper primary" aria-hidden="true">👥</div>
            <div class="metric-info">
              <span class="metric-label">Colaboradores Ativos</span>
              <span class="metric-value">${stats.colaboradores.ativos} <span style="font-size: 0.9rem; font-weight: normal; color: var(--text-light)">/ ${stats.colaboradores.total}</span></span>
            </div>
          </div>
          
          <div class="metric-card">
            <div class="metric-icon-wrapper warning" aria-hidden="true">🦺</div>
            <div class="metric-info">
              <span class="metric-label">Entregas de EPI Expiradas</span>
              <span class="metric-value">${stats.entregas.expiradas}</span>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon-wrapper danger" aria-hidden="true">🚨</div>
            <div class="metric-info">
              <span class="metric-label">Acidentes Registrados</span>
              <span class="metric-value">${stats.acidentes.total}</span>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon-wrapper info" aria-hidden="true">🔍</div>
            <div class="metric-info">
              <span class="metric-label">Inspeções Pendentes</span>
              <span class="metric-value">${stats.inspecoes.reprovadasComPendencia}</span>
            </div>
          </div>
        </div>

        <div class="dashboard-sections">
          <!-- Gráfico de Ocorrências por Setor -->
          <div class="dashboard-card">
            <h3 class="card-title">Distribuição de Acidentes por Setor</h3>
            <div class="chart-container">
              ${this.generateSvgBarChart(acidentesSetor)}
            </div>
          </div>

          <!-- Alertas e Notificações Rápidas -->
          <div class="dashboard-card">
            <h3 class="card-title">Alertas e Pendências</h3>
            <div class="alerts-list" style="display: flex; flex-direction: column; gap: 12px;">
              ${this.generateDashboardAlerts(stats, treinosPendentes)}
            </div>
          </div>
        </div>

        <!-- Listagem de Atividades Recentes (Inspeções e Exames) -->
        <div class="dashboard-card" style="margin-top: 30px;">
          <h3 class="card-title">Últimas Inspeções de Segurança Realizadas</h3>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th scope="col">Setor</th>
                  <th scope="col">Data da Inspeção</th>
                  <th scope="col">Status Geral</th>
                  <th scope="col">Observações de Campo</th>
                </tr>
              </thead>
              <tbody>
                ${this.cache.inspecoes.length === 0 ? '<tr><td colspan="4">Nenhuma inspeção registrada.</td></tr>' : 
                  this.cache.inspecoes.slice(0, 5).map(ins => {
                    const setor = this.cache.setores.find(s => s.id === ins.setorId);
                    const isAproved = ins.status === 'Aprovado';
                    return `
                      <tr>
                        <td><strong>${setor ? setor.nome : 'Setor Removido'}</strong></td>
                        <td>${this.formatDate(ins.dataInspecao)}</td>
                        <td>
                          <span class="badge ${isAproved ? 'success' : 'warning'}">${ins.status}</span>
                        </td>
                        <td>${ins.observacoes || 'Sem observações registradas.'}</td>
                      </tr>
                    `;
                  }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      this.dom.dynamicContent.innerHTML = html;
      this.announce('Painel de controle carregado com dados do sistema.');

    } catch (err) {
      this.dom.dynamicContent.innerHTML = '<h2>Erro ao carregar os relatórios do dashboard.</h2>';
    }
  }

  // Gera gráfico de barras em SVG nativo
  generateSvgBarChart(dados) {
    if (!dados || dados.length === 0) {
      return '<p style="text-align: center; color: var(--text-light)">Nenhum dado disponível para o gráfico.</p>';
    }

    const maxAccidents = Math.max(...dados.map(d => d.quantidadeAcidentes), 1);
    
    // Configurações do SVG
    const width = 450;
    const height = 220;
    const paddingLeft = 100;
    const paddingRight = 40;
    const paddingTop = 20;
    const paddingBottom = 40;
    
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;
    const barHeight = Math.max(chartHeight / dados.length - 12, 16);

    let bars = '';
    dados.forEach((d, index) => {
      const y = paddingTop + index * (barHeight + 12);
      const barWidth = d.quantidadeAcidentes > 0 ? (d.quantidadeAcidentes / maxAccidents) * chartWidth : 4;
      const barColor = d.quantidadeAcidentes > 0 ? 'var(--danger)' : 'var(--border)';

      bars += `
        <!-- Rótulo do Setor -->
        <text x="${paddingLeft - 10}" y="${y + barHeight / 2 + 5}" text-anchor="end" fill="var(--text-main)" font-size="12" font-weight="600">${d.setorNome}</text>
        
        <!-- Barra do Gráfico -->
        <rect class="bar-rect" x="${paddingLeft}" y="${y}" width="${barWidth}" height="${barHeight}" rx="4" fill="${barColor}" />
        
        <!-- Valor Numérico -->
        <text x="${paddingLeft + barWidth + 8}" y="${y + barHeight / 2 + 5}" fill="var(--text-main)" font-size="12" font-weight="bold">${d.quantidadeAcidentes}</text>
      `;
    });

    return `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" width="100%" aria-label="Gráfico de acidentes por setor">
        <title>Gráfico de barras mostrando acidentes por setor</title>
        <!-- Linha do Eixo Y -->
        <line x1="${paddingLeft}" y1="${paddingTop - 5}" x2="${paddingLeft}" y2="${height - paddingBottom + 5}" stroke="var(--border)" stroke-width="2" />
        ${bars}
      </svg>
    `;
  }

  // Gera alertas dinâmicos para a direita do dashboard
  generateDashboardAlerts(stats, treinos) {
    const alertas = [];

    // Alerta 1: EPIs Vencidos ou Estoque Baixo
    const episVencidos = stats.epis.caVencidos;
    if (episVencidos > 0) {
      alertas.push(`
        <div style="padding: 12px; border-left: 4px solid var(--danger); background-color: var(--danger-bg); border-radius: var(--radius); display: flex; gap: 10px; align-items: flex-start;">
          <span style="font-size: 1.2rem; line-height: 1;" aria-hidden="true">⚠️</span>
          <div>
            <h4 style="margin: 0; font-size: 0.95rem; color: var(--danger-text); font-weight: bold;">Certificados de EPI Vencidos</h4>
            <p style="margin: 4px 0 0 0; font-size: 0.85rem; color: var(--danger-text);">${episVencidos} item(ns) possuem Certificado de Aprovação (CA) vencido no estoque.</p>
          </div>
        </div>
      `);
    }

    // Alerta 2: Entregas Expiradas
    const entregasExp = stats.entregas.expiradas;
    if (entregasExp > 0) {
      alertas.push(`
        <div style="padding: 12px; border-left: 4px solid var(--warning); background-color: var(--warning-bg); border-radius: var(--radius); display: flex; gap: 10px; align-items: flex-start;">
          <span style="font-size: 1.2rem; line-height: 1;" aria-hidden="true">⏳</span>
          <div>
            <h4 style="margin: 0; font-size: 0.95rem; color: var(--warning-text); font-weight: bold;">Uso de EPI Expirado</h4>
            <p style="margin: 4px 0 0 0; font-size: 0.85rem; color: var(--warning-text);">${entregasExp} colaborador(es) estão utilizando EPIs com prazo de uso recomendado vencido.</p>
          </div>
        </div>
      `);
    }

    // Alerta 3: Treinamentos Pendentes / Vencidos
    const treinosVencidos = treinos.filter(t => t.statusNecessidade.includes('Expirado') || t.statusNecessidade.includes('Reprovado')).length;
    if (treinosVencidos > 0) {
      alertas.push(`
        <div style="padding: 12px; border-left: 4px solid var(--info); background-color: var(--info-bg); border-radius: var(--radius); display: flex; gap: 10px; align-items: flex-start;">
          <span style="font-size: 1.2rem; line-height: 1;" aria-hidden="true">🎓</span>
          <div>
            <h4 style="margin: 0; font-size: 0.95rem; color: var(--info-text); font-weight: bold;">Reciclagem de NR Pendente</h4>
            <p style="margin: 4px 0 0 0; font-size: 0.85rem; color: var(--info-text);">${treinosVencidos} colaborador(es) precisam de reciclagem ou reavaliação de treinamentos obrigatórios.</p>
          </div>
        </div>
      `);
    }

    // Alerta 4: Exame Inapto
    const examesInaptos = stats.exames.inaptos;
    if (examesInaptos > 0) {
      alertas.push(`
        <div style="padding: 12px; border-left: 4px solid var(--danger); background-color: var(--danger-bg); border-radius: var(--radius); display: flex; gap: 10px; align-items: flex-start;">
          <span style="font-size: 1.2rem; line-height: 1;" aria-hidden="true">🩺</span>
          <div>
            <h4 style="margin: 0; font-size: 0.95rem; color: var(--danger-text); font-weight: bold;">Colaborador Inapto Clinicamente</h4>
            <p style="margin: 4px 0 0 0; font-size: 0.85rem; color: var(--danger-text);">${examesInaptos} colaborador(es) foram classificados como "Inapto" no último exame médico.</p>
          </div>
        </div>
      `);
    }

    if (alertas.length === 0) {
      return '<p style="color: var(--success); font-weight: 500; font-size: 0.95rem; display: flex; align-items: center; gap: 8px;">✔️ Tudo em conformidade! Nenhum alerta de segurança ou saúde ativo.</p>';
    }

    return alertas.join('');
  }

  // ==========================================
  // MÓDULO 2: CADASTRO DE COLABORADORES
  // ==========================================
  renderColaboradores() {
    const colaboradores = this.cache.colaboradores;

    let html = `
      <div class="dashboard-title-area">
        <h2 class="page-title">Cadastro de Colaboradores</h2>
        <button class="btn btn-primary" id="btn-add-colaborador" aria-label="Cadastrar novo colaborador">
          <span>+</span> Novo Colaborador
        </button>
      </div>

      <!-- Barra de Pesquisa -->
      <div class="action-bar">
        <div class="search-box">
          <label for="search-colaborador" class="sr-only">Pesquisar colaborador por nome ou CPF</label>
          <input type="text" id="search-colaborador" class="input-text" placeholder="Buscar por nome ou CPF...">
        </div>
      </div>

      <!-- Tabela de Dados -->
      <div class="table-responsive">
        <table class="data-table" id="table-colaboradores">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Nome</th>
              <th scope="col">CPF</th>
              <th scope="col">Setor</th>
              <th scope="col">Cargo</th>
              <th scope="col">Admissão</th>
              <th scope="col">Status</th>
              <th scope="col" style="text-align: right;">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${colaboradores.length === 0 ? '<tr><td colspan="8">Nenhum colaborador cadastrado.</td></tr>' : 
              colaboradores.map(c => {
                const setor = this.cache.setores.find(s => s.id === c.setorId);
                const cargo = this.cache.cargos.find(car => car.id === c.cargoId);
                const isActive = c.status === 'Ativo';
                return `
                  <tr data-id="${c.id}">
                    <td>${c.id}</td>
                    <td><strong>${c.nome}</strong></td>
                    <td>${c.cpf}</td>
                    <td>${setor ? setor.nome : '<span style="color: var(--danger)">Não Associado</span>'}</td>
                    <td>${cargo ? cargo.nome : '<span style="color: var(--danger)">Não Associado</span>'}</td>
                    <td>${this.formatDate(c.dataAdmissao)}</td>
                    <td>
                      <span class="badge ${isActive ? 'success' : 'danger'}">${c.status}</span>
                    </td>
                    <td style="text-align: right; white-space: nowrap;">
                      <button class="btn btn-secondary btn-sm edit-btn" data-id="${c.id}" aria-label="Editar colaborador ${c.nome}">Editar</button>
                      <button class="btn btn-danger btn-sm delete-btn" data-id="${c.id}" aria-label="Excluir colaborador ${c.nome}">Excluir</button>
                    </td>
                  </tr>
                `;
              }).join('')
            }
          </tbody>
        </table>
      </div>
    `;

    this.dom.dynamicContent.innerHTML = html;

    // Vincula Eventos
    document.getElementById('btn-add-colaborador').addEventListener('click', () => this.formColaboradorModal());
    
    // Ações na Tabela (Editar e Deletar)
    const table = document.getElementById('table-colaboradores');
    table.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;

      if (e.target.classList.contains('edit-btn')) {
        this.formColaboradorModal(id);
      } else if (e.target.classList.contains('delete-btn')) {
        this.confirmDelete('colaboradores', id, 'colaborador');
      }
    });

    // Filtro de Busca Dinâmico
    const search = document.getElementById('search-colaborador');
    search.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const rows = table.querySelectorAll('tbody tr');
      rows.forEach(row => {
        if (row.cells.length < 2) return; // Linha de vazia
        const nome = row.cells[1].textContent.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const cpf = row.cells[2].textContent.replace(/\D/g, '');
        const queryClean = query.replace(/\D/g, '');
        
        const matchesName = nome.includes(query);
        const matchesCpf = queryClean ? cpf.includes(queryClean) : false;

        if (matchesName || matchesCpf || !query) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    });
  }

  // Modal para Criar/Editar Colaborador
  formColaboradorModal(id = null) {
    const isEdit = id !== null;
    const colab = isEdit ? this.cache.colaboradores.find(c => c.id === Number(id)) : null;

    if (this.cache.setores.length === 0 || this.cache.cargos.length === 0) {
      this.showToast('Você precisa cadastrar pelo menos um setor e um cargo antes de gerenciar colaboradores.', 'warning');
      return;
    }

    const optionsSetores = this.cache.setores.map(s => `<option value="${s.id}" ${colab && colab.setorId === s.id ? 'selected' : ''}>${s.nome}</option>`).join('');
    const optionsCargos = this.cache.cargos.map(c => `<option value="${c.id}" ${colab && colab.cargoId === c.id ? 'selected' : ''}>${c.nome}</option>`).join('');

    const bodyHtml = `
      <form id="form-colaborador" class="form-grid">
        <div class="form-group">
          <label for="colab-nome" class="form-label">Nome Completo <span class="required" aria-hidden="true">*</span></label>
          <input type="text" id="colab-nome" class="form-control" value="${colab ? colab.nome : ''}" required aria-required="true">
        </div>
        
        <div class="form-group">
          <label for="colab-cpf" class="form-label">CPF (Apenas números) <span class="required" aria-hidden="true">*</span></label>
          <input type="text" id="colab-cpf" class="form-control" maxlength="11" placeholder="Ex: 12345678901" value="${colab ? colab.cpf.replace(/\D/g, '') : ''}" required aria-required="true">
        </div>

        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="colab-setor" class="form-label">Setor <span class="required" aria-hidden="true">*</span></label>
            <select id="colab-setor" class="form-control" required aria-required="true">
              <option value="">Selecione...</option>
              ${optionsSetores}
            </select>
          </div>
          <div class="form-group">
            <label for="colab-cargo" class="form-label">Cargo <span class="required" aria-hidden="true">*</span></label>
            <select id="colab-cargo" class="form-control" required aria-required="true">
              <option value="">Selecione...</option>
              ${optionsCargos}
            </select>
          </div>
        </div>

        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="colab-admissao" class="form-label">Data de Admissão <span class="required" aria-hidden="true">*</span></label>
            <input type="date" id="colab-admissao" class="form-control" value="${colab ? colab.dataAdmissao : ''}" required aria-required="true">
          </div>
          <div class="form-group">
            <label for="colab-status" class="form-label">Status <span class="required" aria-hidden="true">*</span></label>
            <select id="colab-status" class="form-control" required aria-required="true">
              <option value="Ativo" ${!colab || colab.status === 'Ativo' ? 'selected' : ''}>Ativo</option>
              <option value="Inativo" ${colab && colab.status === 'Inativo' ? 'selected' : ''}>Inativo</option>
            </select>
          </div>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? 'Editar Colaborador' : 'Novo Colaborador',
      bodyHtml,
      async () => {
        const nome = document.getElementById('colab-nome').value.trim();
        const cpf = document.getElementById('colab-cpf').value.trim();
        const setorId = document.getElementById('colab-setor').value;
        const cargoId = document.getElementById('colab-cargo').value;
        const dataAdmissao = document.getElementById('colab-admissao').value;
        const status = document.getElementById('colab-status').value;

        // Validação simples
        if (!nome || !cpf || !setorId || !cargoId || !dataAdmissao) {
          this.showToast('Por favor, preencha todos os campos obrigatórios.', 'warning');
          return false;
        }
        if (cpf.length !== 11 || isNaN(cpf)) {
          this.showToast('CPF inválido. Insira exatamente 11 dígitos numéricos.', 'warning');
          return false;
        }

        const payload = { nome, cpf, setorId, cargoId, dataAdmissao, status };

        try {
          if (isEdit) {
            await this.apiFetch(`colaboradores/${id}`, { method: 'PUT', body: payload });
            this.showToast('Colaborador atualizado com sucesso.', 'success');
          } else {
            await this.apiFetch('colaboradores', { method: 'POST', body: payload });
            this.showToast('Colaborador cadastrado com sucesso.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) {
          return false;
        }
      }
    );
  }

  // ==========================================
  // MÓDULO 3: CADASTRO DE SETORES E CARGOS
  // ==========================================
  renderSetoresCargos() {
    let html = `
      <div class="dashboard-title-area">
        <h2 class="page-title">Setores e Cargos</h2>
      </div>

      <div class="dashboard-sections" style="grid-template-columns: 1fr 1fr;">
        
        <!-- Bloco de Setores -->
        <div class="dashboard-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 1.25rem;">Setores da Empresa</h3>
            <button class="btn btn-primary btn-sm" id="btn-add-setor" aria-label="Cadastrar novo setor">+ Setor</button>
          </div>
          <div class="table-responsive">
            <table class="data-table" id="table-setores">
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Responsável</th>
                  <th scope="col">Localização</th>
                  <th scope="col" style="text-align: right;">Ações</th>
                </tr>
              </thead>
              <tbody>
                ${this.cache.setores.length === 0 ? '<tr><td colspan="4">Nenhum setor cadastrado.</td></tr>' : 
                  this.cache.setores.map(s => `
                    <tr>
                      <td><strong>${s.nome}</strong></td>
                      <td>${s.responsavel}</td>
                      <td>${s.localizacao}</td>
                      <td style="text-align: right;">
                        <button class="btn btn-secondary btn-sm edit-setor-btn" data-id="${s.id}" aria-label="Editar setor ${s.nome}">✏️</button>
                        <button class="btn btn-danger btn-sm delete-setor-btn" data-id="${s.id}" aria-label="Excluir setor ${s.nome}">🗑️</button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Bloco de Cargos -->
        <div class="dashboard-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 1.25rem;">Cargos e Níveis de Risco</h3>
            <button class="btn btn-primary btn-sm" id="btn-add-cargo" aria-label="Cadastrar novo cargo">+ Cargo</button>
          </div>
          <div class="table-responsive">
            <table class="data-table" id="table-cargos">
              <thead>
                <tr>
                  <th scope="col">Cargo</th>
                  <th scope="col">Risco</th>
                  <th scope="col">Descrição</th>
                  <th scope="col" style="text-align: right;">Ações</th>
                </tr>
              </thead>
              <tbody>
                ${this.cache.cargos.length === 0 ? '<tr><td colspan="4">Nenhum cargo cadastrado.</td></tr>' : 
                  this.cache.cargos.map(c => {
                    let badgeColor = 'info';
                    if (c.nivelRisco === 'Alto') badgeColor = 'danger';
                    else if (c.nivelRisco === 'Médio') badgeColor = 'warning';
                    return `
                      <tr>
                        <td><strong>${c.nome}</strong></td>
                        <td><span class="badge ${badgeColor}">${c.nivelRisco}</span></td>
                        <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${c.descricao || '-'}</td>
                        <td style="text-align: right;">
                          <button class="btn btn-secondary btn-sm edit-cargo-btn" data-id="${c.id}" aria-label="Editar cargo ${c.nome}">✏️</button>
                          <button class="btn btn-danger btn-sm delete-cargo-btn" data-id="${c.id}" aria-label="Excluir cargo ${c.nome}">🗑️</button>
                        </td>
                      </tr>
                    `;
                  }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;

    this.dom.dynamicContent.innerHTML = html;

    // Eventos Setor
    document.getElementById('btn-add-setor').addEventListener('click', () => this.formSetorModal());
    const tableSetores = document.getElementById('table-setores');
    tableSetores.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-setor-btn')) {
        this.formSetorModal(id);
      } else if (e.target.classList.contains('delete-setor-btn')) {
        this.confirmDelete('setores', id, 'setor');
      }
    });

    // Eventos Cargo
    document.getElementById('btn-add-cargo').addEventListener('click', () => this.formCargoModal());
    const tableCargos = document.getElementById('table-cargos');
    tableCargos.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-cargo-btn')) {
        this.formCargoModal(id);
      } else if (e.target.classList.contains('delete-cargo-btn')) {
        this.confirmDelete('cargos', id, 'cargo');
      }
    });
  }

  formSetorModal(id = null) {
    const isEdit = id !== null;
    const setor = isEdit ? this.cache.setores.find(s => s.id === Number(id)) : null;

    const bodyHtml = `
      <form id="form-setor" class="form-grid">
        <div class="form-group">
          <label for="setor-nome" class="form-label">Nome do Setor <span class="required">*</span></label>
          <input type="text" id="setor-nome" class="form-control" value="${setor ? setor.nome : ''}" required>
        </div>
        <div class="form-group">
          <label for="setor-resp" class="form-label">Responsável do Setor <span class="required">*</span></label>
          <input type="text" id="setor-resp" class="form-control" value="${setor ? setor.responsavel : ''}" required>
        </div>
        <div class="form-group">
          <label for="setor-local" class="form-label">Localização (Prédio/Galpão) <span class="required">*</span></label>
          <input type="text" id="setor-local" class="form-control" value="${setor ? setor.localizacao : ''}" required>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? 'Editar Setor' : 'Novo Setor',
      bodyHtml,
      async () => {
        const nome = document.getElementById('setor-nome').value.trim();
        const responsavel = document.getElementById('setor-resp').value.trim();
        const localizacao = document.getElementById('setor-local').value.trim();

        if (!nome || !responsavel || !localizacao) {
          this.showToast('Por favor, preencha todos os campos.', 'warning');
          return false;
        }

        const payload = { nome, responsavel, localizacao };

        try {
          if (isEdit) {
            await this.apiFetch(`setores/${id}`, { method: 'PUT', body: payload });
            this.showToast('Setor atualizado.', 'success');
          } else {
            await this.apiFetch('setores', { method: 'POST', body: payload });
            this.showToast('Setor cadastrado.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  formCargoModal(id = null) {
    const isEdit = id !== null;
    const cargo = isEdit ? this.cache.cargos.find(c => c.id === Number(id)) : null;

    const bodyHtml = `
      <form id="form-cargo" class="form-grid">
        <div class="form-group">
          <label for="cargo-nome" class="form-label">Nome do Cargo <span class="required">*</span></label>
          <input type="text" id="cargo-nome" class="form-control" value="${cargo ? cargo.nome : ''}" required>
        </div>
        <div class="form-group">
          <label for="cargo-risco" class="form-label">Nível de Risco Ocupacional <span class="required">*</span></label>
          <select id="cargo-risco" class="form-control" required>
            <option value="Baixo" ${cargo && cargo.nivelRisco === 'Baixo' ? 'selected' : ''}>Baixo</option>
            <option value="Médio" ${cargo && cargo.nivelRisco === 'Médio' ? 'selected' : ''}>Médio</option>
            <option value="Alto" ${cargo && cargo.nivelRisco === 'Alto' ? 'selected' : ''}>Alto</option>
          </select>
        </div>
        <div class="form-group">
          <label for="cargo-desc" class="form-label">Descrição das Atividades</label>
          <textarea id="cargo-desc" class="form-control" rows="3">${cargo ? cargo.descricao : ''}</textarea>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? 'Editar Cargo' : 'Novo Cargo',
      bodyHtml,
      async () => {
        const nome = document.getElementById('cargo-nome').value.trim();
        const nivelRisco = document.getElementById('cargo-risco').value;
        const descricao = document.getElementById('cargo-desc').value.trim();

        if (!nome || !nivelRisco) {
          this.showToast('Por favor, preencha todos os campos obrigatórios.', 'warning');
          return false;
        }

        const payload = { nome, nivelRisco, descricao };

        try {
          if (isEdit) {
            await this.apiFetch(`cargos/${id}`, { method: 'PUT', body: payload });
            this.showToast('Cargo atualizado.', 'success');
          } else {
            await this.apiFetch('cargos', { method: 'POST', body: payload });
            this.showToast('Cargo cadastrado.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  // ==========================================
  // MÓDULO 4: CONTROLE E ENTREGA DE EPIS
  // ==========================================
  renderEpis() {
    let html = `
      <div class="dashboard-title-area">
        <h2 class="page-title">Equipamentos de Proteção Individual (EPI)</h2>
      </div>

      <div class="dashboard-sections" style="grid-template-columns: 1fr 1fr;">
        
        <!-- Bloco de Inventário de EPIs -->
        <div class="dashboard-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 1.25rem;">Estoque de EPIs</h3>
            <button class="btn btn-primary btn-sm" id="btn-add-epi" aria-label="Cadastrar novo EPI para o estoque">+ Novo EPI</button>
          </div>
          <div class="table-responsive">
            <table class="data-table" id="table-epis">
              <thead>
                <tr>
                  <th scope="col">EPI / CA</th>
                  <th scope="col">Estoque</th>
                  <th scope="col">Validade CA</th>
                  <th scope="col" style="text-align: right;">Ações</th>
                </tr>
              </thead>
              <tbody>
                ${this.cache.epis.length === 0 ? '<tr><td colspan="4">Nenhum EPI cadastrado.</td></tr>' : 
                  this.cache.epis.map(e => {
                    const dataAtual = new Date();
                    const isVencido = new Date(e.validadeCA) < dataAtual;
                    return `
                      <tr>
                        <td>
                          <strong>${e.nome}</strong><br>
                          <span style="font-size: 0.8rem; color: var(--text-light)">CA: ${e.certificadoAprovacao}</span>
                        </td>
                        <td>
                          <span class="badge ${e.quantidadeEstoque > 10 ? 'success' : 'warning'}" style="min-width: 45px; text-align: center;">
                            ${e.quantidadeEstoque} un
                          </span>
                        </td>
                        <td>
                          <span class="badge ${isVencido ? 'danger' : 'info'}">${this.formatDate(e.validadeCA)}</span>
                        </td>
                        <td style="text-align: right;">
                          <button class="btn btn-secondary btn-sm edit-epi-btn" data-id="${e.id}" aria-label="Editar EPI ${e.nome}">✏️</button>
                          <button class="btn btn-danger btn-sm delete-epi-btn" data-id="${e.id}" aria-label="Excluir EPI ${e.nome}">🗑️</button>
                        </td>
                      </tr>
                    `;
                  }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Bloco de Entregas Realizadas -->
        <div class="dashboard-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 1.25rem;">Ficha de Entregas</h3>
            <button class="btn btn-primary btn-sm" id="btn-add-entrega" aria-label="Registrar nova entrega de EPI">+ Registrar Entrega</button>
          </div>
          <div class="table-responsive">
            <table class="data-table" id="table-entregas-epi">
              <thead>
                <tr>
                  <th scope="col">Colaborador</th>
                  <th scope="col">EPI Entregue</th>
                  <th scope="col">Data</th>
                  <th scope="col">Status</th>
                  <th scope="col" style="text-align: right;">Ações</th>
                </tr>
              </thead>
              <tbody>
                ${this.cache.entregasEpi.length === 0 ? '<tr><td colspan="5">Nenhuma entrega de EPI registrada.</td></tr>' : 
                  this.cache.entregasEpi.map(ent => {
                    const colab = this.cache.colaboradores.find(c => c.id === ent.colaboradorId);
                    const epi = this.cache.epis.find(e => e.id === ent.epiId);
                    
                    let statusColor = 'info';
                    if (ent.status === 'Devolvido') statusColor = 'success';
                    else if (ent.status === 'Expirado') statusColor = 'danger';

                    return `
                      <tr>
                        <td><strong>${colab ? colab.nome : 'Ex-colaborador'}</strong></td>
                        <td>${epi ? epi.nome : 'EPI Excluído'}</td>
                        <td>${this.formatDate(ent.dataEntrega)}</td>
                        <td><span class="badge ${statusColor}">${ent.status}</span></td>
                        <td style="text-align: right; white-space: nowrap;">
                          ${ent.status === 'Entregue' || ent.status === 'Expirado' ? 
                            `<button class="btn btn-secondary btn-sm dev-entrega-btn" data-id="${ent.id}" aria-label="Registrar devolução do EPI">Devolver</button>` : 
                            `<span style="font-size: 0.8rem; color: var(--text-muted)">Devolvido em ${this.formatDate(ent.dataDevolucao)}</span>`
                          }
                          <button class="btn btn-danger btn-sm delete-entrega-btn" data-id="${ent.id}" aria-label="Excluir registro de entrega">🗑️</button>
                        </td>
                      </tr>
                    `;
                  }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;

    this.dom.dynamicContent.innerHTML = html;

    // Eventos Inventário
    document.getElementById('btn-add-epi').addEventListener('click', () => this.formEpiModal());
    const tableEpis = document.getElementById('table-epis');
    tableEpis.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-epi-btn')) {
        this.formEpiModal(id);
      } else if (e.target.classList.contains('delete-epi-btn')) {
        this.confirmDelete('epis', id, 'EPI');
      }
    });

    // Eventos Entrega
    document.getElementById('btn-add-entrega').addEventListener('click', () => this.formEntregaEpiModal());
    const tableEntregas = document.getElementById('table-entregas-epi');
    tableEntregas.addEventListener('click', async (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('dev-entrega-btn')) {
        try {
          await this.apiFetch(`entregas-epi/${id}`, {
            method: 'PUT',
            body: { status: 'Devolvido', dataDevolucao: new Date().toISOString().split('T')[0] }
          });
          this.showToast('Devolução registrada. Estoque recomposto.', 'success');
          this.renderActiveTab();
        } catch (err) {}
      } else if (e.target.classList.contains('delete-entrega-btn')) {
        this.confirmDelete('entregas-epi', id, 'entrega de EPI');
      }
    });
  }

  formEpiModal(id = null) {
    const isEdit = id !== null;
    const epi = isEdit ? this.cache.epis.find(e => e.id === Number(id)) : null;

    const bodyHtml = `
      <form id="form-epi" class="form-grid">
        <div class="form-group">
          <label for="epi-nome" class="form-label">Nome do Equipamento <span class="required">*</span></label>
          <input type="text" id="epi-nome" class="form-control" value="${epi ? epi.nome : ''}" required>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="epi-ca" class="form-label">Número do C.A. (Certificado) <span class="required">*</span></label>
            <input type="text" id="epi-ca" class="form-control" value="${epi ? epi.certificadoAprovacao : ''}" required>
          </div>
          <div class="form-group">
            <label for="epi-val" class="form-label">Validade do C.A. <span class="required">*</span></label>
            <input type="date" id="epi-val" class="form-control" value="${epi ? epi.validadeCA : ''}" required>
          </div>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="epi-est" class="form-label">Quantidade Inicial em Estoque <span class="required">*</span></label>
            <input type="number" id="epi-est" class="form-control" min="0" value="${epi ? epi.quantidadeEstoque : '0'}" required>
          </div>
          <div class="form-group">
            <label for="epi-desc" class="form-label">Instruções de Uso / Descrição</label>
            <input type="text" id="epi-desc" class="form-control" value="${epi ? epi.descricao : ''}">
          </div>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? 'Editar Equipamento (EPI)' : 'Novo EPI em Estoque',
      bodyHtml,
      async () => {
        const nome = document.getElementById('epi-nome').value.trim();
        const certificadoAprovacao = document.getElementById('epi-ca').value.trim();
        const validadeCA = document.getElementById('epi-val').value;
        const quantidadeEstoque = document.getElementById('epi-est').value;
        const descricao = document.getElementById('epi-desc').value.trim();

        if (!nome || !certificadoAprovacao || !validadeCA || quantidadeEstoque === '') {
          this.showToast('Preencha todos os campos obrigatórios.', 'warning');
          return false;
        }

        const payload = { nome, certificadoAprovacao, validadeCA, quantidadeEstoque, descricao };

        try {
          if (isEdit) {
            await this.apiFetch(`epis/${id}`, { method: 'PUT', body: payload });
            this.showToast('EPI atualizado com sucesso.', 'success');
          } else {
            await this.apiFetch('epis', { method: 'POST', body: payload });
            this.showToast('EPI cadastrado no estoque.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  formEntregaEpiModal() {
    const ativos = this.cache.colaboradores.filter(c => c.status === 'Ativo');
    const emEstoque = this.cache.epis.filter(e => e.quantidadeEstoque > 0);

    if (ativos.length === 0) {
      this.showToast('Cadastre e ative colaboradores antes de registrar entregas.', 'warning');
      return;
    }
    if (emEstoque.length === 0) {
      this.showToast('Não há EPIs com estoque disponível para entrega.', 'warning');
      return;
    }

    const optionsColab = ativos.map(c => `<option value="${c.id}">${c.nome} (CPF: ${c.cpf})</option>`).join('');
    const optionsEpi = emEstoque.map(e => `<option value="${e.id}">${e.nome} (Disponível: ${e.quantidadeEstoque} un - CA: ${e.certificadoAprovacao})</option>`).join('');

    const bodyHtml = `
      <form id="form-entrega" class="form-grid">
        <div class="form-group">
          <label for="ent-colab" class="form-label">Colaborador Destinatário <span class="required">*</span></label>
          <select id="ent-colab" class="form-control" required>
            <option value="">Selecione...</option>
            ${optionsColab}
          </select>
        </div>
        <div class="form-group">
          <label for="ent-epi" class="form-label">EPI a ser Entregue <span class="required">*</span></label>
          <select id="ent-epi" class="form-control" required>
            <option value="">Selecione...</option>
            ${optionsEpi}
          </select>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="ent-qtd" class="form-label">Quantidade <span class="required">*</span></label>
            <input type="number" id="ent-qtd" class="form-control" min="1" value="1" required>
          </div>
          <div class="form-group">
            <label for="ent-val" class="form-label">Validade de Uso (dias) <span class="required">*</span></label>
            <input type="number" id="ent-val" class="form-control" min="1" value="180" required>
          </div>
        </div>
        <div class="form-group">
          <label for="ent-data" class="form-label">Data da Entrega <span class="required">*</span></label>
          <input type="date" id="ent-data" class="form-control" value="${new Date().toISOString().split('T')[0]}" required>
        </div>
      </form>
    `;

    this.showModal(
      'Registrar Entrega de EPI',
      bodyHtml,
      async () => {
        const colaboradorId = document.getElementById('ent-colab').value;
        const epiId = document.getElementById('ent-epi').value;
        const quantidade = document.getElementById('ent-qtd').value;
        const validadeUsoDias = document.getElementById('ent-val').value;
        const dataEntrega = document.getElementById('ent-data').value;

        if (!colaboradorId || !epiId || !quantidade || !validadeUsoDias || !dataEntrega) {
          this.showToast('Preencha todos os campos.', 'warning');
          return false;
        }

        const payload = { colaboradorId, epiId, quantidade, validadeUsoDias, dataEntrega, status: 'Entregue' };

        try {
          await this.apiFetch('entregas-epi', { method: 'POST', body: payload });
          this.showToast('EPI entregue e registrado com sucesso.', 'success');
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  // ==========================================
  // MÓDULO 5: REGISTRO DE ACIDENTES
  // ==========================================
  renderAcidentes() {
    const acidentes = this.cache.acidentes;

    let html = `
      <div class="dashboard-title-area">
        <h2 class="page-title">Registro de Acidentes de Trabalho</h2>
        <button class="btn btn-primary" id="btn-add-acidente" aria-label="Registrar novo acidente de trabalho">
          <span>🚨</span> Novo Registro
        </button>
      </div>

      <div class="table-responsive">
        <table class="data-table" id="table-acidentes">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Colaborador Acometido</th>
              <th scope="col">Setor da Ocorrência</th>
              <th scope="col">Data Ocorrência</th>
              <th scope="col">Gravidade</th>
              <th scope="col">Descrição Sucinta</th>
              <th scope="col" style="text-align: right;">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${acidentes.length === 0 ? '<tr><td colspan="7">Nenhum registro de acidente de trabalho efetuado.</td></tr>' : 
              acidentes.map(a => {
                const colab = this.cache.colaboradores.find(c => c.id === a.colaboradorId);
                const setor = this.cache.setores.find(s => s.id === a.setorId);
                
                let gravBadge = 'info';
                if (a.gravidade === 'Grave') gravBadge = 'danger';
                else if (a.gravidade === 'Moderada') gravBadge = 'warning';

                return `
                  <tr data-id="${a.id}">
                    <td>${a.id}</td>
                    <td><strong>${colab ? colab.nome : 'Colaborador não cadastrado'}</strong></td>
                    <td>${setor ? setor.nome : 'Setor Não Cadastrado'}</td>
                    <td>${this.formatDate(a.dataOcorrencia)}</td>
                    <td><span class="badge ${gravBadge}">${a.gravidade}</span></td>
                    <td style="max-width: 250px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${a.descricao}</td>
                    <td style="text-align: right; white-space: nowrap;">
                      <button class="btn btn-secondary btn-sm edit-btn" data-id="${a.id}" aria-label="Ver ou Editar detalhes do acidente">Editar/Ver</button>
                      <button class="btn btn-danger btn-sm delete-btn" data-id="${a.id}" aria-label="Remover registro de acidente">Excluir</button>
                    </td>
                  </tr>
                `;
              }).join('')
            }
          </tbody>
        </table>
      </div>
    `;

    this.dom.dynamicContent.innerHTML = html;

    document.getElementById('btn-add-acidente').addEventListener('click', () => this.formAcidenteModal());
    
    const table = document.getElementById('table-acidentes');
    table.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-btn')) {
        this.formAcidenteModal(id);
      } else if (e.target.classList.contains('delete-btn')) {
        this.confirmDelete('acidentes', id, 'registro de acidente');
      }
    });
  }

  formAcidenteModal(id = null) {
    const isEdit = id !== null;
    const ac = isEdit ? this.cache.acidentes.find(a => a.id === Number(id)) : null;

    if (this.cache.colaboradores.length === 0) {
      this.showToast('Cadastre colaboradores antes de registrar ocorrências de acidentes.', 'warning');
      return;
    }

    const optionsColab = this.cache.colaboradores.map(c => `<option value="${c.id}" ${ac && ac.colaboradorId === c.id ? 'selected' : ''}>${c.nome} (CPF: ${c.cpf})</option>`).join('');
    const optionsSetores = this.cache.setores.map(s => `<option value="${s.id}" ${ac && ac.setorId === s.id ? 'selected' : ''}>${s.nome} - Responsável: ${s.responsavel}</option>`).join('');

    const bodyHtml = `
      <form id="form-acidente" class="form-grid">
        <div class="form-group">
          <label for="ac-colab" class="form-label">Colaborador Acidentado <span class="required">*</span></label>
          <select id="ac-colab" class="form-control" required>
            <option value="">Selecione...</option>
            ${optionsColab}
          </select>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="ac-setor" class="form-label">Setor do Ocorrido <span class="required">*</span></label>
            <select id="ac-setor" class="form-control" required>
              <option value="">Selecione...</option>
              ${optionsSetores}
            </select>
          </div>
          <div class="form-group">
            <label for="ac-grav" class="form-label">Gravidade do Acidente <span class="required">*</span></label>
            <select id="ac-grav" class="form-control" required>
              <option value="Leve" ${ac && ac.gravidade === 'Leve' ? 'selected' : ''}>Leve</option>
              <option value="Moderada" ${ac && ac.gravidade === 'Moderada' ? 'selected' : ''}>Moderada</option>
              <option value="Grave" ${ac && ac.gravidade === 'Grave' ? 'selected' : ''}>Grave</option>
            </select>
          </div>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="ac-data" class="form-label">Data e Hora do Ocorrido <span class="required">*</span></label>
            <input type="date" id="ac-data" class="form-control" value="${ac ? ac.dataOcorrencia : new Date().toISOString().split('T')[0]}" required>
          </div>
        </div>
        <div class="form-group">
          <label for="ac-desc" class="form-label">Descrição dos Fatos (O que aconteceu?) <span class="required">*</span></label>
          <textarea id="ac-desc" class="form-control" rows="3" required placeholder="Relate o ocorrido com o máximo de detalhes possível...">${ac ? ac.descricao : ''}</textarea>
        </div>
        <div class="form-group">
          <label for="ac-prov" class="form-label">Providências Tomadas Imediatamente</label>
          <textarea id="ac-prov" class="form-control" rows="2" placeholder="Ex: Encaminhado ao ambulatório, bloqueio de máquina, DDS, CAT aberta...">${ac ? ac.providenciasTomadas : ''}</textarea>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? `Registro de Acidente #${id}` : 'Registrar Novo Acidente de Trabalho',
      bodyHtml,
      async () => {
        const colaboradorId = document.getElementById('ac-colab').value;
        const setorId = document.getElementById('ac-setor').value;
        const gravidade = document.getElementById('ac-grav').value;
        const dataOcorrencia = document.getElementById('ac-data').value;
        const descricao = document.getElementById('ac-desc').value.trim();
        const providenciasTomadas = document.getElementById('ac-prov').value.trim();

        if (!colaboradorId || !setorId || !gravidade || !dataOcorrencia || !descricao) {
          this.showToast('Preencha todos os campos obrigatórios (*).', 'warning');
          return false;
        }

        const payload = { colaboradorId, setorId, gravidade, dataOcorrencia, descricao, providenciasTomadas };

        try {
          if (isEdit) {
            await this.apiFetch(`acidentes/${id}`, { method: 'PUT', body: payload });
            this.showToast('Registro de acidente atualizado.', 'success');
          } else {
            await this.apiFetch('acidentes', { method: 'POST', body: payload });
            this.showToast('Acidente de trabalho registrado no histórico corporativo.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  // ==========================================
  // MÓDULO 6: EXAMES MÉDICOS
  // ==========================================
  renderExames() {
    const exames = this.cache.examesMedicos;

    let html = `
      <div class="dashboard-title-area">
        <h2 class="page-title">Histórico de Exames Médicos Ocupacionais</h2>
        <button class="btn btn-primary" id="btn-add-exame" aria-label="Registrar novo exame médico ocupacional">
          <span>🩺</span> Novo Exame
        </button>
      </div>

      <div class="table-responsive">
        <table class="data-table" id="table-exames">
          <thead>
            <tr>
              <th scope="col">Colaborador</th>
              <th scope="col">Tipo de Exame</th>
              <th scope="col">Data Realização</th>
              <th scope="col">Resultado Clínico</th>
              <th scope="col">Observações Médicas</th>
              <th scope="col" style="text-align: right;">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${exames.length === 0 ? '<tr><td colspan="6">Nenhum exame médico ocupacional registrado.</td></tr>' : 
              exames.map(ex => {
                const colab = this.cache.colaboradores.find(c => c.id === ex.colaboradorId);
                const isApto = ex.resultado === 'Apto';
                return `
                  <tr data-id="${ex.id}">
                    <td><strong>${colab ? colab.nome : 'Colaborador Excluído'}</strong></td>
                    <td>${ex.tipoExame}</td>
                    <td>${this.formatDate(ex.dataRealizacao)}</td>
                    <td><span class="badge ${isApto ? 'success' : 'danger'}">${ex.resultado}</span></td>
                    <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${ex.observacoes || '-'}</td>
                    <td style="text-align: right; white-space: nowrap;">
                      <button class="btn btn-secondary btn-sm edit-btn" data-id="${ex.id}" aria-label="Editar registro de exame">Editar</button>
                      <button class="btn btn-danger btn-sm delete-btn" data-id="${ex.id}" aria-label="Excluir registro de exame">Excluir</button>
                    </td>
                  </tr>
                `;
              }).join('')
            }
          </tbody>
        </table>
      </div>
    `;

    this.dom.dynamicContent.innerHTML = html;

    document.getElementById('btn-add-exame').addEventListener('click', () => this.formExameModal());
    
    const table = document.getElementById('table-exames');
    table.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-btn')) {
        this.formExameModal(id);
      } else if (e.target.classList.contains('delete-btn')) {
        this.confirmDelete('exames', id, 'registro de exame');
      }
    });
  }

  formExameModal(id = null) {
    const isEdit = id !== null;
    const ex = isEdit ? this.cache.examesMedicos.find(e => e.id === Number(id)) : null;

    if (this.cache.colaboradores.length === 0) {
      this.showToast('Cadastre colaboradores antes de registrar exames médicos.', 'warning');
      return;
    }

    const optionsColab = this.cache.colaboradores.map(c => `<option value="${c.id}" ${ex && ex.colaboradorId === c.id ? 'selected' : ''}>${c.nome}</option>`).join('');

    const bodyHtml = `
      <form id="form-exame" class="form-grid">
        <div class="form-group">
          <label for="ex-colab" class="form-label">Colaborador Avaliado <span class="required">*</span></label>
          <select id="ex-colab" class="form-control" required>
            <option value="">Selecione...</option>
            ${optionsColab}
          </select>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="ex-tipo" class="form-label">Tipo de Exame Clínico <span class="required">*</span></label>
            <select id="ex-tipo" class="form-control" required>
              <option value="Admissional" ${ex && ex.tipoExame === 'Admissional' ? 'selected' : ''}>Admissional</option>
              <option value="Periódico" ${ex && ex.tipoExame === 'Periódico' ? 'selected' : ''}>Periódico</option>
              <option value="Demissional" ${ex && ex.tipoExame === 'Demissional' ? 'selected' : ''}>Demissional</option>
              <option value="Retorno ao Trabalho" ${ex && ex.tipoExame === 'Retorno ao Trabalho' ? 'selected' : ''}>Retorno ao Trabalho</option>
            </select>
          </div>
          <div class="form-group">
            <label for="ex-res" class="form-label">Resultado da Avaliação <span class="required">*</span></label>
            <select id="ex-res" class="form-control" required>
              <option value="Apto" ${ex && ex.resultado === 'Apto' ? 'selected' : ''}>Apto</option>
              <option value="Inapto" ${ex && ex.resultado === 'Inapto' ? 'selected' : ''}>Inapto</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="ex-data" class="form-label">Data de Realização do Exame <span class="required">*</span></label>
          <input type="date" id="ex-data" class="form-control" value="${ex ? ex.dataRealizacao : new Date().toISOString().split('T')[0]}" required>
        </div>
        <div class="form-group">
          <label for="ex-obs" class="form-label">Observações Médicas do ASO (Atestado Saúde Ocupacional)</label>
          <textarea id="ex-obs" class="form-control" rows="3" placeholder="Restrições de atividades, observações de ruído, pressão, etc...">${ex ? ex.observacoes : ''}</textarea>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? `Editar Exame Clínico #${id}` : 'Registrar Exame Clínico (ASO)',
      bodyHtml,
      async () => {
        const colaboradorId = document.getElementById('ex-colab').value;
        const tipoExame = document.getElementById('ex-tipo').value;
        const resultado = document.getElementById('ex-res').value;
        const dataRealizacao = document.getElementById('ex-data').value;
        const observacoes = document.getElementById('ex-obs').value.trim();

        if (!colaboradorId || !tipoExame || !resultado || !dataRealizacao) {
          this.showToast('Preencha todos os campos obrigatórios (*).', 'warning');
          return false;
        }

        const payload = { colaboradorId, tipoExame, resultado, dataRealizacao, observacoes };

        try {
          if (isEdit) {
            await this.apiFetch(`exames/${id}`, { method: 'PUT', body: payload });
            this.showToast('Ficha de exame atualizada.', 'success');
          } else {
            await this.apiFetch('exames', { method: 'POST', body: payload });
            this.showToast('Ficha de exame ocupacional salva.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  // ==========================================
  // MÓDULO 7: TREINAMENTOS OBRIGATÓRIOS
  // ==========================================
  renderTreinamentos() {
    let html = `
      <div class="dashboard-title-area">
        <h2 class="page-title">Treinamentos Obrigatórios (Normas Regulamentadoras)</h2>
      </div>

      <div class="dashboard-sections" style="grid-template-columns: 1fr 1fr;">
        
        <!-- Bloco de Cursos de Treinamento -->
        <div class="dashboard-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 1.25rem;">Cursos & Certificações</h3>
            <button class="btn btn-primary btn-sm" id="btn-add-treino" aria-label="Criar novo curso de NR">+ Novo Curso</button>
          </div>
          <div class="table-responsive">
            <table class="data-table" id="table-treinos">
              <thead>
                <tr>
                  <th scope="col">NR / Curso</th>
                  <th scope="col">Carga Horária</th>
                  <th scope="col">Validade</th>
                  <th scope="col" style="text-align: right;">Ações</th>
                </tr>
              </thead>
              <tbody>
                ${this.cache.treinamentos.length === 0 ? '<tr><td colspan="4">Nenhum treinamento de NR cadastrado.</td></tr>' : 
                  this.cache.treinamentos.map(t => `
                    <tr>
                      <td>
                        <strong>${t.nome}</strong><br>
                        <span style="font-size: 0.8rem; color: var(--text-light)">${t.descricao || 'Sem descrição.'}</span>
                      </td>
                      <td>${t.cargaHoraria}h</td>
                      <td>${t.validadeMeses} meses</td>
                      <td style="text-align: right;">
                        <button class="btn btn-secondary btn-sm edit-treino-btn" data-id="${t.id}" aria-label="Editar curso">✏️</button>
                        <button class="btn btn-danger btn-sm delete-treino-btn" data-id="${t.id}" aria-label="Excluir curso">🗑️</button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Bloco de Grade de Colaboradores e Status (Participação) -->
        <div class="dashboard-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 1.25rem;">Participação dos Colaboradores</h3>
            <button class="btn btn-primary btn-sm" id="btn-add-participacao" aria-label="Lançar participação ou agendar treinamento">+ Lançar Status</button>
          </div>
          <div class="table-responsive">
            <table class="data-table" id="table-participacoes">
              <thead>
                <tr>
                  <th scope="col">Colaborador</th>
                  <th scope="col">Treinamento (NR)</th>
                  <th scope="col">Realização</th>
                  <th scope="col">Avaliação</th>
                  <th scope="col" style="text-align: right;">Ações</th>
                </tr>
              </thead>
              <tbody>
                ${this.cache.participacoesTreinamentos.length === 0 ? '<tr><td colspan="5">Nenhum registro de participação de colaborador lançado.</td></tr>' : 
                  this.cache.participacoesTreinamentos.map(p => {
                    const colab = this.cache.colaboradores.find(c => c.id === p.colaboradorId);
                    const treino = this.cache.treinamentos.find(t => t.id === p.treinamentoId);
                    
                    let badgeColor = 'info';
                    if (p.status === 'Aprovado') badgeColor = 'success';
                    else if (p.status === 'Reprovado') badgeColor = 'danger';

                    return `
                      <tr>
                        <td><strong>${colab ? colab.nome : 'Colaborador Excluído'}</strong></td>
                        <td>${treino ? treino.nome.split(' - ')[0] : 'Curso Excluído'}</td>
                        <td>${this.formatDate(p.dataRealizacao)}</td>
                        <td><span class="badge ${badgeColor}">${p.status}</span></td>
                        <td style="text-align: right; white-space: nowrap;">
                          <button class="btn btn-secondary btn-sm edit-part-btn" data-id="${p.id}" aria-label="Editar status da participação">Lançar Nota</button>
                          <button class="btn btn-danger btn-sm delete-part-btn" data-id="${p.id}" aria-label="Excluir registro de participação">🗑️</button>
                        </td>
                      </tr>
                    `;
                  }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;

    this.dom.dynamicContent.innerHTML = html;

    // Eventos Curso
    document.getElementById('btn-add-treino').addEventListener('click', () => this.formTreinamentoModal());
    const tableTreinos = document.getElementById('table-treinos');
    tableTreinos.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-treino-btn')) {
        this.formTreinamentoModal(id);
      } else if (e.target.classList.contains('delete-treino-btn')) {
        this.confirmDelete('treinamentos', id, 'curso de treinamento');
      }
    });

    // Eventos Participação
    document.getElementById('btn-add-participacao').addEventListener('click', () => this.formParticipacaoModal());
    const tableParts = document.getElementById('table-participacoes');
    tableParts.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-part-btn')) {
        this.formParticipacaoModal(id);
      } else if (e.target.classList.contains('delete-part-btn')) {
        this.confirmDelete('participacoes', id, 'lançamento de treinamento');
      }
    });
  }

  formTreinamentoModal(id = null) {
    const isEdit = id !== null;
    const tr = isEdit ? this.cache.treinamentos.find(t => t.id === Number(id)) : null;

    const bodyHtml = `
      <form id="form-treino" class="form-grid">
        <div class="form-group">
          <label for="tr-nome" class="form-label">Identificação / Nome do Treinamento <span class="required">*</span></label>
          <input type="text" id="tr-nome" class="form-control" placeholder="Ex: NR 35 - Segurança no Trabalho em Altura" value="${tr ? tr.nome : ''}" required>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="tr-carga" class="form-label">Carga Horária (Horas) <span class="required">*</span></label>
            <input type="number" id="tr-carga" class="form-control" min="1" value="${tr ? tr.cargaHoraria : '8'}" required>
          </div>
          <div class="form-group">
            <label for="tr-val" class="form-label">Periodicidade / Validade (Meses) <span class="required">*</span></label>
            <input type="number" id="tr-val" class="form-control" min="1" value="${tr ? tr.validadeMeses : '12'}" required>
          </div>
        </div>
        <div class="form-group">
          <label for="tr-desc" class="form-label">Conteúdo Programático Resumido</label>
          <textarea id="tr-desc" class="form-control" rows="3">${tr ? tr.descricao : ''}</textarea>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? 'Editar Detalhes do Treinamento' : 'Novo Curso Obrigatório (Norma Regulamentadora)',
      bodyHtml,
      async () => {
        const nome = document.getElementById('tr-nome').value.trim();
        const cargaHoraria = document.getElementById('tr-carga').value;
        const validadeMeses = document.getElementById('tr-val').value;
        const descricao = document.getElementById('tr-desc').value.trim();

        if (!nome || !cargaHoraria || !validadeMeses) {
          this.showToast('Por favor, preencha todos os campos obrigatórios.', 'warning');
          return false;
        }

        const payload = { nome, cargaHoraria, validadeMeses, descricao };

        try {
          if (isEdit) {
            await this.apiFetch(`treinamentos/${id}`, { method: 'PUT', body: payload });
            this.showToast('Curso atualizado.', 'success');
          } else {
            await this.apiFetch('treinamentos', { method: 'POST', body: payload });
            this.showToast('Curso de NR cadastrado com sucesso.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  formParticipacaoModal(id = null) {
    const isEdit = id !== null;
    const part = isEdit ? this.cache.participacoesTreinamentos.find(p => p.id === Number(id)) : null;

    if (this.cache.colaboradores.length === 0 || this.cache.treinamentos.length === 0) {
      this.showToast('Cadastre colaboradores e cursos de NR antes de lançar participações.', 'warning');
      return;
    }

    const optionsColab = this.cache.colaboradores.map(c => `<option value="${c.id}" ${part && part.colaboradorId === c.id ? 'selected' : ''}>${c.nome}</option>`).join('');
    const optionsCursos = this.cache.treinamentos.map(t => `<option value="${t.id}" ${part && part.treinamentoId === t.id ? 'selected' : ''}>${t.nome}</option>`).join('');

    const bodyHtml = `
      <form id="form-part" class="form-grid">
        <div class="form-group">
          <label for="part-colab" class="form-label">Colaborador Participante <span class="required">*</span></label>
          <select id="part-colab" class="form-control" required ${isEdit ? 'disabled' : ''}>
            <option value="">Selecione...</option>
            ${optionsColab}
          </select>
        </div>
        <div class="form-group">
          <label for="part-treino" class="form-label">Treinamento Aplicado <span class="required">*</span></label>
          <select id="part-treino" class="form-control" required ${isEdit ? 'disabled' : ''}>
            <option value="">Selecione...</option>
            ${optionsCursos}
          </select>
        </div>
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="part-data" class="form-label">Data de Realização <span class="required">*</span></label>
            <input type="date" id="part-data" class="form-control" value="${part ? part.dataRealizacao : new Date().toISOString().split('T')[0]}" required>
          </div>
          <div class="form-group">
            <label for="part-status" class="form-label">Status da Avaliação <span class="required">*</span></label>
            <select id="part-status" class="form-control" required>
              <option value="Aprovado" ${part && part.status === 'Aprovado' ? 'selected' : ''}>Aprovado (Certificado Emitido)</option>
              <option value="Reprovado" ${part && part.status === 'Reprovado' ? 'selected' : ''}>Reprovado (Refazer)</option>
              <option value="Pendente" ${!part || part.status === 'Pendente' ? 'selected' : ''}>Agendado / Pendente</option>
            </select>
          </div>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? 'Lançar Nota de Avaliação' : 'Registrar Participação em Curso',
      bodyHtml,
      async () => {
        const colaboradorId = isEdit ? part.colaboradorId : document.getElementById('part-colab').value;
        const treinamentoId = isEdit ? part.treinamentoId : document.getElementById('part-treino').value;
        const dataRealizacao = document.getElementById('part-data').value;
        const status = document.getElementById('part-status').value;

        if (!colaboradorId || !treinamentoId || !dataRealizacao || !status) {
          this.showToast('Por favor, preencha todos os campos obrigatórios.', 'warning');
          return false;
        }

        const payload = { colaboradorId, treinamentoId, dataRealizacao, status };

        try {
          if (isEdit) {
            await this.apiFetch(`participacoes/${id}`, { method: 'PUT', body: payload });
            this.showToast('Aproveitamento atualizado com sucesso.', 'success');
          } else {
            await this.apiFetch('participacoes', { method: 'POST', body: payload });
            this.showToast('Participação em treinamento lançada.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  // ==========================================
  // MÓDULO 8: INSPEÇÕES DE SEGURANÇA
  // ==========================================
  renderInspecoes() {
    const inspecoes = this.cache.inspecoes;

    let html = `
      <div class="dashboard-title-area">
        <h2 class="page-title">Inspeções de Segurança nos Setores</h2>
        <button class="btn btn-primary" id="btn-add-inspecao" aria-label="Registrar nova auditoria ou inspeção de segurança">
          <span>🔍</span> Nova Auditoria
        </button>
      </div>

      <div class="table-responsive">
        <table class="data-table" id="table-inspecoes">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Setor Auditado</th>
              <th scope="col">Data Inspeção</th>
              <th scope="col">Itens Avaliados</th>
              <th scope="col">Resultado Final</th>
              <th scope="col">Notas / Observações</th>
              <th scope="col" style="text-align: right;">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${inspecoes.length === 0 ? '<tr><td colspan="7">Nenhuma inspeção de campo registrada no histórico.</td></tr>' : 
              inspecoes.map(ins => {
                const setor = this.cache.setores.find(s => s.id === ins.setorId);
                const isApto = ins.status === 'Aprovado';
                const totalItens = ins.itensAvaliados ? ins.itensAvaliados.length : 0;
                const aprovados = ins.itensAvaliados ? ins.itensAvaliados.filter(i => i.aprovado).length : 0;

                return `
                  <tr data-id="${ins.id}">
                    <td>${ins.id}</td>
                    <td><strong>${setor ? setor.nome : 'Setor Excluído'}</strong></td>
                    <td>${this.formatDate(ins.dataInspecao)}</td>
                    <td>
                      <span style="font-size: 0.85rem; font-weight: 600;">
                        ${aprovados}/${totalItens} em conformidade
                      </span>
                    </td>
                    <td><span class="badge ${isApto ? 'success' : 'warning'}">${ins.status}</span></td>
                    <td style="max-width: 250px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${ins.observacoes || 'Sem observações.'}</td>
                    <td style="text-align: right; white-space: nowrap;">
                      <button class="btn btn-secondary btn-sm edit-btn" data-id="${ins.id}" aria-label="Ver ou editar conformidade da inspeção">Editar</button>
                      <button class="btn btn-danger btn-sm delete-btn" data-id="${ins.id}" aria-label="Excluir auditoria de segurança">Excluir</button>
                    </td>
                  </tr>
                `;
              }).join('')
            }
          </tbody>
        </table>
      </div>
    `;

    this.dom.dynamicContent.innerHTML = html;

    document.getElementById('btn-add-inspecao').addEventListener('click', () => this.formInspecaoModal());
    
    const table = document.getElementById('table-inspecoes');
    table.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      if (!id) return;
      if (e.target.classList.contains('edit-btn')) {
        this.formInspecaoModal(id);
      } else if (e.target.classList.contains('delete-btn')) {
        this.confirmDelete('inspecoes', id, 'inspeção de segurança');
      }
    });
  }

  formInspecaoModal(id = null) {
    const isEdit = id !== null;
    const ins = isEdit ? this.cache.inspecoes.find(i => i.id === Number(id)) : null;

    if (this.cache.setores.length === 0) {
      this.showToast('Você precisa cadastrar setores antes de registrar inspeções de campo.', 'warning');
      return;
    }

    const optionsSetores = this.cache.setores.map(s => `<option value="${s.id}" ${ins && ins.setorId === s.id ? 'selected' : ''}>${s.nome}</option>`).join('');

    // Itens padrões de checklist de segurança corporativa se for novo
    const defaultChecklist = [
      { nome: 'Sinalização e Extintores de Incêndio conformes', aprovado: true },
      { nome: 'Disponibilidade e uso correto de EPIs', aprovado: true },
      { nome: 'Saídas de Emergência desobstruídas e identificadas', aprovado: true },
      { nome: 'Ordem, Limpeza e Higienização das instalações', aprovado: true }
    ];
    const checklist = ins ? ins.itensAvaliados : defaultChecklist;

    // Gera HTML para os itens da auditoria
    const checklistHtml = checklist.map((item, index) => `
      <div class="inspecoes-item-row">
        <span style="font-weight: 500; font-size: 0.9rem;">${item.nome}</span>
        <div>
          <label style="margin-right: 12px; cursor: pointer;">
            <input type="radio" name="chk-item-${index}" value="true" ${item.aprovado ? 'checked' : ''} style="cursor: pointer;"> Conforme
          </label>
          <label style="cursor: pointer;">
            <input type="radio" name="chk-item-${index}" value="false" ${!item.aprovado ? 'checked' : ''} style="cursor: pointer;"> Pendência
          </label>
        </div>
      </div>
    `).join('');

    const bodyHtml = `
      <form id="form-inspecao" class="form-grid">
        <div class="form-grid grid-2">
          <div class="form-group">
            <label for="ins-setor" class="form-label">Setor sob Auditoria <span class="required">*</span></label>
            <select id="ins-setor" class="form-control" required ${isEdit ? 'disabled' : ''}>
              <option value="">Selecione...</option>
              ${optionsSetores}
            </select>
          </div>
          <div class="form-group">
            <label for="ins-data" class="form-label">Data da Auditoria <span class="required">*</span></label>
            <input type="date" id="ins-data" class="form-control" value="${ins ? ins.dataInspecao : new Date().toISOString().split('T')[0]}" required>
          </div>
        </div>

        <div class="form-group">
          <span class="form-label">Itens de Segurança Avaliados:</span>
          <div class="inspecoes-list-edit">
            ${checklistHtml}
          </div>
        </div>

        <div class="form-group">
          <label for="ins-obs" class="form-label">Anotações da Inspeção / Plano de Ação corretivo</label>
          <textarea id="ins-obs" class="form-control" rows="3" placeholder="Descreva os itens irregulares, as áreas pendentes e o prazo de regularização...">${ins ? ins.observacoes : ''}</textarea>
        </div>
      </form>
    `;

    this.showModal(
      isEdit ? `Auditoria de Segurança #${id}` : 'Registrar Inspeção de Conformidade Ocupacional',
      bodyHtml,
      async () => {
        const setorId = isEdit ? ins.setorId : document.getElementById('ins-setor').value;
        const dataInspecao = document.getElementById('ins-data').value;
        const observacoes = document.getElementById('ins-obs').value.trim();

        if (!setorId || !dataInspecao) {
          this.showToast('Por favor, preencha todos os campos obrigatórios.', 'warning');
          return false;
        }

        // Recolhe os valores do checklist de rádio botões
        const itensAvaliados = checklist.map((item, index) => {
          const valorAprovado = document.querySelector(`input[name="chk-item-${index}"]:checked`).value === 'true';
          return { nome: item.nome, aprovado: valorAprovado };
        });

        const payload = { setorId, dataInspecao, itensAvaliados, observacoes };

        try {
          if (isEdit) {
            await this.apiFetch(`inspecoes/${id}`, { method: 'PUT', body: payload });
            this.showToast('Resultado de auditoria atualizado.', 'success');
          } else {
            await this.apiFetch('inspecoes', { method: 'POST', body: payload });
            this.showToast('Inspeção registrada. Verifique o painel geral de segurança.', 'success');
          }
          this.renderActiveTab();
          return true;
        } catch (err) { return false; }
      }
    );
  }

  // ==========================================
  // UTILS: CONSTRUÇÃO DE UI E MODAIS ACESSÍVEIS
  // ==========================================

  // Abre caixa de confirmação de exclusão
  confirmDelete(endpoint, id, resourceName) {
    const bodyHtml = `
      <p style="font-size: 1rem; color: var(--text-main); margin-bottom: 8px;">
        Tem certeza que deseja excluir permanentemente este <strong>${resourceName}</strong>?
      </p>
      <p style="font-size: 0.85rem; color: var(--danger-text); font-weight: 600;">
        ⚠️ Esta ação é irreversível e pode impactar outros módulos relacionados!
      </p>
    `;

    this.showModal(
      'Confirmar Exclusão',
      bodyHtml,
      async () => {
        try {
          await this.apiFetch(`${endpoint}/${id}`, { method: 'DELETE' });
          this.showToast(`Exclusão efetuada com sucesso.`, 'success');
          this.renderActiveTab();
          return true;
        } catch (err) {
          return false;
        }
      },
      'Confirmar Exclusão'
    );
  }

  // Sistema de Modal Premium e Acessível (Gerencia foco de teclado e fechamento)
  showModal(title, bodyHtml, onSaveCallback, saveBtnText = 'Salvar Alterações') {
    // Evita modais duplicados
    const oldModal = document.querySelector('.modal-overlay');
    if (oldModal) oldModal.remove();

    // Salva o elemento que tinha o foco antes de abrir o modal
    const lastFocusedEl = document.activeElement;

    // Cria o overlay do modal
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'modal-title-id');

    overlay.innerHTML = `
      <div class="modal-content" role="document">
        <div class="modal-header">
          <h3 class="modal-title" id="modal-title-id">${title}</h3>
          <button class="btn-close" aria-label="Fechar janela modal">&times;</button>
        </div>
        <div class="modal-body">
          ${bodyHtml}
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary btn-cancel">Cancelar</button>
          <button class="btn btn-primary btn-save">${saveBtnText}</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeBtn = overlay.querySelector('.btn-close');
    const cancelBtn = overlay.querySelector('.btn-cancel');
    const saveBtn = overlay.querySelector('.btn-save');
    const modalContent = overlay.querySelector('.modal-content');

    const closeModal = () => {
      overlay.remove();
      // Devolve o foco ao elemento anterior para acessibilidade de teclado
      if (lastFocusedEl) lastFocusedEl.focus();
    };

    // Fechamento de modal
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    // Salvar ação
    saveBtn.addEventListener('click', async () => {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Processando...';
      const success = await onSaveCallback();
      if (success) {
        closeModal();
      } else {
        saveBtn.disabled = false;
        saveBtn.textContent = saveBtnText;
      }
    });

    // Tecla ESC fecha modal e TAB mantém o foco preso dentro do modal (Focus Trap)
    overlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
      if (e.key === 'Tab') {
        const focusableElements = modalContent.querySelectorAll('button, [href], input, select, textarea, [tabindex="0"]');
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) { // Shift + Tab
          if (document.activeElement === firstFocusable) {
            lastFocusable.focus();
            e.preventDefault();
          }
        } else { // Tab
          if (document.activeElement === lastFocusable) {
            firstFocusable.focus();
            e.preventDefault();
          }
        }
      }
    });

    // Coloca o foco no primeiro campo do formulário ou no título do modal
    const firstInput = modalContent.querySelector('input, select, textarea');
    if (firstInput) {
      firstInput.focus();
    } else {
      saveBtn.focus();
    }
  }

  // Mostra notificações Toast do sistema
  showToast(message, type = 'info') {
    const container = document.querySelector('.toast-container') || (() => {
      const el = document.createElement('div');
      el.className = 'toast-container';
      el.style.position = 'fixed';
      el.style.bottom = '20px';
      el.style.right = '20px';
      el.style.zIndex = '9999';
      el.style.display = 'flex';
      el.style.flexDirection = 'column';
      el.style.gap = '10px';
      document.body.appendChild(el);
      return el;
    })();

    const toast = document.createElement('div');
    toast.className = `toast fade-in`;
    toast.setAttribute('role', 'alert');
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = 'var(--radius)';
    toast.style.fontWeight = '600';
    toast.style.fontSize = '0.9rem';
    toast.style.boxShadow = 'var(--shadow-lg)';
    toast.style.color = '#fff';
    toast.style.transition = 'all 0.3s ease';

    if (type === 'success') {
      toast.style.backgroundColor = '#10b981';
    } else if (type === 'danger') {
      toast.style.backgroundColor = '#ef4444';
    } else if (type === 'warning') {
      toast.style.backgroundColor = '#f59e0b';
      toast.style.color = '#000';
    } else {
      toast.style.backgroundColor = '#3b82f6';
    }

    toast.textContent = message;
    container.appendChild(toast);
    
    // Anuncia no Aria Live para leitores de tela
    this.announce(message);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // Formatador de datas para exibição brasileira
  formatDate(dateString) {
    if (!dateString) return '-';
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`; // DD/MM/YYYY
    }
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('pt-BR');
  }
}

// Inicializa a aplicação ao carregar a janela
window.addEventListener('DOMContentLoaded', () => {
  const app = new SafeWorkApp();
  app.init();
});
