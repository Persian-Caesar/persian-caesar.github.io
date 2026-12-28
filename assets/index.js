"use strict";

/**
 * Persian Caesar — site data & GitHub loaders
 * Strategy: network-first on every refresh → update cache on success.
 * On rate-limit / network error → read cache → else use FALLBACK_* raw data.
 */

const GITHUB_API = "https://api.github.com";
const ORGANIZATION = "Persian-Caesar";
const CACHE_PREFIX = "pc-gh-cache:v2:";

const projectsContainer = document.getElementById("featured-projects");
const teamContainer = document.getElementById("team-container");
const clientContainer = document.getElementById("client-projects");

const memoryCache = new Map();

// ---------------------------------------------------------------------------
// Curated site data (manage content here)
// ---------------------------------------------------------------------------

const FEATURED_PROJECTS = [
    {
        owner: "Persian-Caesar",
        name: "All-For-One-Bot",
        description:
            "A multifunctional Discord bot combining music playback, moderation, server management, and community utilities."
    },
    {
        owner: "Persian-Caesar",
        name: "Ticker-Boy",
        description:
            "An advanced Discord ticket management system with configurable workflows, commands, and a management dashboard."
    },
    {
        owner: "Persian-Caesar",
        name: "Padio",
        description:
            "A TypeScript-powered Discord radio bot designed for high-quality online radio streaming and voice-channel experiences."
    },
    {
        owner: "Persian-Caesar",
        name: "DJ-Boy",
        description:
            "A Discord music player featuring custom voice-channel functionality and music playback management."
    },
    {
        owner: "aparatjs",
        name: "aparat.js",
        description:
            "A Node.js and TypeScript package providing programmatic access to Aparat platform services."
    },
    {
        owner: "Persian-Caesar",
        name: "rubika.js",
        description:
            "A TypeScript library for building bots and integrations with the Rubika messaging platform."
    },
    {
        owner: "Persian-Caesar",
        name: "bale.js",
        description:
            "A Node.js and TypeScript library for developing bots and integrating with the Bale messaging platform."
    },
    {
        owner: "Persian-Caesar",
        name: "Liquid-Glass",
        description:
            "A React component project exploring liquid glass and modern glassmorphism visual effects."
    },
    {
        owner: "Persian-Caesar",
        name: "chatbot",
        description:
            "A lightweight TypeScript chatbot engine with conversational memory, Persian language features, and extensible responses."
    },
    {
        owner: "Persian-Caesar",
        name: "snowflake-id",
        description:
            "A TypeScript Snowflake ID generator for creating unique, distributed identifiers."
    },
    {
        owner: "Persian-Caesar",
        name: "discord-player",
        description:
            "A custom Discord music player package maintained within the Persian Caesar ecosystem."
    }
];

const CLIENT_PROJECTS = [
    {
        title: "Arta Omran Varaq",
        status: "Completed",
        description:
            "Full website design and development for Arta Omran Varaq, a construction and sheet-metal company. Modern, responsive corporate presence with clear product presentation.",
        links: [{ label: "Visit Website", url: "https://a-o-v.ir" }]
    },
    {
        title: "Steel Koohestan",
        status: "Completed",
        description:
            "Corporate website for Steel Koohestan, an industrial steel manufacturer in Iran. Focused on branding, product clarity, and performance.",
        links: [{ label: "Visit Website", url: "https://msteelk.ir" }]
    },
    {
        title: "Daramet Platform Bot",
        status: "Completed",
        description:
            "Custom Discord management bot for the Daramet platform, delivered with Awizhe — moderation, operational workflows, and product-specific tooling.",
        links: [
            { label: "Daramet", url: "https://daramet.com" },
            { label: "Awizhe", url: "https://awizhe.com" }
        ]
    },
    {
        title: "Arbitrage Bot",
        status: "Completed",
        description:
            "Custom arbitrage trading bot for a client — monitoring price gaps across markets, automated decision logic, and operational alerts tailored to the client's workflow.",
        links: []
    },
    {
        title: "Partnership & Moderation Bots",
        status: "Completed",
        description:
            "Multiple private Discord management bots for client communities: partnership banner exchange, anti-link/spam, custom commands, member moderation, and DM-based ticket systems.",
        links: []
    },
    {
        title: "Utility & Ticket Systems",
        status: "Completed",
        description:
            "Client Discord utility bots featuring department ticket menus, custom embeds, auto-reactions, welcome flows, and lightweight server automation.",
        links: []
    },
    {
        title: "Music & Panel Bots",
        status: "Completed",
        description:
            "Dedicated music and control-panel bots for client servers — permanent interactive panels, playback controls, and stable voice-channel experiences.",
        links: []
    },
    {
        title: "File Sharing & Upload Bots",
        status: "Completed",
        description:
            "Secure Discord file-upload bots with unique share codes, ticket support, custom welcome images, and administrative tooling for client servers.",
        links: []
    }
];

