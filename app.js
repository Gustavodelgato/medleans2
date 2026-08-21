/* ============================================================
   Med Leans CRM — Application Logic
   ============================================================ */
'use strict';

// ─── DATA ────────────────────────────────────────────────────────────────────

const trackingData = [
  { id:'PRD-001', name:'Amoxicilina 500mg', fab:'Eurofarma', supplier:'Profarma',  batch:'L-8472', date:'01/08/2025', stage:'Vendido',        condition:'OK',      unit:'Farmácia Central — SP',          notified:true  },
  { id:'PRD-002', name:'Losartana 50mg',    fab:'EMS',       supplier:'Dpsp',       batch:'L-1193', date:'05/08/2025', stage:'Em Farmácia',     condition:'OK',      unit:'Unidade Leste — SP',             notified:false },
  { id:'PRD-003', name:'Metformina 850mg',  fab:'Medley',    supplier:'Panarello',  batch:'L-4421', date:'08/08/2025', stage:'Em Distribuição', condition:'Alerta',  unit:'CD Norte — Campinas',            notified:true  },
  { id:'PRD-004', name:'Dipirona 1g',       fab:'Hypermarcas',supplier:'Profarma', batch:'L-9982', date:'10/08/2025', stage:'Vendido',         condition:'OK',      unit:'FarmaCentro Oeste — RP',         notified:true  },
  { id:'PRD-005', name:'Omeprazol 20mg',    fab:'Sanofi',    supplier:'Dpsp',       batch:'L-3345', date:'12/08/2025', stage:'Em Farmácia',     condition:'Alerta',  unit:'Unidade Norte — Campinas',       notified:false },
  { id:'PRD-006', name:'Paracetamol 750mg', fab:'EMS',       supplier:'Panarello',  batch:'L-7712', date:'14/08/2025', stage:'No Fornecedor',   condition:'OK',      unit:'Profarma — São Paulo',           notified:false },
  { id:'PRD-007', name:'Atorvastatina 20mg',fab:'Eurofarma', supplier:'Dpsp',       batch:'L-6600', date:'16/08/2025', stage:'Em Farmácia',     condition:'Crítico', unit:'Unidade Sul — Guarulhos',        notified:false },
  { id:'PRD-008', name:'Azitromicina 500mg',fab:'Medley',    supplier:'Panarello',  batch:'L-5521', date:'18/08/2025', stage:'Devolvido',       condition:'Alerta',  unit:'Farmácia São João — RJ',         notified:true  },
];

const comercialData = [
  { unit:'Farmácia Central',      city:'São Paulo, SP',       rep:'Marcos Almeida',   rev:'R$ 480.000', pct:97 },
  { unit:'Unidade Leste',         city:'São Paulo, SP',       rep:'Juliana Freitas',  rev:'R$ 215.000', pct:76 },
  { unit:'Unidade Norte',         city:'Campinas, SP',        rep:'Roberto Costa',    rev:'R$ 178.000', pct:63 },
  { unit:'FarmaCentro Oeste',     city:'Ribeirão Preto, SP',  rep:'Beatriz Souza',    rev:'R$ 530.000', pct:108},
  { unit:'Farmácia São João',     city:'Rio de Janeiro, RJ',  rep:'Carlos Henrique',  rev:'R$ 362.000', pct:91 },
  { unit:'Unidade Sul',           city:'Guarulhos, SP',       rep:'Amanda Teixeira',  rev:'R$ 290.000', pct:84 },
];

const estoqueAlerts = [
  { name:'Omeprazol 20mg',    fab:'Sanofi',     batch:'L-3345', type:'Quase Vencendo', expire:'10/10/2025', qty:'1.200 un.' },
  { name:'Atorvastatina 20mg',fab:'Eurofarma',  batch:'L-6600', type:'Temp. Crítica',  expire:'15/11/2025', qty:'800 un.'   },
  { name:'Azitromicina 500mg',fab:'Medley',     batch:'L-5521', type:'Devolvido',      expire:'01/01/2026', qty:'300 un.'   },
  { name:'Metformina 850mg',  fab:'Medley',     batch:'L-4421', type:'Temp. Alerta',   expire:'20/12/2025', qty:'2.100 un.' },
];

