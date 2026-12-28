"use strict";

const GITHUB_API = "https://api.github.com";
const ORGANIZATION = "Persian-Caesar";

const projectsContainer = document.getElementById("featured-projects");
const teamContainer = document.getElementById("team-container");

// Curated projects — stats loaded from GitHub API.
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

// Core team only — founder + Ali + Zahra.
// github must be the username (not a full URL) so the API path works.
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

async function githubFetch(path) {
    const response = await fetch(`${GITHUB_API}${path}`, {
        headers: {
            Accept: "application/vnd.github+json"
        }
    });

    if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status} (${path})`);
    }

    return response.json();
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

async function loadProjects() {
    try {
        // Load in small batches to avoid unauthenticated GitHub rate limits.
        const results = [];
        const batchSize = 4;
        for (let i = 0; i < FEATURED_PROJECTS.length; i += batchSize) {
            const batch = FEATURED_PROJECTS.slice(i, i + batchSize);
            const batchResults = await Promise.allSettled(
                batch.map(async (project) => {
                    const repo = await githubFetch(`/repos/${project.owner}/${project.name}`);
                    return { project, repo };
                })
            );
            results.push(...batchResults);
        }

        projectsContainer.replaceChildren();
        let displayed = 0;

        results.forEach((result) => {
            if (result.status !== "fulfilled") return;
            const { project, repo } = result.value;
            if (repo.private) return;
            projectsContainer.appendChild(createProjectCard(project, repo));
            displayed++;
        });

        if (!displayed) {
            projectsContainer.textContent =
                "Unable to load public projects. Please visit our GitHub organization.";
        }
    } catch (error) {
        console.error("Project loading failed:", error);
        projectsContainer.textContent =
            "Unable to load projects. Please visit our GitHub organization.";
    }
}

async function loadOrganizationStats() {
    const setStat = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    try {
        // Prefer a single org payload for repo count, then sum stars/forks from public repos.
        const [org, repos] = await Promise.all([
            githubFetch(`/orgs/${ORGANIZATION}`),
            githubFetch(`/orgs/${ORGANIZATION}/repos?per_page=100&sort=updated&type=public`)
        ]);

        const publicRepos = Array.isArray(repos)
            ? repos.filter((repo) => !repo.fork && !repo.private)
            : [];

        const totalStars = publicRepos.reduce(
            (sum, repo) => sum + (repo.stargazers_count || 0),
            0
        );
        const totalForks = publicRepos.reduce(
            (sum, repo) => sum + (repo.forks_count || 0),
            0
        );

        const repoCount =
            typeof org.public_repos === "number"
                ? org.public_repos
                : publicRepos.length;

        setStat("repo-count", formatNumber(repoCount));
        setStat("total-stars", formatNumber(totalStars));
        setStat("total-forks", formatNumber(totalForks));
    } catch (error) {
        console.error("Statistics loading failed:", error);
        setStat("repo-count", "—");
        setStat("total-stars", "—");
        setStat("total-forks", "—");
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

    if (!login) {
        return {
            ...member,
            avatar: null,
            githubUrl: null
        };
    }

    try {
        const profile = await githubFetch(`/users/${encodeURIComponent(login)}`);
        return {
            ...member,
            avatar: profile.avatar_url,
            githubUrl: profile.html_url,
            website:
                member.website ||
                (profile.blog && profile.blog.trim() ? profile.blog.trim() : null)
        };
    } catch (error) {
        console.warn("Failed to load GitHub profile:", login, error);
        return {
            ...member,
            avatar: `https://github.com/${login}.png`,
            githubUrl: `https://github.com/${login}`
        };
    }
}

async function loadTeam() {
    teamContainer.replaceChildren();

    const coreResolved = await Promise.all(CORE_TEAM.map(resolveCoreMember));
    coreResolved.forEach((member) => {
        teamContainer.appendChild(buildMemberCard(member));
    });

    // Optional: list other public org members as secondary (GitHub Organization Member).
    try {
        const publicMembers = await githubFetch(
            `/orgs/${ORGANIZATION}/public_members?per_page=100`
        );

        const coreLogins = new Set(
            CORE_TEAM.map((m) => normalizeGithubLogin(m.github)).filter(Boolean).map((l) => l.toLowerCase())
        );

        const extra = publicMembers.filter(
            (user) => !coreLogins.has(user.login.toLowerCase())
        );

        if (extra.length === 0) return;

        const profiles = await Promise.allSettled(
            extra.map((member) => githubFetch(`/users/${encodeURIComponent(member.login)}`))
        );

        profiles.forEach((result) => {
            if (result.status !== "fulfilled") return;
            const user = result.value;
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

document.getElementById("current-year").textContent = new Date().getFullYear();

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