const CORE_TEAM = [
    {
        name: "Sobhan-SRZA",
        displayName: "Sobhan Rasoulzadeh Asl",
        teamRole: "Founder",
        jobTitle: "Lead Developer",
        bio: "Software developer focused on backend systems, web applications, APIs, bots, and open-source projects. Founder of Persian Caesar.",
        github: "Sobhan-SRZA",
        website: "https://srza.ir"
    },
    {
        name: "Ali Taghizadeh",
        displayName: "Ali Taghizadeh",
        teamRole: "Core Member",
        jobTitle: "Frontend Developer",
        bio: "Core team member specializing in frontend development, responsive interfaces, and modern web experiences.",
        github: "Ali-Taghizadeeh",
        website: "https://ali-taghizadeh.ir/"
    },
    {
        name: "Zahra Salmanzadeh",
        displayName: "Zahra Salmanzadeh",
        teamRole: "Core Member",
        jobTitle: "Frontend Developer",
        bio: "Core team member specializing in frontend development, UI implementation, and user-facing product work.",
        github: "smzzahra099-maker",
        website: null
    }
];

// Raw fallback when GitHub is unreachable / rate-limited and no cache exists.
// Values reflect public data as of late 2026; UI stays complete offline from API.
const FALLBACK_ORG = {
    public_repos: 12
};