const kanbanData = {
  'Lead Identificado':      [{ name:'Drogaria Mais SP',         val:'R$ 48.000', ai:'Compra em ~7 dias' }, { name:'Rede Viva Saúde',  val:'R$ 120.000', ai:'Alta probabilidade' }],
  'Contato Realizado':      [{ name:'Clínica São José',         val:'R$ 62.000', ai:'Follow-up amanhã'  }, { name:'Hospital Central', val:'R$ 250.000', ai:'Em negociação'      }],
  'Proposta Enviada':       [{ name:'FarmaCentro Goiás',        val:'R$ 95.000', ai:'Aprovação iminente'}, { name:'Rede Pop Saúde',   val:'R$ 75.000',  ai:'Aguardando retorno' }],
  'Negociação':             [{ name:'Hospital Sírio',           val:'R$ 400.000',ai:'Decisor engajado'  }],
  'Fechamento / Pós-Venda': [{ name:'Farmácia Bandeirantes',    val:'R$ 85.000', ai:'Cliente ativo ✓'   }, { name:'Unidade Piauí',    val:'R$ 55.000',  ai:'Expansão prevista'  }],
};

const automationsData = [
  { icon:'fa-satellite-dish', color:'cyan',    name:'Notificação ao Fabricante',   desc:'Avisa fabricante automaticamente quando produto é vendido, devolvido ou apresenta desvio de qualidade após sair do fornecedor.', runs:'4.812', alerts:'127', on:true  },
  { icon:'fa-temperature-high',color:'red',    name:'Alerta de Temperatura',       desc:'Monitora sensores nos centros de distribuição e notifica gestores e fabricante em caso de desvio acima de 2°C.', runs:'1.244', alerts:'18', on:true  },
  { icon:'fa-calendar-xmark',  color:'amber',  name:'Alerta de Validade (60 dias)',desc:'Notifica o gestor da unidade e o fabricante quando um lote atingir 60 dias antes da data de vencimento.',                       runs:'3.097', alerts:'42', on:true  },
  { icon:'fa-boxes-stacked',   color:'violet', name:'Reabastecimento Automático',  desc:'Gera pedido de compra automaticamente ao fornecedor quando o estoque de qualquer SKU atinge o nível mínimo configurado.',        runs:'2.403', alerts:'89', on:true  },
  { icon:'fa-rotate-left',     color:'emerald',name:'Gestão de Devoluções',        desc:'Processa devoluções automaticamente, atualiza estoque, notifica fabricante com laudo de condição do produto devolvido.',        runs:'488',   alerts:'14', on:false },
  { icon:'fa-robot',           color:'violet', name:'Follow-up IA de Vendas',      desc:'Envia e-mail e mensagem personalizada para clientes inativos há mais de 30 dias com sugestão de reabastecimento por IA.',       runs:'1.911', alerts:'203',on:true  },
];

const topProducts = [
  { name:'Amoxicilina 500mg',   sub:'Eurofarma',  pct:88 },
  { name:'Dipirona 1g',         sub:'Hypermarcas',pct:74 },
  { name:'Losartana 50mg',      sub:'EMS',         pct:68 },
  { name:'Omeprazol 20mg',      sub:'Sanofi',      pct:61 },
  { name:'Metformina 850mg',    sub:'Medley',      pct:55 },
];

const regions = [
  { name:'São Paulo',    count:84,  pct:90 },
  { name:'Rio de Janeiro',count:42, pct:60 },
  { name:'Minas Gerais', count:31,  pct:45 },
  { name:'Paraná',       count:28,  pct:40 },
  { name:'Outros',       count:53,  pct:70 },
];

const chatContacts = [
  { name:'Farmácia Bandeirantes', msg:'Status do pedido #9812', unread:2, avatar:'https://ui-avatars.com/api/?name=Farmacia+Bandeirantes&background=7c3aed&color=fff' },
  { name:'Hospital Central RJ',   msg:'Consulta de disponibilidade',unread:1,avatar:'https://ui-avatars.com/api/?name=Hospital+Central&background=00d4ff&color=fff' },
  { name:'Rede Viva Saúde',       msg:'Rastreio do lote L-4421',unread:0,avatar:'https://ui-avatars.com/api/?name=Rede+Viva&background=00e676&color=fff' },
  { name:'Drogaria Mais SP',      msg:'Obrigada pelo atendimento!',unread:0,avatar:'https://ui-avatars.com/api/?name=Drogaria+Mais&background=f59e0b&color=fff' },
];

const aiResponses = [
  txt => `Entendido! Sobre "${txt}": Consultei nossa base de dados e o lote mais recente está em estoque com disponibilidade imediata. Posso gerar uma proposta comercial para você? 💊`,
  txt => `Recebi sua mensagem sobre "${txt}". O pedido foi processado e está previsto para chegar em 2 dias úteis. Código de rastreio: ML-${Math.floor(Math.random()*99999)+10000}. ✅`,
  txt => `Analisando: "${txt}". Nossa IA identificou que vocês costumam fazer esse pedido a cada 28 dias. Quer que eu configure um reabastecimento automático? 🤖`,
  txt => `Sobre "${txt}": O fabricante foi notificado automaticamente e o relatório de condição do lote foi enviado via API. Alguma outra dúvida? 📦`,
];

// ─── UTILITIES ───────────────────────────────────────────────────────────────

