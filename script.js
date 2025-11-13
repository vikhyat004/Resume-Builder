(function () {
  const nameInput = document.getElementById('name');
  const titleInput = document.getElementById('title');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const locationInput = document.getElementById('location');
  const websiteInput = document.getElementById('website');
  const summaryInput = document.getElementById('summary');
  const skillsInput = document.getElementById('skills');

  const expList = document.getElementById('expList');
  const eduList = document.getElementById('eduList');

  const preview = document.getElementById('preview');
  const templateSelect = document.getElementById('templateSelect');
  const templateBadge = document.getElementById('templateBadge');

  function escapeHtml(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }
  function createEntry(type) {
    const wrapper = document.createElement('div'); wrapper.className = 'entry';
    const a = document.createElement('input'); a.placeholder = (type === 'exp' ? 'Role — Company' : 'Degree — Institution');
    const b = document.createElement('input'); b.placeholder = 'Dates (e.g. 2020 — 2023)';
    const c = document.createElement('input'); c.placeholder = 'Key achievements / short description';
    const rem = document.createElement('button'); rem.className = 'remove'; rem.textContent = 'Remove';
    rem.addEventListener('click', () => { wrapper.remove(); renderPreview(); });
    [a, b, c].forEach(i => i.addEventListener('input', renderPreview));
    wrapper.appendChild(a); wrapper.appendChild(b); wrapper.appendChild(c); wrapper.appendChild(rem);
    return wrapper;
  }

  function addInitial() {
    expList.appendChild(createEntry('exp'));
    eduList.appendChild(createEntry('edu'));
  }


  function collectData() {
    return {
      meta: { template: templateSelect.value, generatedAt: new Date().toISOString() },
      name: nameInput.value,
      title: titleInput.value,
      contact: { email: emailInput.value, phone: phoneInput.value, location: locationInput.value, website: websiteInput.value },
      summary: summaryInput.value,
      skills: (skillsInput.value || '').split(',').map(s => s.trim()).filter(Boolean),
      experience: Array.from(expList.children).map(e => { const [r, d, desc] = e.querySelectorAll('input'); return { role: r.value, dates: d.value, desc: desc.value } }).filter(x => x.role || x.dates || x.desc),
      education: Array.from(eduList.children).map(e => { const [deg, d, desc] = e.querySelectorAll('input'); return { degree: deg.value, dates: d.value, desc: desc.value } }).filter(x => x.degree || x.dates || x.desc)
    };
  }


  function renderPreview() {
    const data = collectData();
    templateBadge.textContent = 'Template: ' + (templateSelect.selectedOptions[0].text || templateSelect.value);
    preview.className = 'preview ' + templateSelect.value;


    const header = `<div class="pv-top"><div><div class="pv-name">${escapeHtml(data.name || 'Your Name')}</div><div class="pv-title">${escapeHtml(data.title || 'Professional Title')}</div></div><div class="pv-contact">${[data.contact.email, data.contact.phone, data.contact.location, data.contact.website].filter(Boolean).join(' · ') || ''}</div></div>`;


    const summary = `<div class="section"><h3>Summary</h3><div>${escapeHtml(data.summary || 'A concise professional summary highlighting core skills and achievements.')}</div></div>`;


    const skills = `<div class="section"><h3>Skills</h3><div class="skills">${(data.skills.length ? data.skills.map(s => '<div class="skill">' + escapeHtml(s) + '</div>').join('') : '<div class="small">No skills added</div>')}</div></div>`;


    let expHtml = '<div class="section"><h3>Experience</h3>';
    if (data.experience.length === 0) expHtml += '<div class="small">No experience added</div>';
    else data.experience.forEach(e => { expHtml += `<div style="margin-bottom:8px"><div style="font-weight:600">${escapeHtml(e.role || 'Role — Company')} <span style="font-weight:400;color:var(--muted)"> — ${escapeHtml(e.dates || 'dates')}</span></div><div class="small">${escapeHtml(e.desc || 'Short description / achievements')}</div></div>`; });
    expHtml += '</div>';


    let eduHtml = '<div class="section"><h3>Education</h3>';
    if (data.education.length === 0) eduHtml += '<div class="small">No education added</div>';
    else data.education.forEach(e => { eduHtml += `<div style="margin-bottom:8px"><div style="font-weight:600">${escapeHtml(e.degree || 'Degree — Institution')} <span style="font-weight:400;color:var(--muted)"> — ${escapeHtml(e.dates || 'dates')}</span></div><div class="small">${escapeHtml(e.desc || 'Short details')}</div></div>`; });
    eduHtml += '</div>';

    preview.innerHTML = header + summary + skills + expHtml + eduHtml;
  }


  function downloadJson() {
    const data = collectData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = (data.name || 'resume') + '.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  function downloadHtml() {
    const data = collectData();
    const content = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${(data.name || 'Resume')}</title><style>${document.querySelector('link[rel="stylesheet"]').href ? '/* Use the provided styles.css when saving locally */' : ''}</style></head><body>${preview.innerHTML}</body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = (data.name || 'resume') + '.html'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }


  [nameInput, titleInput, emailInput, phoneInput, locationInput, websiteInput, summaryInput, skillsInput].forEach(i => i.addEventListener('input', renderPreview));
  document.getElementById('addExp').addEventListener('click', () => { expList.appendChild(createEntry('exp')); renderPreview(); });
  document.getElementById('addEdu').addEventListener('click', () => { eduList.appendChild(createEntry('edu')); renderPreview(); });
  document.getElementById('exportJson').addEventListener('click', downloadJson);
  document.getElementById('downloadHtml').addEventListener('click', downloadHtml);
  document.getElementById('exportPdf').addEventListener('click', () => { window.print(); });
  document.getElementById('clear').addEventListener('click', () => { if (confirm('Clear all fields?')) { document.querySelectorAll('input,textarea').forEach(i => i.value = ''); expList.innerHTML = ''; eduList.innerHTML = ''; addInitial(); renderPreview(); } });
  templateSelect.addEventListener('change', renderPreview);

  addInitial();
  renderPreview();

  window._collectResumeData = collectData;
})();