const FALLBACK_ORG_REPOS = [
    {
        name: "All-For-One-Bot",
        full_name: "Persian-Caesar/All-For-One-Bot",
        html_url: "https://github.com/Persian-Caesar/All-For-One-Bot",
        description: "This source is full discord bot and can do anything you want.",
        language: "TypeScript",
        stargazers_count: 155,
        forks_count: 97,
        updated_at: "2026-12-19T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "Ticker-Boy",
        full_name: "Persian-Caesar/Ticker-Boy",
        html_url: "https://github.com/Persian-Caesar/Ticker-Boy",
        description: "Ticket system bot with commands, dashboard, and easy guild setup.",
        language: "JavaScript",
        stargazers_count: 75,
        forks_count: 16,
        updated_at: "2026-12-14T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "Padio",
        full_name: "Persian-Caesar/Padio",
        html_url: "https://github.com/Persian-Caesar/Padio",
        description: "Advanced radio bot for Discord voice channels.",
        language: "TypeScript",
        stargazers_count: 6,
        forks_count: 1,
        updated_at: "2026-08-07T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "DJ-Boy",
        full_name: "Persian-Caesar/DJ-Boy",
        html_url: "https://github.com/Persian-Caesar/DJ-Boy",
        description: "Music player on discord with custom channel feature.",
        language: "TypeScript",
        stargazers_count: 3,
        forks_count: 1,
        updated_at: "2026-12-06T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "chatbot",
        full_name: "Persian-Caesar/chatbot",
        html_url: "https://github.com/Persian-Caesar/chatbot",
        description: "A TypeScript-based chatbot package for Persian Caesar.",
        language: "TypeScript",
        stargazers_count: 1,
        forks_count: 0,
        updated_at: "2026-02-08T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "discord-player",
        full_name: "Persian-Caesar/discord-player",
        html_url: "https://github.com/Persian-Caesar/discord-player",
        description: "Lavalink-powered media player package for Discord bots.",
        language: "TypeScript",
        stargazers_count: 2,
        forks_count: 1,
        updated_at: "2026-12-06T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "Liquid-Glass",
        full_name: "Persian-Caesar/Liquid-Glass",
        html_url: "https://github.com/Persian-Caesar/Liquid-Glass",
        description: "Liquid Glass effect component for React.",
        language: "TypeScript",
        stargazers_count: 2,
        forks_count: 0,
        updated_at: "2026-07-25T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "bale.js",
        full_name: "Persian-Caesar/bale.js",
        html_url: "https://github.com/Persian-Caesar/bale.js",
        description: "Node.js / TypeScript library for building bots on Bale.",
        language: "TypeScript",
        stargazers_count: 2,
        forks_count: 0,
        updated_at: "2026-11-23T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "rubika.js",
        full_name: "Persian-Caesar/rubika.js",
        html_url: "https://github.com/Persian-Caesar/rubika.js",
        description: "TypeScript library for Rubika messaging platform integrations.",
        language: "TypeScript",
        stargazers_count: 1,
        forks_count: 0,
        updated_at: "2026-11-13T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    },
    {
        name: "snowflake-id",
        full_name: "Persian-Caesar/snowflake-id",
        html_url: "https://github.com/Persian-Caesar/snowflake-id",
        description: "TypeScript Snowflake ID generator.",
        language: "TypeScript",
        stargazers_count: 0,
        forks_count: 0,
        updated_at: "2026-01-01T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    }
];

const FALLBACK_EXTERNAL_REPOS = {
    "aparatjs/aparat.js": {
        name: "aparat.js",
        full_name: "aparatjs/aparat.js",
        html_url: "https://github.com/aparatjs/aparat.js",
        description: "Aparat website services in one free npm package.",
        language: "TypeScript",
        stargazers_count: 8,
        forks_count: 1,
        updated_at: "2026-01-01T00:00:00Z",
        private: false,
        fork: false,
        archived: false
    }
};

const FALLBACK_USERS = {
    "Sobhan-SRZA": {
        login: "Sobhan-SRZA",
        name: "Sobhan Rasoulzadeh Asl",
        avatar_url: "https://github.com/Sobhan-SRZA.png",
        html_url: "https://github.com/Sobhan-SRZA",
        blog: "https://srza.ir",
        bio: "Founder of Persian Caesar"
    },
    "Ali-Taghizadeeh": {
        login: "Ali-Taghizadeeh",
        name: "Ali Taghizadeh",
        avatar_url: "https://github.com/Ali-Taghizadeeh.png",
        html_url: "https://github.com/Ali-Taghizadeeh",
        blog: "https://ali-taghizadeh.ir/",
        bio: "Frontend Developer"
    },
    "smzzahra099-maker": {
        login: "smzzahra099-maker",
        name: "Zahra Salmanzadeh",
        avatar_url: "https://github.com/smzzahra099-maker.png",
        html_url: "https://github.com/smzzahra099-maker",
        blog: "",
        bio: "Frontend Developer"
    }
};

// ---------------------------------------------------------------------------
// Cache helpers — network-first, always refresh when online
// ---------------------------------------------------------------------------

function readCache(key) {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.data !== undefined ? parsed.data : null;
    } catch {
        return null;
    }
}

function writeCache(key, data) {
    try {
        localStorage.setItem(
            CACHE_PREFIX + key,
            JSON.stringify({ savedAt: Date.now(), data })
        );
    } catch {
        /* private mode / quota */
    }
}

/**
 * Network-first fetch.
 * - Success: update memory + localStorage, return fresh data
 * - Failure (incl. rate limit): memory → localStorage → null
 */
async function githubFetch(path) {
    const cacheKey = path;

    if (memoryCache.has(cacheKey)) {
        return memoryCache.get(cacheKey);
    }

    try {
        const response = await fetch(`${GITHUB_API}${path}`, {
            headers: { Accept: "application/vnd.github+json" }
        });

        if (response.ok) {
            const data = await response.json();
            memoryCache.set(cacheKey, data);
            writeCache(cacheKey, data);
            return data;
        }

        // Rate limit or other HTTP error — fall through to cache
        console.warn(`GitHub ${response.status} for ${path}; using cache/fallback`);
    } catch (error) {
        console.warn(`GitHub network error for ${path}:`, error);
    }

    const cached = readCache(cacheKey);
    if (cached !== null) {
        memoryCache.set(cacheKey, cached);
        return cached;
    }

    return null;
}

function normalizeGithubLogin(value) {
    if (!value) return null;
    const trimmed = String(value).trim();
    if (!trimmed) return null;
    try {
        if (trimmed.startsWith("http")) {
            const url = new URL(trimmed);
            const parts = url.pathname.split("/").filter(Boolean);
            return parts[0] || null;
        }
    } catch {
        /* ignore */
    }
    return trimmed.replace(/^@/, "");
}

function createLink(url, label) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
}