let currentNotifyIdx = null;

function toast(msg, type = 'success', icon = null) {
  const icons = { success:'fa-circle-check', warn:'fa-triangle-exclamation', info:'fa-circle-info' };
  const ic = icon || icons[type];
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<i class="fa-solid ${ic}"></i><span>${msg}</span>`;
  document.getElementById('toastWrap').appendChild(el);
  setTimeout(() => { el.classList.add('hide'); setTimeout(() => el.remove(), 320); }, 3500);
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function badgeForStage(stage) {
  const m = { 'No Fornecedor':'badge-violet','Em Distribuição':'badge-cyan','Em Farmácia':'badge-amber','Vendido':'badge-green','Devolvido':'badge-red' };
  return `<span class="badge ${m[stage]||'badge-cyan'}">${stage}</span>`;
}
function badgeForCond(cond) {
  const m = { 'OK':'badge-green','Alerta':'badge-amber','Crítico':'badge-red' };
  return `<span class="badge ${m[cond]||'badge-amber'}"><i class="fa-solid ${cond==='OK'?'fa-check':cond==='Crítico'?'fa-triangle-exclamation':'fa-circle-exclamation'}"></i> ${cond}</span>`;
}
function animCount(el, target, duration = 1200) {
  let start = 0; const step = target / (duration / 16);
  const tick = () => { start = Math.min(start + step, target); el.textContent = Math.floor(start).toLocaleString('pt-BR'); if (start < target) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────

function initLogin() {
  animCount(document.getElementById('animNum1'), 18400);
  animCount(document.getElementById('animNum2'), 27);
  animCount(document.getElementById('animNum3'), 83);

  document.getElementById('loginBtn').addEventListener('click', () => {
    const btn = document.getElementById('loginBtn');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Autenticando...';
    btn.style.opacity = '0.8';
    setTimeout(() => {
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('mainApp').style.display = 'flex';
      initApp();
    }, 1400);
  });
}

// ─── NAVIGATION ──────────────────────────────────────────────────────────────

const viewTitles = {
  dashboard:     { title:'Dashboard',                sub:'Dashboard'              },
  fabricante:    { title:'Rastreio do Fabricante',   sub:'Rastreio do Fabricante' },
  crm:           { title:'CRM de Clientes',          sub:'CRM de Clientes'        },
  atendimento:   { title:'Atendimento com IA',       sub:'Atendimento com IA'     },
  comercial:     { title:'Gestão Comercial',          sub:'Gestão Comercial'       },
  estoque:       { title:'Estoque & Validade',        sub:'Estoque & Validade'     },
  automacoes:    { title:'Automações IA',             sub:'Automações IA'          },
  relatorios:    { title:'Relatórios',               sub:'Relatórios'             },
  configuracoes: { title:'Configurações',            sub:'Configurações'          },
};

let reportsInited = false;

function initNav() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const v = link.dataset.view;
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      document.querySelectorAll('.view').forEach(vw => vw.classList.remove('active'));
      document.getElementById(`view-${v}`).classList.add('active');
      document.getElementById('pageTitle').textContent = viewTitles[v].title;
      document.getElementById('breadcrumbText').textContent = viewTitles[v].sub;
      if (v === 'relatorios' && !reportsInited) { initReports(); reportsInited = true; }
    });
  });

  // Close modals
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.modal));
  });
  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
  });
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────

function initDashboard() {
  // Chart
  const ctx = document.getElementById('mainChart');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Set','Out','Nov','Dez','Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago'],
      datasets: [
        {
          label: 'Faturamento (R$M)',
          data: [2.8, 3.1, 3.4, 3.8, 3.2, 3.5, 3.9, 4.0, 4.2, 4.4, 4.5, 4.7],
          borderColor: '#00d4ff',
          backgroundColor: 'rgba(0,212,255,0.08)',
          borderWidth: 2.5, tension: 0.4, fill: true,
          pointBackgroundColor: '#00d4ff', pointRadius: 4,
        },
        {
          label: 'Produtos Dist. (10k)',
          data: [10.2,11.0,11.8,12.5,11.2,11.9,12.8,13.1,13.4,13.7,14.1,14.28],
          borderColor: '#7c3aed',
          backgroundColor: 'transparent',
          borderWidth: 2, tension: 0.4,
          borderDash: [6, 4],
          pointBackgroundColor: '#7c3aed', pointRadius: 3,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#8896ab', boxWidth: 12, font: { family: 'Inter', size: 12 } } } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8896ab', font: { family: 'Inter', size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8896ab', font: { family: 'Inter', size: 11 } } }
      }
    }
  });

  // Live Feed
  const feed = document.getElementById('dashFeed');
  const feedItems = [
    { type:'success', icon:'fa-check-circle', text:'<strong>Eurofarma</strong> — Relatório do lote L-8472 entregue com sucesso.' },
    { type:'alert',   icon:'fa-triangle-exclamation', text:'<strong>Medley</strong> — Desvio de temperatura detectado no CD Norte.' },
    { type:'',        icon:'fa-paper-plane',  text:'<strong>Sanofi</strong> — Dados de rastreio enviados (Omeprazol L-3345).' },
    { type:'success', icon:'fa-sack-dollar',  text:'<strong>Venda Confirmada</strong> — Amoxicilina 500mg, Farmácia Central.' },
  ];
  feedItems.forEach(fi => {
    const d = document.createElement('div');
    d.className = `feed-item ${fi.type}`;
    d.innerHTML = `<i class="fa-solid ${fi.icon} text-${fi.type==='success'?'emerald':fi.type==='alert'?'amber':'cyan'}"></i><div class="feed-item-text"><span>${fi.text}</span><span class="feed-time">Agora mesmo</span></div>`;
    feed.appendChild(d);
  });

  // Auto live feed
  const liveMsgs = [
    { type:'success', icon:'fa-check-circle', text:'<strong>Hypermarcas</strong> — Dipirona L-9982 vendida. Fabricante notificado.' },
    { type:'',        icon:'fa-rotate-left',   text:'<strong>Devolução</strong> — Azitromicina L-5521 processada automaticamente.' },
    { type:'alert',   icon:'fa-temperature-arrow-up', text:'<strong>Alerta Temperatura</strong> — Atorvastatina L-6600, CD Sul.' },
    { type:'success', icon:'fa-industry',     text:'<strong>EMS</strong> recebeu relatório de rastreio em tempo real.' },
  ];
  let fi = 0;
  setInterval(() => {
    const item = liveMsgs[fi % liveMsgs.length]; fi++;
    const d = document.createElement('div');
    d.className = `feed-item ${item.type}`;
    d.innerHTML = `<i class="fa-solid ${item.icon} text-${item.type==='success'?'emerald':item.type==='alert'?'amber':'cyan'}"></i><div class="feed-item-text"><span>${item.text}</span><span class="feed-time">Agora mesmo</span></div>`;
    feed.prepend(d);
    if (feed.children.length > 6) feed.lastElementChild.remove();
  }, 7000);

  // Top products
  const tpl = document.getElementById('topProductsList');
  topProducts.forEach((p, i) => {
    tpl.innerHTML += `<div class="tp-item"><span class="tp-rank">${i+1}</span><div class="tp-info"><div class="tp-name">${p.name}</div><div class="tp-sub">${p.sub}</div></div><div class="tp-bar-wrap"><div class="tp-bar"><div class="tp-fill" style="width:${p.pct}%"></div></div><div class="tp-pct">${p.pct}%</div></div></div>`;
  });

  // Regions
  const rg = document.getElementById('regionGrid');
  regions.forEach(r => {
    rg.innerHTML += `<div class="region-card"><div class="region-name">${r.name}</div><div class="region-count">${r.count}</div><div class="region-label">unidades parceiras</div><div class="region-bar"><div class="region-bar-fill" style="width:${r.pct}%"></div></div></div>`;
  });

  document.getElementById('exportDashBtn').addEventListener('click', () => toast('Relatório exportado com sucesso!', 'success'));
}

// ─── FABRICANTE TRACKING ─────────────────────────────────────────────────────

function buildTimeline(item) {
  const stages = [
    { icon:'fa-industry',      label:'Fabricação',            done:true,  date:'25/07/2025', detail:`Produzido por ${item.fab}. Lote ${item.batch} aprovado no CQ.` },
    { icon:'fa-truck-moving',  label:'Entregue ao Fornecedor', done:true, date:'01/08/2025', detail:`Despachado para ${item.supplier}. NF #${Math.floor(Math.random()*99999)+10000}.` },
    { icon:'fa-warehouse',     label:'Centro de Distribuição', done: item.stage!=='No Fornecedor', date:'03/08/2025', detail:'Recebido no CD. Conferência de qualidade realizada.' },
    { icon:'fa-store',         label:'Farmácia Parceira',      done: ['Em Farmácia','Vendido','Devolvido'].includes(item.stage), date:'07/08/2025', detail:`Transferido para ${item.unit}.` },
    { icon:'fa-circle-check',  label:'Destino Final',         done: item.stage==='Vendido', date: item.stage==='Vendido'?'12/08/2025':'Pendente', detail: item.stage==='Vendido'?'Vendido ao consumidor final. Ciclo completo.':item.stage==='Devolvido'?'Devolvido ao CD para descarte ou análise.':'Aguardando venda ou distribuição.' },
  ];
  const isCurrent = (i) => {
    const stageMap = {'No Fornecedor':1,'Em Distribuição':2,'Em Farmácia':3,'Vendido':4,'Devolvido':4};
    return i === stageMap[item.stage];
  };
  return stages.map((s,i) => `
    <div class="ts-step ${s.done?'done':isCurrent(i)?'current':''}">
      <div class="ts-icon"><i class="fa-solid ${s.icon}"></i></div>
      <div class="ts-body">
        <h4>${s.label}</h4>
        <p>${s.detail}</p>
        <div class="ts-meta">
          <div class="ts-meta-item"><strong>${s.date}</strong><span>Data</span></div>
          <div class="ts-meta-item"><strong>${s.done?'Concluído':isCurrent(i)?'Em andamento':'Pendente'}</strong><span>Status</span></div>
        </div>
      </div>
    </div>`).join('');
}

