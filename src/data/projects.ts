// Temporary: delete this (and its use in the Sudo Tuesday entry) once the first issue is out.
const sudoTuesdayFirstIssue = ' First issue Tuesday 29 December.';

export interface Project {
  name: string;
  description: string;
  tech: string[];
  github?: string;
  url?: string;
  postSlug?: string;
  status: 'active' | 'maintained' | 'archived' | 'professional';
  featured?: boolean;
  year: string;
  company?: { name: string; url?: string };
  role?: string;
  /** "vendor/package" — drives scripts/fetch-project-stats.mjs and the /projects table's version/installs columns. */
  packagist?: string;
  /** npm package name, same purpose as `packagist` for the one Node project. */
  npmPackage?: string;
  /** "owner/repo" for a project with GitHub releases but no package: supplies the version column, no installs. */
  githubRelease?: string;
  videoPlaylist?: string;
  /** Thumbnail: the project's own social image (og:image), resized, under public/images/projects/. Wins over the post cover; without it the post cover, then a typographic tile. */
  image?: string;
}

export const projects: Project[] = [
  {
    name: 'Truss',
    image: '/images/projects/truss.webp',
    description:
      'Live, zoomable ER diagram viewer for Laravel. Scans your actual database schema, not migration files, and renders it in-app with Mermaid, safe to run in production. Structure only, never data.',
    tech: ['Laravel', 'PHP', 'Database', 'Mermaid'],
    github: 'https://github.com/albertoarena/laravel-truss',
    url: 'https://trussphp.com/?utm_source=albertoarena.it&utm_medium=referral&utm_campaign=projects',
    postSlug: 'introducing-truss',
    status: 'active',
    featured: true,
    year: '2026',
    packagist: 'albertoarena/laravel-truss',
    videoPlaylist: 'https://www.youtube.com/playlist?list=PLdadt28gT2Qc',
  },
  {
    name: 'Filament Truss',
    image: '/images/projects/filament-truss.webp',
    description:
      'Filament plugin that brings Truss\'s live ER diagram into an admin panel as a native page: structure only, gated through Truss\'s own authorization, and themed to match the panel automatically with no build step.',
    tech: ['Laravel', 'PHP', 'Filament', 'Database'],
    github: 'https://github.com/albertoarena/filament-truss',
    url: 'https://trussphp.com/?utm_source=albertoarena.it&utm_medium=referral&utm_campaign=projects',
    postSlug: 'erd-for-filament-without-customer-data',
    status: 'active',
    featured: true,
    year: '2026',
    packagist: 'albertoarena/filament-truss',
  },
  {
    name: 'Homebrew Truss',
    image: '/images/projects/homebrew-truss.webp',
    description:
      'Homebrew tap for the standalone Truss binary: one brew install puts the schema viewer, exporter, doctor and two-database diff on your PATH, with no Laravel app needed. The formula moves to every new Truss release through brew upgrade. Structure only, never data.',
    tech: ['Homebrew', 'PHP', 'CLI', 'Database'],
    github: 'https://github.com/albertoarena/homebrew-truss',
    url: 'https://trussphp.com/binary/installation/?utm_source=albertoarena.it&utm_medium=referral&utm_campaign=projects',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'Cogway',
    image: '/images/projects/cogway.webp',
    description:
      'Interactive explainers for Laravel and PHP. Each page turns one hard-to-picture mechanism, queue retries, eager loading, nested transactions, into a state machine you can drive, scrub and break. Twelve of them, eight Laravel and four core PHP. Static site, no account, nothing running on a server.',
    tech: ['Laravel', 'PHP', 'Astro', 'Developer Tools'],
    url: 'https://cogway.dev/?utm_source=albertoarena.it&utm_medium=referral&utm_campaign=projects',
    postSlug: 'i-thought-i-knew-what-a-savepoint-was',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'Sudo Play',
    image: '/images/projects/sudo-play.webp',
    description:
      'Small macOS menu bar app that picks today\'s Spotify playlist for you, based on the genre you pick and your developer mood, from Friday Deploy to Debugging. The pick is the same all day for everyone. No accounts, no analytics, no tracking.',
    tech: ['NativePHP', 'Laravel', 'PHP', 'Vue', 'macOS'],
    github: 'https://github.com/albertoarena/sudo-play',
    url: 'https://sudoplay.dev/?utm_source=albertoarena.it&utm_medium=referral&utm_campaign=projects',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'Sudo Hire',
    image: '/images/projects/sudo-hire.webp',
    description:
      'Small macOS menu bar app that finds PHP and Laravel jobs you can do from where you live. It reads where each job lets you work from, converts the salary and reads the contract type, then sends one short notification every few hours. No accounts, no server, no telemetry.',
    tech: ['NativePHP', 'Laravel', 'PHP', 'Vue', 'macOS'],
    github: 'https://github.com/albertoarena/sudo-hire',
    url: 'https://sudohire.dev/',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'Sudo Tuesday',
    image: '/images/projects/sudo-tuesday.webp',
    description:
      'A weekly newsletter and site. Every Tuesday it lists the best posts of the week on Laravel, PHP and AI, picked by me.' + sudoTuesdayFirstIssue,
    tech: ['Laravel', 'PHP', 'AI', 'Newsletter'],
    url: 'https://sudotuesday.dev/',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'PHP Lives',
    image: '/images/projects/phplives.webp',
    description:
      'A manifest of real things people shipped with PHP in the last 6 months. Each entry links to its own source and shows the date it shipped.',
    tech: ['PHP', 'Community'],
    github: 'https://github.com/albertoarena/phplives.dev',
    url: 'https://phplives.dev/',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'Try Jev',
    description:
      'Interactive demo of TypeSafe AI\'s Jev: build your own yes/no, pick-one, and rating conditions and see the calibrated probability behind each answer, distribution and all, not just the label.',
    tech: ['AI', 'PHP'],
    url: 'https://tryjev.albertoarena.it/?utm_source=albertoarena.it&utm_medium=referral&utm_campaign=tryjev&utm_content=projects',
    postSlug: 'i-thought-jev-was-fuzzy-logic',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'Laravel Event Sourcing Generator',
    image: '/images/projects/laravel-event-sourcing-generator.webp',
    description:
      'Code scaffolding tool that generates complete domain structures for event-sourced Laravel apps using Spatie\'s library.',
    tech: ['Laravel', 'PHP', 'Event Sourcing'],
    github: 'https://github.com/albertoarena/laravel-event-sourcing-generator',
    url: 'https://albertoarena.github.io/laravel-event-sourcing-generator/',
    postSlug: 'domain-using-spatie-event-sourcing',
    status: 'active',
    featured: true,
    year: '2024',
    packagist: 'albertoarena/laravel-event-sourcing-generator',
  },
  {
    name: 'Claude Laravel Event Sourcing',
    description:
      'Claude Code skill that designs and generates event-sourced Laravel domains via a two-gate workflow: domain modelling conversation and ADR approval before any code is written.',
    tech: ['Laravel', 'PHP', 'Event Sourcing', 'AI', 'Claude'],
    github: 'https://github.com/albertoarena/claude-laravel-event-sourcing',
    url: 'https://github.com/albertoarena/claude-laravel-event-sourcing',
    postSlug: 'ai-laravel-event-sourcing',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'Filament Event Sourcing',
    description:
      'Filament plugin that intercepts create, edit, and delete actions and routes them through Spatie event sourcing aggregates, with per-record event history, a system-wide stored events browser, and projector replay.',
    tech: ['Laravel', 'PHP', 'Filament', 'Event Sourcing', 'Spatie'],
    github: 'https://github.com/albertoarena/filament-event-sourcing',
    url: 'https://albertoarena.github.io/filament-event-sourcing/',
    postSlug: 'introducing-filament-event-sourcing',
    status: 'active',
    featured: true,
    year: '2026',
    packagist: 'albertoarena/filament-event-sourcing',
  },
  {
    name: 'Codemetry',
    description:
      'Git repository analysis tool that converts version control history into meaningful quality metrics with daily indicators.',
    tech: ['Laravel', 'PHP', 'Git'],
    github: 'https://github.com/albertoarena/codemetry',
    url: 'https://albertoarena.github.io/codemetry/',
    postSlug: 'introducing-codemetry',
    status: 'active',
    featured: true,
    year: '2025',
    packagist: 'albertoarena/codemetry',
  },
  {
    name: 'envaudit',
    description:
      'Zero-dependency Node.js CLI tool that audits .env files by comparing them against .env.example to detect missing variables, exposed secrets, and configuration drift before they reach production.',
    tech: ['Node.js', 'JavaScript', 'CLI'],
    github: 'https://github.com/albertoarena/envaudit',
    url: 'https://albertoarena.github.io/envaudit/',
    postSlug: 'introducing-envaudit',
    status: 'active',
    featured: true,
    year: '2026',
    npmPackage: '@albertoarena/envaudit',
  },
  {
    name: 'Laravel Netsons Deploy',
    description:
      'GitHub Actions deployment workflow for Laravel on Netsons shared hosting, supporting both FTP and git clone strategies with zero-downtime release switching.',
    tech: ['Laravel', 'PHP', 'GitHub Actions', 'Deploy'],
    github: 'https://github.com/albertoarena/laravel-netsons-deploy',
    url: 'https://albertoarena.github.io/laravel-netsons-deploy/',
    postSlug: 'laravel-netsons-deploy',
    status: 'active',
    featured: true,
    year: '2026',
    packagist: 'albertoarena/laravel-netsons-deploy',
  },
  {
    name: 'Laravel 64',
    image: '/images/projects/laravel-64.webp',
    description:
      'A very small Laravel-shaped framework in Commodore 64 BASIC V2: a route table, guarded routes with middleware, view templates and a few Artisan commands. Runs in the VICE emulator, with tests. A fun experiment.',
    tech: ['Commodore 64', 'BASIC', 'Laravel', 'Retro'],
    github: 'https://github.com/albertoarena/laravel-c64',
    githubRelease: 'albertoarena/laravel-c64',
    status: 'active',
    featured: true,
    year: '2026',
  },
  {
    name: 'SafariOffice for Accommodations',
    description:
      'The leading B2B platform for accommodations, connecting hospitality businesses with global travel distribution and booking management tools.',
    tech: ['Laravel', 'PHP', 'JavaScript', 'MySQL'],
    url: 'https://www.safarioffice.com/accommodations/',
    status: 'professional',
    featured: true,
    year: '2025–2026',
    company: { name: 'SafariOffice', url: 'https://www.safarioffice.com/' },
  },
  {
    name: 'Midleton Distillery Collection',
    description:
      'Official e-commerce shop for Ireland\'s finest whiskey brands including Jameson, Redbreast, and Midleton Very Rare.',
    tech: ['E-commerce', 'Web Development'],
    url: 'https://midletondistillerycollection.com/',
    status: 'professional',
    featured: true,
    year: '2021–2026',
    company: { name: 'Irish Distillers', url: 'https://www.irishdistillers.ie/' },
  },
  {
    name: 'Jameson Whiskey',
    description:
      'Home of Jameson Irish Whiskey in Ireland, one of the world\'s best-selling Irish whiskeys.',
    tech: ['WordPress', 'PHP', 'JavaScript', 'Vue.js', 'Twig'],
    url: 'https://www.jamesonwhiskey.com/en-ie/',
    status: 'professional',
    featured: true,
    year: '2021–2024',
    company: { name: 'Irish Distillers', url: 'https://www.irishdistillers.ie/' },
  },
  {
    name: 'CSC Portal',
    description:
      'Competence management portal for career development and assessment.',
    tech: ['Laravel', 'PHP', 'JavaScript', 'Vue.js', 'AWS'],
    url: 'https://www.careerspancompetence.com/products',
    status: 'professional',
    featured: true,
    year: '2021–2022',
    company: { name: 'Assessbank Examination Software', url: 'https://www.assessbank.ca/' },
    role: 'Lead developer',
  },
  {
    name: 'Standards Tracker',
    description:
      'Performance management system for schools, tracking teacher standards and appraisals.',
    tech: ['JavaScript', 'PHP', 'CodeIgniter'],
    url: 'https://www.tes.com/for-schools/now-tes/standards-tracker',
    status: 'professional',
    featured: true,
    year: '2015–2021',
    company: { name: 'Educate', url: 'https://www.tes.com/' },
    role: 'Lead developer',
  },
  {
    name: 'Scope Community',
    description:
      'Online community forum for Scope, the UK disability equality charity.',
    tech: ['PHP'],
    url: 'https://forum.scope.org.uk/',
    status: 'professional',
    featured: true,
    year: '2014–2015',
    company: { name: 'MMT Digital', url: 'https://mmtdigital.co.uk/' },
  },
];