function formatNumber(number) {
    return new Intl.NumberFormat("en-US", {
        notation: number >= 1000 ? "compact" : "standard",
        maximumFractionDigits: 1
    }).format(number || 0);
}

function createProjectCard(project, repo) {
    const card = document.createElement("article");
    card.className = "repo-card";

    const top = document.createElement("div");
    top.className = "repo-top";

    const language = document.createElement("span");
    language.className = "repo-language";
    language.textContent = repo.language || "Open Source";

    const visibility = document.createElement("span");
    visibility.className = "repo-language";
    visibility.textContent = repo.archived ? "Archived" : "Public";

    top.append(language, visibility);

    const heading = document.createElement("h3");
    heading.appendChild(createLink(repo.html_url, project.name));

    const description = document.createElement("p");
    description.textContent =
        project.description || repo.description || "Open-source software project.";

    const stats = document.createElement("div");
    stats.className = "repo-stats";

    const stars = document.createElement("span");
    stars.textContent = `★ ${formatNumber(repo.stargazers_count)}`;

    const forks = document.createElement("span");
    forks.textContent = `⑂ ${formatNumber(repo.forks_count)}`;

    const updated = document.createElement("span");
    updated.textContent = `Updated ${new Date(repo.updated_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short"
    })}`;

    stats.append(stars, forks, updated);
    card.append(top, heading, description, stats);
    return card;
}

function resolveFeaturedRepo(project, orgRepos) {
    const key = `${project.owner}/${project.name}`.toLowerCase();

    if (Array.isArray(orgRepos)) {
        const found = orgRepos.find(
            (repo) => (repo.full_name || "").toLowerCase() === key
        );
        if (found) return found;
    }

    const fallbackOrg = FALLBACK_ORG_REPOS.find(
        (repo) => repo.full_name.toLowerCase() === key
    );
    if (fallbackOrg) return fallbackOrg;

    return FALLBACK_EXTERNAL_REPOS[key] || null;
}

async function loadProjects() {
    if (!projectsContainer) return;

    try {
        let orgRepos = await githubFetch(
            `/orgs/${ORGANIZATION}/repos?per_page=100&sort=updated&type=public`
        );

        if (!Array.isArray(orgRepos)) {
            orgRepos = FALLBACK_ORG_REPOS;
        }

        const results = [];

        for (const project of FEATURED_PROJECTS) {
            let repo = resolveFeaturedRepo(project, orgRepos);

            if (!repo) {
                const live = await githubFetch(`/repos/${project.owner}/${project.name}`);
                if (live) repo = live;
            }

            if (repo && !repo.private) {
                results.push({ project, repo });
            }
        }

        projectsContainer.replaceChildren();

        if (!results.length) {
            // Last resort: render from pure fallback list
            FEATURED_PROJECTS.forEach((project) => {
                const repo = resolveFeaturedRepo(project, FALLBACK_ORG_REPOS);
                if (repo) {
                    projectsContainer.appendChild(createProjectCard(project, repo));
                }
            });
            return;
        }

        results.forEach(({ project, repo }) => {
            projectsContainer.appendChild(createProjectCard(project, repo));
        });
    } catch (error) {
        console.error("Project loading failed:", error);
        projectsContainer.replaceChildren();
        FEATURED_PROJECTS.forEach((project) => {
            const repo = resolveFeaturedRepo(project, FALLBACK_ORG_REPOS);
            if (repo) {
                projectsContainer.appendChild(createProjectCard(project, repo));
            }
        });
    }
}