function renderTrackingTable(data) {
  const tbody = document.getElementById('trackingBody');
  tbody.innerHTML = data.map((item, idx) => `
    <tr>
      <td><input type="checkbox"></td>
      <td>
        <strong>${item.name}</strong>
        <small>${item.id} · Lote ${item.batch}</small>
      </td>
      <td>${item.fab}</td>
      <td>${item.supplier}</td>
      <td>${item.date}</td>
      <td>${badgeForStage(item.stage)}</td>
      <td>${badgeForCond(item.condition)}</td>
      <td style="max-width:180px;white-space:normal;font-size:12px;">${item.unit}</td>
      <td>
        <span class="badge ${item.notified?'badge-green':'badge-red'}" id="notifBadge-${idx}">
          <i class="fa-solid ${item.notified?'fa-check':'fa-clock'}"></i>
          ${item.notified?'Notificado':'Pendente'}
        </span>
      </td>
      <td>
        <div style="display:flex;gap:6px;">
          <button class="btn-icon-sm" title="Ver jornada" data-timeline="${idx}"><i class="fa-solid fa-route"></i></button>
          <button class="btn-icon-sm notif" title="Notificar fabricante" data-notify="${idx}" ${item.notified?'disabled':''}><i class="fa-solid fa-paper-plane"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  // Timeline buttons
  document.querySelectorAll('[data-timeline]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = data[+btn.dataset.timeline];
      document.getElementById('timelineTitle').textContent = `Jornada: ${item.name}`;
      document.getElementById('timelineSubtitle').textContent = `Lote ${item.batch} · ${item.fab} · Fornecedor: ${item.supplier}`;
      document.getElementById('timelineSteps').innerHTML = buildTimeline(item);
      document.getElementById('openNotifyFromTimeline').dataset.idx = btn.dataset.timeline;
      openModal('timelineModal');
    });
  });

  // Notify buttons
  document.querySelectorAll('[data-notify]').forEach(btn => {
    btn.addEventListener('click', () => openNotifyModal(+btn.dataset.notify, data));
  });
}

function openNotifyModal(idx, data) {
  const item = data[idx];
  currentNotifyIdx = idx;
  document.getElementById('notifyFabName').textContent = item.fab;
  document.getElementById('notifyPayload').textContent = JSON.stringify({
    api_version: 'v2',
    event: 'product_lifecycle_update',
    timestamp: new Date().toISOString(),
    manufacturer: item.fab,
    product: { id: item.id, name: item.name, batch: item.batch },
    supplier: item.supplier,
    current_stage: item.stage,
    condition: item.condition,
    destination_unit: item.unit,
    entry_date: item.date,
    notified_by: 'Med Leans CRM — Auto Notification Engine',
    med_leans_tracking_url: `https://app.medleans.com.br/track/${item.batch}`
  }, null, 2);
  document.getElementById('notifyActionsRow').style.display = 'flex';
  document.getElementById('notifyLoading').style.display = 'none';
  document.getElementById('notifySuccess').style.display = 'none';
  openModal('notifyModal');
}

