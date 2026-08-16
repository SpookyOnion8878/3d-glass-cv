/** Content panel renderers for each CV section */

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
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
        // invalid URL — ignore
    }
    return null;
}

function displayUrl(url) {
    const safe = safeUrl(url);
    return safe ? safe.replace(/^https?:\/\//, '') : '';
}

function renderAbout(profile, projects, skills) {
    const skillCount = skills.reduce((sum, cat) => sum + cat.skills.length, 0);
    const featuredProjects = projects.filter(p => p.featured).length;

    return `
        <div class="about-hero">
            <div class="about-avatar">${escapeHtml(profile.avatar_emoji)}</div>
            <h2 class="about-name">${escapeHtml(profile.name)}</h2>
            <p class="about-title">${escapeHtml(profile.title)}</p>
            <p class="about-tagline">"${escapeHtml(profile.tagline)}"</p>
        </div>
        <p class="about-bio">${escapeHtml(profile.bio)}</p>
        <div class="about-stats">
            <div class="stat-card">
                <div class="stat-value">${profile.years_experience}+</div>
                <div class="stat-label">Years Experience</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${skillCount}</div>
                <div class="stat-label">Skills</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${featuredProjects}</div>
                <div class="stat-label">Featured Projects</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${escapeHtml(profile.contact.location.split(',')[0])}</div>
                <div class="stat-label">Based In</div>
            </div>
        </div>
    `;
}

function renderSkills(skills) {
    const categories = skills.map(cat => `
        <div class="skill-category">
            <h3>${escapeHtml(cat.category)}</h3>
            ${cat.skills.map(skill => `
                <div class="skill-item">
                    <span class="skill-icon">${escapeHtml(skill.icon)}</span>
                    <div class="skill-info">
                        <div class="skill-name">${escapeHtml(skill.name)}</div>
                        <div class="skill-bar">
                            <div class="skill-fill" style="width: ${skill.level}%"></div>
                        </div>
                    </div>
                    <span class="skill-level">${skill.level}%</span>
                </div>
            `).join('')}
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h2>Skills</h2>
            <p>Technologies and tools in the spooky toolkit.</p>
        </div>
        ${categories}
    `;
}

function renderExperience(experience) {
    const items = experience.map(exp => `
        <div class="timeline-item">
            <h3>${escapeHtml(exp.title)}</h3>
            <div class="company">${escapeHtml(exp.company)} · ${escapeHtml(exp.location)}</div>
            <div class="dates">${escapeHtml(exp.start_date)} — ${exp.end_date ? escapeHtml(exp.end_date) : 'Present'}</div>
            <p class="description">${escapeHtml(exp.description)}</p>
            <ul>${exp.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h2>Experience</h2>
            <p>A journey through the shadows of software development.</p>
        </div>
        ${items}
    `;
}

function renderEducation(education) {
    const items = education.map(edu => `
        <div class="timeline-item">
            <h3>${escapeHtml(edu.degree)}</h3>
            <div class="company">${escapeHtml(edu.institution)} · ${escapeHtml(edu.location)}</div>
            <div class="dates">${escapeHtml(edu.start_date)} — ${escapeHtml(edu.end_date)}</div>
            <p class="description">${escapeHtml(edu.description)}</p>
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h2>Education</h2>
            <p>Academic roots in computer science and creative media.</p>
        </div>
        ${items}
    `;
}

function renderProjects(projects) {
    const cards = projects.map(proj => `
        <div class="project-card ${proj.featured ? 'featured' : ''}">
            <h3>
                ${escapeHtml(proj.name)}
                ${proj.featured ? '<span class="featured-badge">Featured</span>' : ''}
            </h3>
            <p>${escapeHtml(proj.description)}</p>
            <div class="project-tech">
                ${proj.technologies.map(t => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="project-links">
                ${safeUrl(proj.url) ? `<a href="${escapeHtml(safeUrl(proj.url))}" target="_blank" rel="noopener">Live Demo →</a>` : ''}
                ${safeUrl(proj.github) ? `<a href="${escapeHtml(safeUrl(proj.github))}" target="_blank" rel="noopener">GitHub →</a>` : ''}
            </div>
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h2>Projects</h2>
            <p>Selected works from the dark laboratory.</p>
        </div>
        ${cards}
    `;
}

function renderContact(contact) {
    return `
        <div class="section-header">
            <h2>Contact</h2>
            <p>Reach out through the fog — let's build something spooky together.</p>
        </div>
        <div class="contact-grid">
            <div class="contact-item">
                <span class="contact-icon">📧</span>
                <div>
                    <div class="contact-label">Email</div>
                    <div class="contact-value"><a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a></div>
                </div>
            </div>
            <div class="contact-item">
                <span class="contact-icon">📱</span>
                <div>
                    <div class="contact-label">Phone</div>
                    <div class="contact-value">${escapeHtml(contact.phone)}</div>
                </div>
            </div>
            <div class="contact-item">
                <span class="contact-icon">📍</span>
                <div>
                    <div class="contact-label">Location</div>
                    <div class="contact-value">${escapeHtml(contact.location)}</div>
                </div>
            </div>
            <div class="contact-item">
                <span class="contact-icon">🐙</span>
                <div>
                    <div class="contact-label">GitHub</div>
                    <div class="contact-value"><a href="${escapeHtml(safeUrl(contact.github))}" target="_blank" rel="noopener">${escapeHtml(displayUrl(contact.github))}</a></div>
                </div>
            </div>
            <div class="contact-item">
                <span class="contact-icon">💼</span>
                <div>
                    <div class="contact-label">LinkedIn</div>
                    <div class="contact-value"><a href="${escapeHtml(safeUrl(contact.linkedin))}" target="_blank" rel="noopener">${escapeHtml(displayUrl(contact.linkedin))}</a></div>
                </div>
            </div>
            ${safeUrl(contact.website) ? `
            <div class="contact-item">
                <span class="contact-icon">🌐</span>
                <div>
                    <div class="contact-label">Website</div>
                    <div class="contact-value"><a href="${escapeHtml(safeUrl(contact.website))}" target="_blank" rel="noopener">${escapeHtml(displayUrl(contact.website))}</a></div>
                </div>
            </div>` : ''}
        </div>
    `;
}

const RENDERERS = {
    about: (data) => renderAbout(data.profile, data.projects, data.skills),
    skills: (data) => renderSkills(data.skills),
    experience: (data) => renderExperience(data.experience),
    education: (data) => renderEducation(data.education),
    projects: (data) => renderProjects(data.projects),
    contact: (data) => renderContact(data.contact),
};

export function renderPanel(section, data) {
    const renderer = RENDERERS[section];
    if (!renderer) return '<p>Section not found.</p>';
    return renderer(data);
}

export const SECTION_LABELS = {
    about: 'About',
    skills: 'Skills',
    experience: 'Experience',
    education: 'Education',
    projects: 'Projects',
    contact: 'Contact',
};