async function loadOrganizationStats() {
    const setStat = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    try {
        const [org, repos] = await Promise.all([
            githubFetch(`/orgs/${ORGANIZATION}`),
            githubFetch(`/orgs/${ORGANIZATION}/repos?per_page=100&sort=updated&type=public`)
        ]);

        const repoList = Array.isArray(repos) ? repos : FALLBACK_ORG_REPOS;
        const publicRepos = repoList.filter((repo) => !repo.fork && !repo.private);

        const totalStars = publicRepos.reduce(
            (sum, repo) => sum + (repo.stargazers_count || 0),
            0
        );
        const totalForks = publicRepos.reduce(
            (sum, repo) => sum + (repo.forks_count || 0),
            0
        );

        const repoCount =
            org && typeof org.public_repos === "number"
                ? org.public_repos
                : FALLBACK_ORG.public_repos;

        setStat("repo-count", formatNumber(repoCount));
        setStat("total-stars", formatNumber(totalStars));
        setStat("total-forks", formatNumber(totalForks));
    } catch (error) {
        console.error("Statistics loading failed:", error);
        const publicRepos = FALLBACK_ORG_REPOS.filter((r) => !r.fork);
        setStat("repo-count", formatNumber(FALLBACK_ORG.public_repos));
        setStat(
            "total-stars",
            formatNumber(publicRepos.reduce((s, r) => s + r.stargazers_count, 0))
        );
        setStat(
            "total-forks",
            formatNumber(publicRepos.reduce((s, r) => s + r.forks_count, 0))
        );
    }
}

function buildMemberCard(member) {
    const card = document.createElement("article");
    card.className = "member";

    const media = document.createElement("div");
    media.className = "member-media";

    if (member.avatar) {
        const avatar = document.createElement("img");
        avatar.src = member.avatar;
        avatar.alt = `${member.displayName || member.name} profile picture`;
        avatar.loading = "lazy";
        avatar.referrerPolicy = "no-referrer";
        avatar.width = 112;
        avatar.height = 112;
        media.appendChild(avatar);
    } else {
        const placeholder = document.createElement("div");
        placeholder.className = "member-placeholder";
        placeholder.textContent = (member.displayName || member.name).charAt(0).toUpperCase();
        media.appendChild(placeholder);
    }

    card.appendChild(media);

    const heading = document.createElement("h3");
    heading.textContent = member.displayName || member.name;

    const role = document.createElement("div");
    role.className = "role";
    if (member.teamRole && member.jobTitle) {
        role.innerHTML = `<span class="team-role">${member.teamRole}</span><span class="role-sep">·</span><span class="job-title">${member.jobTitle}</span>`;
    } else {
        role.textContent = member.role || member.jobTitle || "Team Member";
    }

    const bio = document.createElement("p");
    bio.textContent = member.bio;

    const links = document.createElement("div");
    links.className = "member-links";

    if (member.githubUrl) {
        links.appendChild(createLink(member.githubUrl, "GitHub"));
    }

    if (member.website) {
        const website = member.website.startsWith("http")
            ? member.website
            : `https://${member.website}`;
        try {
            const parsed = new URL(website);
            if (["https:", "http:"].includes(parsed.protocol)) {
                links.appendChild(createLink(parsed.href, "Website"));
            }
        } catch {
            console.warn("Invalid website:", member.name);
        }
    }

    card.append(heading, role, bio, links);
    return card;
}

async function resolveCoreMember(member) {
    const login = normalizeGithubLogin(member.github);
    const fallback = login ? FALLBACK_USERS[login] : null;

    if (!login) {
        return {
            ...member,
            avatar: null,
            githubUrl: null
        };
    }

    const profile = await githubFetch(`/users/${encodeURIComponent(login)}`);

    if (profile) {
        return {
            ...member,
            avatar: profile.avatar_url,
            githubUrl: profile.html_url,
            website:
                member.website ||
                (profile.blog && profile.blog.trim() ? profile.blog.trim() : null)
        };
    }

    if (fallback) {
        return {
            ...member,
            avatar: fallback.avatar_url,
            githubUrl: fallback.html_url,
            website: member.website || (fallback.blog ? fallback.blog : null)
        };
    }

    return {
        ...member,
        avatar: `https://github.com/${login}.png`,
        githubUrl: `https://github.com/${login}`
    };
}