function initFabricante() {
  // Hero counts
  animCount(document.getElementById('heroTotal'), 18400);
  animCount(document.getElementById('heroNotif'), 4812);
  animCount(document.getElementById('heroPend'), 3);

  let filtered = [...trackingData];
  renderTrackingTable(filtered);

  // Filters
  document.getElementById('applyFilterBtn').addEventListener('click', () => {
    const fab   = document.getElementById('filterFab').value;
    const stage = document.getElementById('filterStage').value;
    const cond  = document.getElementById('filterCond').value;
    filtered = trackingData.filter(d =>
      (fab==='all'   || d.fab===fab) &&
      (stage==='all' || d.stage===stage) &&
      (cond==='all'  || d.condition===cond)
    );
    renderTrackingTable(filtered);
    toast(`Filtros aplicados — ${filtered.length} produto(s) encontrado(s)`, 'info', 'fa-filter');
  });

  // Check all
  document.getElementById('checkAll').addEventListener('change', e => {
    document.querySelectorAll('#trackingBody input[type=checkbox]').forEach(cb => cb.checked = e.target.checked);
  });

  // Notify all
  document.getElementById('notifyAllBtn').addEventListener('click', () => {
    toast('Notificando todos os fabricantes pendentes...', 'info');
    setTimeout(() => {
      trackingData.forEach((d, i) => { d.notified = true; });
      renderTrackingTable(trackingData);
      toast('Todos os fabricantes foram notificados com sucesso!', 'success');
    }, 2000);
  });

  // Confirm notify
  document.getElementById('confirmNotifyBtn').addEventListener('click', () => {
    document.getElementById('notifyActionsRow').style.display = 'none';
    document.getElementById('notifyLoading').style.display = 'flex';
    setTimeout(() => {
      document.getElementById('notifyLoading').style.display = 'none';
      document.getElementById('notifySuccess').style.display = 'flex';
      const item = trackingData[currentNotifyIdx];
      document.getElementById('notifySuccessMsg').textContent = `Dados do lote ${item.batch} (${item.name}) entregues à API de ${item.fab}.`;
      item.notified = true;
      const badge = document.getElementById(`notifBadge-${currentNotifyIdx}`);
      if (badge) { badge.className = 'badge badge-green'; badge.innerHTML = '<i class="fa-solid fa-check"></i> Notificado'; }
      const btn = document.querySelector(`[data-notify="${currentNotifyIdx}"]`);
      if (btn) btn.disabled = true;
      setTimeout(() => { closeModal('notifyModal'); toast(`${item.fab} notificada com sucesso! Lote ${item.batch}.`, 'success'); }, 1800);
    }, 2200);
  });

  // Open notify from timeline modal
  document.getElementById('openNotifyFromTimeline').addEventListener('click', function() {
    closeModal('timelineModal');
    setTimeout(() => openNotifyModal(+this.dataset.idx, trackingData), 300);
  });
}

