/** Content panel renderers for the evidence-backed portfolio. */

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text ?? '';
    return div.innerHTML;
}

/** Validates a URL and only allows http/https — never javascript: or friends. */
function safeUrl(url) {
    if (!url) return null;
    try {
        const parsed = new URL(url);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.toString();
        }
    } catch {
        // Invalid URL — ignore it.
    }
    return null;
}

function displayUrl(url) {
    const safe = safeUrl(url);
    return safe ? safe.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
}

function renderReviewNotice(message) {
    return `
        <div class="review-notice" role="note">
            <span class="review-notice-icon">!</span>
            <div>
                <strong>Review before publishing</strong>
                <p>${escapeHtml(message)}</p>
            </div>
        </div>`;
}

function renderAbout(profile, projects, skills) {
    const skillCount = skills.reduce((sum, category) => sum + category.skills.length, 0);

    return `
        ${profile.review_required ? renderReviewNotice('Replace the name and confirm the professional title and summary. No employment or education claims were inferred from repository code.') : ''}
        <div class="about-hero">
            <div class="about-avatar">${escapeHtml(profile.avatar_emoji)}</div>
            <h2 class="about-name">${escapeHtml(profile.name)}</h2>
            <p class="about-title">${escapeHtml(profile.title)}</p>
            <p class="about-tagline">“${escapeHtml(profile.tagline)}”</p>
        </div>
        <p class="about-bio">${escapeHtml(profile.bio)}</p>
        <div class="about-stats">
            <div class="stat-card">
                <div class="stat-value">${projects.length}</div>
                <div class="stat-label">Source Repositories</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${skillCount}</div>
                <div class="stat-label">Code-Evidenced Skills</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">AI</div>
                <div class="stat-label">Applied Workflows</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">E2E</div>
                <div class="stat-label">Product Delivery</div>
            </div>
        </div>
    `;
}

function renderSkills(skills) {
    const categories = skills.map(category => `
        <div class="skill-category">
            <h3>${escapeHtml(category.category)}</h3>
            ${category.skills.map(skill => `
                <div class="skill-item">
                    <span class="skill-mark">${escapeHtml(skill.icon)}</span>
                    <div class="skill-info">
                        <div class="skill-name">${escapeHtml(skill.name)}</div>
                        <div class="skill-evidence">${escapeHtml(skill.evidence)}</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h2>Capabilities</h2>
            <p>Technologies are listed only where the local repositories provide implementation evidence.</p>
        </div>
        ${categories}
    `;
}

function renderProject(projects, projectId) {
    const project = projects.find(item => item.id === projectId);
    if (!project) return '<p>Project not found.</p>';

    const repositoryUrl = safeUrl(project.github);
    const liveUrl = safeUrl(project.url);

    return `
        <div class="section-header">
            <p class="section-kicker">${escapeHtml(project.source_repository)}</p>
            <h2>${escapeHtml(project.name)}</h2>
            <p>${escapeHtml(project.description)}</p>
        </div>
        <div class="project-card featured project-detail">
            <div class="project-meta">
                <span class="featured-badge">Repository verified</span>
                <span class="source-note">Claims derived from local source and tests</span>
            </div>
            <h3>Implemented scope</h3>
            <ul class="project-highlights">
                ${project.highlights.map(highlight => `<li>${escapeHtml(highlight)}</li>`).join('')}
            </ul>
            <h3 class="stack-heading">Technology stack</h3>
            <div class="project-tech">
                ${project.technologies.map(technology => `<span class="tech-tag">${escapeHtml(technology)}</span>`).join('')}
            </div>
            <div class="project-links">
                ${repositoryUrl ? `<a href="${escapeHtml(repositoryUrl)}" target="_blank" rel="noopener">View repository →</a>` : ''}
                ${liveUrl ? `<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener">Live product →</a>` : ''}
            </div>
        </div>
    `;
}

function renderContactItem(icon, label, value, href = null) {
    const safeHref = href ? (href.startsWith('mailto:') ? href : safeUrl(href)) : null;
    const hasValue = Boolean(value);
    const displayedValue = hasValue ? value : 'Add and verify before publishing';

    return `
        <div class="contact-item needs-review">
            <span class="contact-icon">${escapeHtml(icon)}</span>
            <div class="contact-content">
                <div class="contact-label">${escapeHtml(label)} <span class="review-badge">Review</span></div>
                <div class="contact-value">
                    ${safeHref && hasValue
                        ? `<a href="${escapeHtml(safeHref)}" ${safeHref.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${escapeHtml(displayedValue)}</a>`
                        : escapeHtml(displayedValue)}
                </div>
            </div>
        </div>`;
}

function renderContact(contact) {
    const github = safeUrl(contact.github);

    return `
        <div class="section-header">
            <h2>Contact</h2>
            <p>Personal fields are deliberately incomplete so placeholder data cannot be mistaken for verified contact information.</p>
        </div>
        ${renderReviewNotice('Confirm the GitHub account inferred from the three repository remotes, then add your preferred public email, phone, location, LinkedIn, and website.')}
        <div class="contact-grid">
            ${renderContactItem('✉', 'Email', contact.email, contact.email ? `mailto:${contact.email}` : null)}
            ${renderContactItem('☎', 'Phone', contact.phone)}
            ${renderContactItem('⌖', 'Location', contact.location)}
            ${renderContactItem('GH', 'GitHub', github ? displayUrl(github) : null, github)}
            ${renderContactItem('IN', 'LinkedIn', contact.linkedin ? displayUrl(contact.linkedin) : null, contact.linkedin)}
            ${renderContactItem('↗', 'Website', contact.website ? displayUrl(contact.website) : null, contact.website)}
        </div>
    `;
}

const RENDERERS = {
    about: data => renderAbout(data.profile, data.projects, data.skills),
    skills: data => renderSkills(data.skills),
    konstruk: data => renderProject(data.projects, 'proj-konstruk'),
    talentflow: data => renderProject(data.projects, 'proj-talentflow'),
    alpha: data => renderProject(data.projects, 'proj-alpha'),
    contact: data => renderContact(data.contact),
};

export function renderPanel(section, data) {
    const renderer = RENDERERS[section];
    if (!renderer) return '<p>Section not found.</p>';
    return renderer(data);
}

export const SECTION_LABELS = {
    about: 'About',
    skills: 'Capabilities',
    konstruk: 'Konstruk AI',
    talentflow: 'TalentFlow',
    alpha: 'Alpha LP',
    contact: 'Contact',
};