async function loadTeam() {
    if (!teamContainer) return;

    teamContainer.replaceChildren();

    const coreResolved = await Promise.all(CORE_TEAM.map(resolveCoreMember));
    coreResolved.forEach((member) => {
        teamContainer.appendChild(buildMemberCard(member));
    });

    try {
        const publicMembers = await githubFetch(
            `/orgs/${ORGANIZATION}/public_members?per_page=100`
        );

        if (!Array.isArray(publicMembers) || !publicMembers.length) return;

        const coreLogins = new Set(
            CORE_TEAM.map((m) => normalizeGithubLogin(m.github))
                .filter(Boolean)
                .map((l) => l.toLowerCase())
        );

        const extra = publicMembers.filter(
            (user) => !coreLogins.has(user.login.toLowerCase())
        );

        const profiles = await Promise.all(
            extra.map(async (member) => {
                const profile = await githubFetch(
                    `/users/${encodeURIComponent(member.login)}`
                );
                return (
                    profile || {
                        login: member.login,
                        name: member.login,
                        avatar_url: member.avatar_url || `https://github.com/${member.login}.png`,
                        html_url: member.html_url || `https://github.com/${member.login}`,
                        blog: "",
                        bio: ""
                    }
                );
            })
        );

        profiles.forEach((user) => {
            if (!user) return;
            teamContainer.appendChild(
                buildMemberCard({
                    name: user.login,
                    displayName: user.name || user.login,
                    teamRole: "Org Member",
                    jobTitle: "Contributor",
                    bio:
                        user.bio ||
                        "Contributor listed on the Persian Caesar GitHub organization.",
                    avatar: user.avatar_url,
                    githubUrl: user.html_url,
                    website: user.blog && user.blog.trim() ? user.blog.trim() : null
                })
            );
        });
    } catch (error) {
        console.error("Public members loading failed:", error);
    }
}

function loadClientProjects() {
    if (!clientContainer) return;

    clientContainer.replaceChildren();

    CLIENT_PROJECTS.forEach((project) => {
        const card = document.createElement("article");
        card.className = "work-card";

        const status = document.createElement("span");
        status.className = "work-status";
        status.textContent = project.status || "Completed";

        const title = document.createElement("h3");
        title.textContent = project.title;

        const description = document.createElement("p");
        description.textContent = project.description;

        card.append(status, title, description);

        if (project.links && project.links.length) {
            const linksWrap = document.createElement("div");
            linksWrap.className = "work-links";

            project.links.forEach((item, index) => {
                if (index > 0) {
                    const sep = document.createElement("span");
                    sep.className = "muted";
                    sep.textContent = " · ";
                    linksWrap.appendChild(sep);
                }
                linksWrap.appendChild(createLink(item.url, `${item.label} ↗`));
            });

            card.appendChild(linksWrap);
        }

        clientContainer.appendChild(card);
    });
}

/** Inject / refresh JSON-LD for team members (SEO). */
function injectTeamStructuredData() {
    const existing = document.getElementById("team-jsonld");
    if (existing) existing.remove();

    const people = CORE_TEAM.map((member) => {
        const login = normalizeGithubLogin(member.github);
        const person = {
            "@type": "Person",
            name: member.displayName || member.name,
            jobTitle: `${member.teamRole} · ${member.jobTitle}`,
            description: member.bio,
            worksFor: {
                "@type": "Organization",
                name: "Persian Caesar",
                url: "https://persiancaesar.ir/"
            }
        };

        if (login) {
            person.sameAs = [`https://github.com/${login}`];
            person.url = member.website || `https://github.com/${login}`;
            person.image = `https://github.com/${login}.png`;
        } else if (member.website) {
            person.url = member.website;
        }

        return person;
    });

    const payload = {
        "@context": "https://schema.org",
        "@graph": people
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "team-jsonld";
    script.textContent = JSON.stringify(payload);
    document.head.appendChild(script);
}

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

const yearEl = document.getElementById("current-year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

loadClientProjects();
injectTeamStructuredData();

Promise.allSettled([loadProjects(), loadOrganizationStats(), loadTeam()]);

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

function closeMenu() {
    if (!menuToggle || !navLinks) return;
    menuToggle.classList.remove("active");
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
}

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.classList.toggle("active");
        navLinks.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (event) => {
        if (!menuToggle.contains(event.target) && !navLinks.contains(event.target)) {
            closeMenu();
        }
    });
}