// ─── CRM KANBAN ───────────────────────────────────────────────────────────────

function initCRM() {
  const board = document.getElementById('kanbanBoard');
  let dragged = null;

  Object.entries(kanbanData).forEach(([col, cards]) => {
    const colEl = document.createElement('div');
    colEl.className = 'kanban-col';
    colEl.innerHTML = `
      <div class="kanban-col-header">
        <span>${col}</span>
        <span class="badge badge-cyan">${cards.length}</span>
      </div>
      <div class="kanban-cards" data-col="${col}"></div>`;
    const cardsEl = colEl.querySelector('.kanban-cards');

    cards.forEach(card => {
      const el = document.createElement('div');
      el.className = 'kanban-card';
      el.draggable = true;
      el.innerHTML = `
        <div class="kc-name">${card.name}</div>
        <div class="kc-meta"><span><i class="fa-solid fa-sack-dollar"></i> ${card.val}</span></div>
        <div class="kc-ai"><i class="fa-solid fa-robot"></i> ${card.ai}</div>`;
      el.addEventListener('dragstart', () => { dragged = el; setTimeout(() => el.classList.add('dragging'), 0); });
      el.addEventListener('dragend', () => { el.classList.remove('dragging'); dragged = null; });
      cardsEl.appendChild(el);
    });

    cardsEl.addEventListener('dragover', e => e.preventDefault());
    cardsEl.addEventListener('drop', e => {
      e.preventDefault();
      if (dragged) { cardsEl.appendChild(dragged); toast('Lead movido no pipeline!', 'info', 'fa-arrows-up-down'); }
    });

    board.appendChild(colEl);
  });

  document.getElementById('addLeadBtn').addEventListener('click', () => toast('Formulário de novo lead em breve!', 'info'));
}

// ─── CHAT ────────────────────────────────────────────────────────────────────

function initChat() {
  const contacts = document.getElementById('chatContacts');
  chatContacts.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = `chat-contact ${i===0?'active':''}`;
    el.innerHTML = `
      <img src="${c.avatar}" alt="">
      <div class="cc-info"><strong>${c.name}</strong><span>${c.msg}</span></div>
      ${c.unread?`<span class="cc-badge">${c.unread}</span>`:''}`;
    el.addEventListener('click', () => {
      document.querySelectorAll('.chat-contact').forEach(cc => cc.classList.remove('active'));
      el.classList.add('active');
      document.getElementById('chatName').textContent = c.name;
    });
    contacts.appendChild(el);
  });

  // Send message
  function sendMsg() {
    const inp = document.getElementById('chatInput');
    const txt = inp.value.trim();
    if (!txt) return;
    const msgs = document.getElementById('chatMessages');
    const now = new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});

    // User msg
    msgs.innerHTML += `<div class="msg user"><div class="msg-bubble">${txt}</div><span class="msg-time">${now}</span></div>`;
    inp.value = '';
    msgs.scrollTop = msgs.scrollHeight;

    // AI response
    setTimeout(() => {
      const resp = aiResponses[Math.floor(Math.random()*aiResponses.length)](txt);
      msgs.innerHTML += `<div class="msg ai"><div class="msg-bubble">${resp}</div><span class="msg-time">${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span></div>`;
      msgs.scrollTop = msgs.scrollHeight;
    }, 1400);
  }

  document.getElementById('sendChatBtn').addEventListener('click', sendMsg);
  document.getElementById('chatInput').addEventListener('keypress', e => { if (e.key==='Enter') sendMsg(); });

  // AI suggestion chips
  document.querySelectorAll('.ai-chip').forEach(chip => {
    chip.addEventListener('click', () => { document.getElementById('chatInput').value = chip.dataset.msg; sendMsg(); });
  });
}

