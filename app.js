document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const totalCountEl = document.getElementById('stat-total');
  const selfHostedCountEl = document.getElementById('stat-selfhosted');
  const openCoreCountEl = document.getElementById('stat-opencore');
  
  const searchInput = document.getElementById('search');
  const bucketFilter = document.getElementById('filter-bucket');
  const categoryFilter = document.getElementById('filter-category');
  
  const toggleTableBtn = document.getElementById('view-table-btn');
  const toggleGridBtn = document.getElementById('view-grid-btn');
  
  const matrixContainer = document.getElementById('matrix-view');
  const gridContainer = document.getElementById('grid-view');
  
  const tableBody = document.getElementById('matrix-body');
  const gridBody = document.getElementById('grid-body');
  
  // Modal Elements
  const modal = document.getElementById('detail-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalRating = document.getElementById('modal-rating');
  const modalUrl = document.getElementById('modal-url');
  const modalDesc = document.getElementById('modal-desc');
  const modalType = document.getElementById('modal-type');
  const modalLicense = document.getElementById('modal-license');
  const modalDeploy = document.getElementById('modal-deploy');
  const modalSso = document.getElementById('modal-sso');
  const modalRbac = document.getElementById('modal-rbac');
  const modalAudit = document.getElementById('modal-audit');
  const modalResidency = document.getElementById('modal-residency');
  const modalEncryption = document.getElementById('modal-encryption');
  const modalVerdict = document.getElementById('modal-verdict');

  // Stats calculation
  const total = STACK_DATA.length;
  const selfHosted = STACK_DATA.filter(t => t.bucket === 'true-self-hosted').length;
  const openCore = STACK_DATA.filter(t => t.bucket === 'open-core').length;
  
  totalCountEl.textContent = total;
  selfHostedCountEl.textContent = selfHosted;
  openCoreCountEl.textContent = openCore;

  // Fill category filter dynamically
  const categories = [...new Set(STACK_DATA.map(t => t.category))].sort();
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });

  // Current view state ('table' or 'grid')
  let currentView = 'table';
  
  // Event listeners for view toggling
  toggleTableBtn.addEventListener('click', () => {
    currentView = 'table';
    toggleTableBtn.classList.add('active');
    toggleGridBtn.classList.remove('active');
    matrixContainer.style.display = 'block';
    gridContainer.style.display = 'none';
    render();
  });
  
  toggleGridBtn.addEventListener('click', () => {
    currentView = 'grid';
    toggleGridBtn.classList.add('active');
    toggleTableBtn.classList.remove('active');
    gridContainer.style.display = 'block';
    matrixContainer.style.display = 'none';
    render();
  });

  // Search & Filter listeners
  searchInput.addEventListener('input', render);
  bucketFilter.addEventListener('change', render);
  categoryFilter.addEventListener('change', render);

  // Global bucket boxes selectors
  window.selectBucketFilter = (bucketVal) => {
    bucketFilter.value = bucketVal;
    
    // Highlight the clicked bucket box
    document.querySelectorAll('.bucket-box').forEach(box => {
      box.classList.remove('active');
    });
    const clickedBox = document.getElementById(`box-${bucketVal}`);
    if (clickedBox) clickedBox.classList.add('active');
    
    render();
    
    // Scroll to directory controls smoothly
    document.getElementById('directory').scrollIntoView({ behavior: 'smooth' });
  };

  // Helper to format compliance cell class/badge
  function getComplianceClass(value) {
    if (!value) return { text: 'N/A', cls: 'cell-unverified' };
    const valLower = value.toLowerCase();
    if (valLower.includes('verified:')) {
      return { text: value.replace(/verified:\s*/i, ''), cls: 'cell-verified' };
    }
    if (valLower.includes('paywalled') || valLower.includes('restricted') || valLower.includes('enterprise-only') || valLower.includes('upgrade')) {
      return { text: value, cls: 'cell-restricted' };
    }
    return { text: value, cls: 'cell-unverified' };
  }

  // Render function
  function render() {
    const query = searchInput.value.toLowerCase().strip();
    const bucket = bucketFilter.value;
    const category = categoryFilter.value;

    const filtered = STACK_DATA.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(query) || 
                            item.description.toLowerCase().includes(query) ||
                            item.category.toLowerCase().includes(query);
      const matchesBucket = bucket === 'all' || item.bucket === bucket;
      const matchesCategory = category === 'all' || item.category === category;
      return matchesSearch && matchesBucket && matchesCategory;
    });

    if (currentView === 'table') {
      tableBody.innerHTML = '';
      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No matching tools found.</td></tr>`;
        return;
      }
      
      filtered.forEach(item => {
        const ssoInfo = getComplianceClass(item.sso_saml);
        const rbacInfo = getComplianceClass(item.rbac);
        const auditInfo = getComplianceClass(item.audit_logs);
        const residencyInfo = getComplianceClass(item.residency);

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight: 600; color: var(--text-primary);">
            <div style="display:flex; flex-direction:column;">
              <span>${item.title}</span>
              <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal;">${item.category}</span>
            </div>
          </td>
          <td><span class="${ssoInfo.cls}">${ssoInfo.text.split('.')[0]}</span></td>
          <td><span class="${rbacInfo.cls}">${rbacInfo.text.split('.')[0]}</span></td>
          <td><span class="${auditInfo.cls}">${auditInfo.text.split('.')[0]}</span></td>
          <td><span style="color: var(--text-secondary); font-size: 0.85rem;">${residencyInfo.text.split('.')[0]}</span></td>
          <td>
            <button class="detail-btn" onclick="openDetails('${item.id}')">
              Details <i class="fas fa-arrow-right" style="font-size: 0.8rem;"></i>
            </button>
          </td>
        `;
        tableBody.appendChild(tr);
      });
    } else {
      gridBody.innerHTML = '';
      if (filtered.length === 0) {
        gridBody.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 3rem 0;">No matching tools found.</div>`;
        return;
      }

      filtered.forEach(item => {
        const ssoInfo = getComplianceClass(item.sso_saml);
        const rbacInfo = getComplianceClass(item.rbac);
        const auditInfo = getComplianceClass(item.audit_logs);
        
        const card = document.createElement('div');
        card.className = 'tool-card';
        card.innerHTML = `
          <div>
            <div class="card-header">
              <div class="card-title">
                <h3>${item.title}</h3>
                <span class="card-category">${item.category}</span>
              </div>
              <span class="rating-badge">${item.rating}</span>
            </div>
            <div class="card-body">
              <p>${item.description}</p>
              <div class="control-pill-group">
                <span class="control-pill ${ssoInfo.cls === 'cell-verified' ? 'verified' : ssoInfo.cls === 'cell-restricted' ? 'restricted' : ''}">
                  SSO: ${ssoInfo.text.split('.')[0]}
                </span>
                <span class="control-pill ${rbacInfo.cls === 'cell-verified' ? 'verified' : rbacInfo.cls === 'cell-restricted' ? 'restricted' : ''}">
                  RBAC: ${rbacInfo.text.split('.')[0]}
                </span>
                <span class="control-pill ${auditInfo.cls === 'cell-verified' ? 'verified' : auditInfo.cls === 'cell-restricted' ? 'restricted' : ''}">
                  Audit: ${auditInfo.text.split('.')[0]}
                </span>
              </div>
            </div>
          </div>
          <div class="card-footer">
            <span style="font-size: 0.8rem; text-transform: uppercase; font-weight: 700; color: ${item.bucket === 'true-self-hosted' ? 'var(--accent-teal)' : item.bucket === 'open-core' ? 'var(--accent-purple)' : 'var(--accent-rose)'};">
              ${item.bucket.replace('-', ' ')}
            </span>
            <button class="detail-btn" onclick="openDetails('${item.id}')">
              Analyze <i class="fas fa-chevron-right" style="font-size: 0.8rem;"></i>
            </button>
          </div>
        `;
        gridBody.appendChild(card);
      });
    }
  }

  // String clean helper
  String.prototype.strip = function() {
    return this.replace(/^\s+|\s+$/g, '');
  };

  // Open Details Modal
  window.openDetails = (id) => {
    const item = STACK_DATA.find(t => t.id === id);
    if (!item) return;

    modalTitle.textContent = item.title;
    modalCategory.textContent = item.category;
    modalRating.textContent = `Fit Score: ${item.rating}`;
    modalUrl.href = item.url.split(' | ')[0];
    modalUrl.textContent = item.url.includes('|') ? 'Official Site & Source' : 'View Homepage';
    modalDesc.textContent = item.description;
    
    modalType.textContent = item.type || 'N/A';
    modalLicense.textContent = item.license || 'N/A';
    modalDeploy.textContent = item.deployment_path || 'N/A';
    
    modalSso.textContent = item.sso_saml || 'N/A';
    modalRbac.textContent = item.rbac || 'N/A';
    modalAudit.textContent = item.audit_logs || 'N/A';
    modalResidency.textContent = item.residency || 'N/A';
    modalEncryption.textContent = item.encryption || 'N/A';
    
    modalVerdict.textContent = item.verdict || 'N/A';

    modal.classList.add('show');
    document.body.style.overflow = 'hidden'; // Disable background scroll
  };

  // Close Modal
  function closeModal() {
    modal.classList.remove('show');
    document.body.style.overflow = 'auto'; // Enable background scroll
  }

  closeModalBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('show')) closeModal();
  });

  // Initial render
  render();
});
