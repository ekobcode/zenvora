# Zenvora Admin Dashboard

Multi-page admin dashboard built with HTML5, Bootstrap 5, Bootstrap Icons, shared custom CSS, and minimal vanilla JavaScript.

## Overview

This project is a clean SaaS-style admin dashboard starter designed for static deployment and easy extension. It includes:

- Multi-page layout with shared sidebar, topbar, content area, and footer
- Responsive sidebar behavior for desktop, tablet, and mobile
- Component library pages for common admin UI patterns
- Authentication pages
- Interactive UI features such as dark mode, notifications, toasts, datatables, and charts

## Tech Stack

- HTML5
- Bootstrap 5
- Bootstrap Icons
- Custom CSS
- Vanilla JavaScript
- Chart.js for chart components

## Project Structure

```text
.
├── index.html
├── analytics.html
├── users.html
├── products.html
├── transactions.html
├── reports.html
├── settings.html
├── logout.html
├── chat.html
├── charts.html
├── tables.html
├── datatables.html
├── forms.html
├── accordion.html
├── tabs.html
├── modal.html
├── offcanvas.html
├── cards.html
├── alerts.html
├── toasts.html
├── pagination.html
├── steps.html
├── placeholder.html
├── auth-login.html
├── auth-register.html
├── auth-forgot-password.html
└── assets
    ├── css
    │   └── style.css
    └── js
        └── main.js
```

## Features

- Fixed desktop sidebar with mobile offcanvas behavior
- Search bar, messages shortcut, notifications drawer, and user dropdown
- Dashboard overview cards, tables, and quick actions
- Dedicated pages for analytics, users, products, transactions, reports, and settings
- Component pages for reusable UI patterns
- Dark mode with saved theme preference
- Interactive notifications panel
- Live toast demo
- Client-side datatable with search, sort, and pagination
- Responsive chart showcase

## Getting Started

No build step is required.

### Option 1: Open directly

Open [index.html](./index.html) in your browser.

### Option 2: Run with a local static server

Using Python:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Deployment

This project is suitable for any static hosting platform, such as:

- GitHub Pages
- Netlify
- Vercel static hosting
- Nginx
- Apache

## Customization Notes

- Main theme, colors, spacing, and responsive behavior live in `assets/css/style.css`
- Shared interactions live in `assets/js/main.js`
- All pages use the same design language and layout shell for consistency

## License

This project is provided for learning, prototyping, and dashboard starter use.