// ─── COMERCIAL ────────────────────────────────────────────────────────────────

function initComercial() {
  const tbody = document.getElementById('comercialBody');
  tbody.innerHTML = comercialData.map(r => `
    <tr>
      <td><strong>${r.unit}</strong></td>
      <td>${r.city}</td>
      <td>${r.rep}</td>
      <td><strong>${r.rev}</strong></td>
      <td>
        <div class="progress-wrap">
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(r.pct,100)}%"></div></div>
          <div class="progress-pct">${r.pct}%</div>
        </div>
      </td>
      <td><span class="badge ${r.pct>=100?'badge-green':r.pct>=75?'badge-amber':'badge-red'}">${r.pct>=100?'Meta superada':r.pct>=75?'Em progresso':'Abaixo da meta'}</span></td>
    </tr>`).join('');
}

// ─── ESTOQUE ─────────────────────────────────────────────────────────────────

function initEstoque() {
  const tbody = document.getElementById('estoqueBody');
  const alertColors = { 'Quase Vencendo':'badge-amber','Temp. Crítica':'badge-red','Devolvido':'badge-violet','Temp. Alerta':'badge-amber' };
  tbody.innerHTML = estoqueAlerts.map(a => `
    <tr>
      <td><strong>${a.name}</strong></td>
      <td>${a.fab}</td>
      <td>${a.batch}</td>
      <td><span class="badge ${alertColors[a.type]||'badge-amber'}"><i class="fa-solid fa-triangle-exclamation"></i> ${a.type}</span></td>
      <td>${a.expire}</td>
      <td>${a.qty}</td>
      <td><button class="btn-outline-sm" onclick="handleResolve(this, '${a.name}')"><i class="fa-solid fa-circle-check"></i> Resolver</button></td>
    </tr>`).join('');
  document.getElementById('resolveAllBtn').addEventListener('click', () => toast('Alertas selecionados encaminhados para resolução.','info'));
}

window.handleResolve = (btn, name) => {
  btn.innerHTML = '<i class="fa-solid fa-check"></i> Resolvido';
  btn.disabled = true;
  btn.style.opacity = '0.5';
  toast(`Alerta de "${name}" encaminhado para o fabricante.`, 'success');
};

// ─── AUTOMAÇÕES ───────────────────────────────────────────────────────────────

function initAutomacoes() {
  const grid = document.getElementById('automationsGrid');
  const colors = { cyan:'var(--cyan)', red:'var(--red)', amber:'var(--amber)', violet:'var(--violet)', emerald:'var(--emerald)' };
  const dims   = { cyan:'var(--cyan-dim)',red:'var(--red-dim)',amber:'var(--amber-dim)',violet:'var(--violet-dim)',emerald:'var(--emerald-dim)' };

  automationsData.forEach(a => {
    const card = document.createElement('div');
    card.className = 'auto-card glass-panel';
    card.innerHTML = `
      <div class="auto-icon" style="background:${dims[a.color]};color:${colors[a.color]}"><i class="fa-solid ${a.icon}"></i></div>
      <div class="auto-body">
        <h4>${a.name}</h4>
        <p>${a.desc}</p>
        <div class="auto-stats">
          <div class="auto-stat"><strong style="color:${colors[a.color]}">${parseInt(a.runs).toLocaleString('pt-BR')}</strong><span>Execuções</span></div>
          <div class="auto-stat"><strong style="color:var(--amber)">${a.alerts}</strong><span>Alertas gerados</span></div>
        </div>
        <div class="auto-footer">
          <span class="badge ${a.on?'badge-green':'badge-red'}" id="auto-status-${a.name.replace(/\s/g,'')}">${a.on?'Ativo':'Inativo'}</span>
          <label class="toggle-switch">
            <input type="checkbox" ${a.on?'checked':''} class="auto-toggle" data-name="${a.name}">
            <span class="tslider"></span>
          </label>
        </div>
      </div>`;
    grid.appendChild(card);
  });

  document.querySelectorAll('.auto-toggle').forEach(toggle => {
    toggle.addEventListener('change', e => {
      const on = e.target.checked;
      const name = e.target.dataset.name;
      const sid = `auto-status-${name.replace(/\s/g,'')}`;
      const badge = document.getElementById(sid);
      if (badge) { badge.className = `badge ${on?'badge-green':'badge-red'}`; badge.textContent = on?'Ativo':'Inativo'; }
      toast(`Automação "${name}" ${on?'ativada':'desativada'}.`, on?'success':'warn');
    });
  });
}

// ─── REPORTS ─────────────────────────────────────────────────────────────────

function initReports() {
  const defaults = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color:'#8896ab', boxWidth:12, font:{ family:'Inter', size:11 } } } },
    scales: {
      x: { grid: { color:'rgba(255,255,255,0.04)' }, ticks: { color:'#8896ab', font:{ family:'Inter', size:11 } } },
      y: { grid: { color:'rgba(255,255,255,0.04)' }, ticks: { color:'#8896ab', font:{ family:'Inter', size:11 } } }
    }
  };

  // Category Doughnut
  new Chart(document.getElementById('catChart'), {
    type: 'doughnut',
    data: {
      labels: ['Antibióticos','Anti-hipertensivos','Analgésicos','Gastrointestinais','Outros'],
      datasets: [{ data:[28,22,20,17,13], backgroundColor:['#00d4ff','#00e676','#7c3aed','#f59e0b','#ef4444'], borderWidth:0 }]
    },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{ color:'#8896ab',boxWidth:12,font:{family:'Inter',size:11} } } } }
  });

  // Returns Bar
  new Chart(document.getElementById('retChart'), {
    type: 'bar',
    data: {
      labels: ['Eurofarma','EMS','Medley','Hypermarcas','Sanofi'],
      datasets: [{ label:'Taxa de Devolução (%)', data:[1.1,2.3,0.7,3.0,1.4], backgroundColor:'rgba(245,158,11,0.2)', borderColor:'#f59e0b', borderWidth:2, borderRadius:6 }]
    },
    options: { ...defaults, plugins:{ legend:{ display:false } } }
  });

  // Retention Line
  new Chart(document.getElementById('retentionChart'), {
    type: 'line',
    data: {
      labels: ['Set','Out','Nov','Dez','Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago'],
      datasets: [
        { label:'Retenção (%)', data:[80,82,84,86,85,87,89,88,91,90,92,93], borderColor:'#00e676', backgroundColor:'rgba(0,230,118,0.08)', borderWidth:2.5, tension:0.4, fill:true },
        { label:'Novos Clientes', data:[18,22,19,24,20,25,23,28,26,30,27,32], borderColor:'#00d4ff', backgroundColor:'transparent', borderWidth:2, tension:0.4, borderDash:[5,4] }
      ]
    },
    options: defaults
  });

  // Region Pie
  new Chart(document.getElementById('regionChart'), {
    type: 'pie',
    data: {
      labels: ['São Paulo','Rio de Janeiro','Minas Gerais','Paraná','Outros'],
      datasets: [{ data:[84,42,31,28,53], backgroundColor:['#00d4ff','#7c3aed','#00e676','#f59e0b','#ef4444'], borderWidth:0 }]
    },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{ color:'#8896ab',boxWidth:12,font:{family:'Inter',size:11} } } } }
  });

  // Notifications Bar
  new Chart(document.getElementById('notifChart'), {
    type: 'bar',
    data: {
      labels: ['Set','Out','Nov','Dez','Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago'],
      datasets: [{ label:'Notificações enviadas', data:[320,380,410,455,390,430,480,510,490,540,520,580], backgroundColor:'rgba(0,212,255,0.15)', borderColor:'#00d4ff', borderWidth:2, borderRadius:4 }]
    },
    options: { ...defaults, plugins:{ legend:{ display:false } } }
  });
}

// ─── SETTINGS ────────────────────────────────────────────────────────────────

function initSettings() {
  ['saveIntBtn','saveAlertBtn','saveSecBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const orig = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';
      btn.disabled = true;
      setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; toast('Configurações salvas com sucesso!', 'success'); }, 1200);
    });
  });
}

// ─── BOOTSTRAP ───────────────────────────────────────────────────────────────

function initApp() {
  initNav();
  initDashboard();
  initFabricante();
  initCRM();
  initChat();
  initComercial();
  initEstoque();
  initAutomacoes();
  initSettings();
  toast('Bem-vinda, Ana Souza! Med Leans CRM carregado.', 'success', 'fa-check-circle');
}

document.addEventListener('DOMContentLoaded', initLogin);
