const themeStorageKey = "Zenvora-admin-theme";
const root = document.documentElement;
const systemThemeQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

const getStoredTheme = () => {
  try {
    return window.localStorage.getItem(themeStorageKey);
  } catch {
    return null;
  }
};

const setStoredTheme = (theme) => {
  try {
    window.localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Ignore storage failures and keep the UI functional.
  }
};

const getPreferredTheme = () => {
  const storedTheme = getStoredTheme();

  if (storedTheme === "light" || storedTheme === "dark") {
    return storedTheme;
  }

  return systemThemeQuery?.matches ? "dark" : "light";
};

const applyTheme = (theme) => {
  root.setAttribute("data-theme", theme);
  root.setAttribute("data-bs-theme", theme);
};

applyTheme(getPreferredTheme());

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const sidebarToggles = document.querySelectorAll("[data-sidebar-toggle]");
  const sidebarOverlay = document.querySelector("[data-sidebar-overlay]");
  const sidebarLinks = document.querySelectorAll(".sidebar-link");
  const yearTargets = document.querySelectorAll("[data-current-year]");
  const logoutCountdown = document.querySelector("[data-logout-countdown]");
  const toastTriggers = document.querySelectorAll("[data-toast-target]");
  const datatables = document.querySelectorAll("[data-datatable]");
  const notificationTriggers = document.querySelectorAll('.icon-button[aria-label="Notifications"]');
  const topbarActions = document.querySelector(".topbar-actions");
  const authPage = document.querySelector(".auth-page");
  const desktopBreakpoint = 992;

  const createThemeToggle = (extraClass = "") => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `btn icon-button theme-toggle ${extraClass}`.trim();
    button.setAttribute("aria-label", "Toggle dark mode");
    button.setAttribute("data-theme-toggle", "");
    button.innerHTML = '<i class="bi bi-moon-stars-fill"></i><span class="visually-hidden">Toggle theme</span>';
    return button;
  };

  if (topbarActions && !topbarActions.querySelector("[data-theme-toggle]")) {
    topbarActions.prepend(createThemeToggle());
  }

  if (authPage && !document.querySelector(".auth-theme-toggle")) {
    authPage.appendChild(createThemeToggle("auth-theme-toggle"));
  }

  const themeToggles = document.querySelectorAll("[data-theme-toggle]");

  const syncThemeToggleState = () => {
    const isDark = root.getAttribute("data-theme") === "dark";

    themeToggles.forEach((toggle) => {
      const icon = toggle.querySelector("i");
      const label = toggle.querySelector(".visually-hidden");

      toggle.classList.toggle("is-dark", isDark);
      toggle.setAttribute("aria-pressed", String(isDark));
      toggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");

      if (icon) {
        icon.className = `bi ${isDark ? "bi-sun-fill" : "bi-moon-stars-fill"}`;
      }

      if (label) {
        label.textContent = isDark ? "Switch to light mode" : "Switch to dark mode";
      }
    });
  };

  const toggleTheme = () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    setStoredTheme(nextTheme);
    syncThemeToggleState();
    window.dispatchEvent(new CustomEvent("Zenvora:theme-change", { detail: { theme: nextTheme } }));
  };

  themeToggles.forEach((toggle) => {
    toggle.addEventListener("click", toggleTheme);
  });

  syncThemeToggleState();

  const isDesktop = () => window.innerWidth >= desktopBreakpoint;

  const updateToggleState = () => {
    const isExpanded = isDesktop()
      ? !body.classList.contains("sidebar-collapsed")
      : body.classList.contains("body-lock");

    sidebarToggles.forEach((toggle) => {
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("title", isExpanded ? "Hide sidebar" : "Show sidebar");
    });
  };

  const openMobileSidebar = () => {
    body.classList.add("body-lock");
    updateToggleState();
  };

  const closeMobileSidebar = () => {
    body.classList.remove("body-lock");
    updateToggleState();
  };

  const toggleSidebar = () => {
    if (isDesktop()) {
      body.classList.toggle("sidebar-collapsed");
    } else {
      body.classList.toggle("body-lock");
    }
    updateToggleState();
  };

  sidebarToggles.forEach((toggle) => {
    toggle.addEventListener("click", toggleSidebar);
  });

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", closeMobileSidebar);
  }

  sidebarLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (!isDesktop()) {
        closeMobileSidebar();
      }
    });
  });

  window.addEventListener("resize", () => {
    if (isDesktop()) {
      closeMobileSidebar();
    }
    updateToggleState();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (isDesktop()) {
        body.classList.add("sidebar-collapsed");
        updateToggleState();
        return;
      }

      closeMobileSidebar();
    }
  });

  yearTargets.forEach((target) => {
    target.textContent = new Date().getFullYear();
  });

  if (notificationTriggers.length > 0 && window.bootstrap?.Offcanvas) {
    const drawerId = "notificationDrawer";
    let notificationDrawer = document.getElementById(drawerId);

    if (!notificationDrawer) {
      notificationDrawer = document.createElement("div");
      notificationDrawer.id = drawerId;
      notificationDrawer.className = "offcanvas offcanvas-end notification-drawer";
      notificationDrawer.tabIndex = -1;
      notificationDrawer.setAttribute("aria-labelledby", "notificationDrawerLabel");
      notificationDrawer.innerHTML = `
        <div class="offcanvas-header notification-drawer-header">
          <div>
            <p class="notification-eyebrow mb-1">Activity Center</p>
            <h2 class="offcanvas-title h5 mb-0" id="notificationDrawerLabel">Notifications</h2>
          </div>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div class="offcanvas-body notification-drawer-body">
          <div class="notification-summary">
            <div>
              <strong class="d-block">4 unread updates</strong>
              <small class="muted">New alerts from sales, billing, and team activity.</small>
            </div>
            <button type="button" class="btn btn-light border rounded-pill px-3" data-mark-notifications-read>Mark all as read</button>
          </div>
          <div class="notification-list">
            <article class="notification-item unread">
              <span class="notification-item-icon primary"><i class="bi bi-graph-up-arrow"></i></span>
              <div class="notification-item-content">
                <div class="notification-item-top">
                  <strong>Revenue target exceeded</strong>
                  <span class="notification-item-time">5 min ago</span>
                </div>
                <p class="notification-item-text">Monthly recurring revenue reached 108% of projection after enterprise renewals closed this morning.</p>
              </div>
            </article>
            <article class="notification-item unread">
              <span class="notification-item-icon success"><i class="bi bi-person-check"></i></span>
              <div class="notification-item-content">
                <div class="notification-item-top">
                  <strong>New team member added</strong>
                  <span class="notification-item-time">18 min ago</span>
                </div>
                <p class="notification-item-text">Alicia Carter joined the Operations workspace and was granted administrator access.</p>
              </div>
            </article>
            <article class="notification-item unread">
              <span class="notification-item-icon warning"><i class="bi bi-credit-card"></i></span>
              <div class="notification-item-content">
                <div class="notification-item-top">
                  <strong>Payment review required</strong>
                  <span class="notification-item-time">42 min ago</span>
                </div>
                <p class="notification-item-text">Three subscription payments were flagged for manual verification before invoice release.</p>
              </div>
            </article>
            <article class="notification-item unread">
              <span class="notification-item-icon danger"><i class="bi bi-shield-exclamation"></i></span>
              <div class="notification-item-content">
                <div class="notification-item-top">
                  <strong>Security alert triggered</strong>
                  <span class="notification-item-time">1 hr ago</span>
                </div>
                <p class="notification-item-text">An unusual login attempt was blocked from a new device in Singapore.</p>
              </div>
            </article>
            <article class="notification-item">
              <span class="notification-item-icon neutral"><i class="bi bi-file-earmark-text"></i></span>
              <div class="notification-item-content">
                <div class="notification-item-top">
                  <strong>Weekly report generated</strong>
                  <span class="notification-item-time">Yesterday</span>
                </div>
                <p class="notification-item-text">Your operations summary for week 14 is ready to review and export from the reports page.</p>
              </div>
            </article>
          </div>
        </div>
      `;

      document.body.appendChild(notificationDrawer);
    }

    const notificationOffcanvas = window.bootstrap.Offcanvas.getOrCreateInstance(notificationDrawer);
    const notificationBadges = document.querySelectorAll('.icon-button[aria-label="Notifications"] .icon-badge');
    const summaryStrong = notificationDrawer.querySelector(".notification-summary strong");
    const markAllReadButton = notificationDrawer.querySelector("[data-mark-notifications-read]");
    const unreadItems = () => notificationDrawer.querySelectorAll(".notification-item.unread");

    const syncNotificationState = () => {
      const unreadCount = unreadItems().length;

      if (summaryStrong) {
        summaryStrong.textContent = unreadCount > 0
          ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
          : "All caught up";
      }

      notificationBadges.forEach((badge) => {
        badge.style.display = unreadCount > 0 ? "" : "none";
      });

      if (markAllReadButton) {
        markAllReadButton.disabled = unreadCount === 0;
      }
    };

    notificationTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        notificationOffcanvas.show();
      });
    });

    markAllReadButton?.addEventListener("click", () => {
      unreadItems().forEach((item) => {
        item.classList.remove("unread");
      });
      syncNotificationState();
    });

    notificationDrawer.querySelectorAll(".notification-item").forEach((item) => {
      item.addEventListener("click", () => {
        item.classList.remove("unread");
        syncNotificationState();
      });
    });

    syncNotificationState();
  }

  if (logoutCountdown) {
    let remainingSeconds = Number.parseInt(logoutCountdown.dataset.logoutCountdown || "10", 10);
    const statusTarget = document.querySelector("[data-logout-status]");

    const tick = () => {
      logoutCountdown.textContent = remainingSeconds;
      if (remainingSeconds <= 0) {
        if (statusTarget) {
          statusTarget.textContent = "Session ended. You can sign in again anytime.";
        }
        return;
      }
      remainingSeconds -= 1;
      window.setTimeout(tick, 1000);
    };

    tick();
  }

  if (toastTriggers.length > 0 && window.bootstrap?.Toast) {
    toastTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const targetId = trigger.dataset.toastTarget;
        if (!targetId) {
          return;
        }

        const toastElement = document.getElementById(targetId);
        if (!toastElement) {
          return;
        }

        const toastInstance = window.bootstrap.Toast.getOrCreateInstance(toastElement);
        toastInstance.show();
      });
    });
  }

  if (datatables.length > 0) {
    datatables.forEach((datatable) => {
      const table = datatable.querySelector("table");
      const tbody = table?.querySelector("tbody");
      const rows = Array.from(tbody?.querySelectorAll("tr") || []);
      const searchInput = datatable.parentElement?.querySelector("[data-datatable-search]");
      const lengthSelect = datatable.parentElement?.querySelector("[data-datatable-length]");
      const sortButtons = datatable.querySelectorAll("[data-sort-key]");
      const infoTarget = datatable.querySelector("[data-datatable-info]");
      const paginationTarget = datatable.querySelector("[data-datatable-pagination]");
      const emptyTarget = datatable.querySelector("[data-datatable-empty]");

      if (!table || !tbody || rows.length === 0 || !paginationTarget || !infoTarget) {
        return;
      }

      let searchTerm = "";
      let pageSize = Number.parseInt(lengthSelect?.value || "5", 10);
      let currentPage = 1;
      let sortKey = "";
      let sortDirection = "asc";

      const normalize = (value) => String(value || "").toLowerCase().trim();

      const compareValues = (a, b) => {
        const aDate = Date.parse(a);
        const bDate = Date.parse(b);

        if (!Number.isNaN(aDate) && !Number.isNaN(bDate)) {
          return aDate - bDate;
        }

        const aNumber = Number.parseFloat(a);
        const bNumber = Number.parseFloat(b);
        if (!Number.isNaN(aNumber) && !Number.isNaN(bNumber)) {
          return aNumber - bNumber;
        }

        return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
      };

      const getFilteredRows = () => {
        const filtered = rows.filter((row) => normalize(row.textContent).includes(searchTerm));

        if (!sortKey) {
          return filtered;
        }

        return filtered.sort((rowA, rowB) => {
          const valueA = rowA.dataset[sortKey] || rowA.querySelector(`[data-value="${sortKey}"]`)?.textContent || "";
          const valueB = rowB.dataset[sortKey] || rowB.querySelector(`[data-value="${sortKey}"]`)?.textContent || "";
          const result = compareValues(String(valueA), String(valueB));
          return sortDirection === "asc" ? result : -result;
        });
      };

      const renderPagination = (totalPages) => {
        paginationTarget.innerHTML = "";

        const createButton = (label, page, disabled = false, active = false) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = `btn btn-sm ${active ? "btn-primary" : "btn-light border"}`;
          button.textContent = label;
          button.disabled = disabled;
          button.addEventListener("click", () => {
            currentPage = page;
            renderTable();
          });
          paginationTarget.appendChild(button);
        };

        createButton("Prev", Math.max(1, currentPage - 1), currentPage === 1);

        for (let page = 1; page <= totalPages; page += 1) {
          createButton(String(page), page, false, page === currentPage);
        }

        createButton("Next", Math.min(totalPages, currentPage + 1), currentPage === totalPages);
      };

      const renderTable = () => {
        const filteredRows = getFilteredRows();
        const totalRows = filteredRows.length;
        const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));

        if (currentPage > totalPages) {
          currentPage = totalPages;
        }

        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const visibleRows = filteredRows.slice(startIndex, endIndex);

        rows.forEach((row) => {
          row.style.display = "none";
        });

        visibleRows.forEach((row) => {
          row.style.display = "";
        });

        if (emptyTarget) {
          emptyTarget.style.display = totalRows === 0 ? "block" : "none";
        }

        const start = totalRows === 0 ? 0 : startIndex + 1;
        const end = totalRows === 0 ? 0 : Math.min(endIndex, totalRows);
        infoTarget.textContent = `Showing ${start} to ${end} of ${totalRows} entries`;

        renderPagination(totalPages);

        sortButtons.forEach((button) => {
          const isActive = button.dataset.sortKey === sortKey;
          button.classList.toggle("active", isActive);
          const icon = button.querySelector("i");
          if (!icon) {
            return;
          }
          icon.className = isActive
            ? `bi ${sortDirection === "asc" ? "bi-sort-down-alt" : "bi-sort-up"}`
            : "bi bi-arrow-down-up";
        });
      };

      searchInput?.addEventListener("input", (event) => {
        searchTerm = normalize(event.target.value);
        currentPage = 1;
        renderTable();
      });

      lengthSelect?.addEventListener("change", (event) => {
        pageSize = Number.parseInt(event.target.value, 10) || 5;
        currentPage = 1;
        renderTable();
      });

      sortButtons.forEach((button) => {
        button.addEventListener("click", () => {
          const nextKey = button.dataset.sortKey || "";
          if (sortKey === nextKey) {
            sortDirection = sortDirection === "asc" ? "desc" : "asc";
          } else {
            sortKey = nextKey;
            sortDirection = "asc";
          }
          currentPage = 1;
          renderTable();
        });
      });

      renderTable();
    });
  }

  if (window.Chart && document.querySelector("[data-admin-chart]")) {
    const chartInstances = [];

    const hexToRgb = (hex) => {
      const normalized = String(hex || "").trim().replace("#", "");
      if (normalized.length !== 6) {
        return "47, 107, 255";
      }

      const value = Number.parseInt(normalized, 16);
      const red = (value >> 16) & 255;
      const green = (value >> 8) & 255;
      const blue = value & 255;

      return `${red}, ${green}, ${blue}`;
    };

    const cssValue = (token) => getComputedStyle(root).getPropertyValue(token).trim();

    const getChartTheme = () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      const primary = cssValue("--color-primary") || "#2f6bff";
      const success = cssValue("--color-success") || "#19b67f";
      const warning = cssValue("--color-warning") || "#f59f0b";
      const danger = cssValue("--color-danger") || "#ef5f7a";
      const text = cssValue("--color-text") || "#172033";
      const muted = cssValue("--color-text-muted") || "#6c7a92";
      const border = isDark ? "rgba(151, 168, 197, 0.14)" : "rgba(108, 122, 146, 0.12)";

      return {
        primary,
        success,
        warning,
        danger,
        text,
        muted,
        border,
        primarySoft: `rgba(${hexToRgb(primary)}, 0.16)`,
        successSoft: `rgba(${hexToRgb(success)}, 0.16)`,
        warningSoft: `rgba(${hexToRgb(warning)}, 0.18)`,
        dangerSoft: `rgba(${hexToRgb(danger)}, 0.18)`
      };
    };

    const chartDefaults = (theme) => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false
      },
      plugins: {
        legend: {
          labels: {
            color: theme.muted,
            usePointStyle: true,
            boxWidth: 10,
            padding: 18
          }
        },
        tooltip: {
          backgroundColor: root.getAttribute("data-theme") === "dark" ? "rgba(12, 20, 36, 0.96)" : "rgba(255, 255, 255, 0.96)",
          titleColor: theme.text,
          bodyColor: theme.muted,
          borderColor: theme.border,
          borderWidth: 1,
          padding: 12,
          displayColors: true
        }
      },
      scales: {
        x: {
          ticks: {
            color: theme.muted
          },
          grid: {
            color: theme.border,
            drawBorder: false
          }
        },
        y: {
          ticks: {
            color: theme.muted
          },
          grid: {
            color: theme.border,
            drawBorder: false
          }
        }
      }
    });

    const renderCharts = () => {
      chartInstances.splice(0).forEach((chart) => chart.destroy());

      const theme = getChartTheme();
      const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

      const revenueTrendCanvas = document.getElementById("revenueTrendChart");
      if (revenueTrendCanvas) {
        const gradient = revenueTrendCanvas.getContext("2d").createLinearGradient(0, 0, 0, 320);
        gradient.addColorStop(0, `rgba(${hexToRgb(theme.primary)}, 0.28)`);
        gradient.addColorStop(1, `rgba(${hexToRgb(theme.primary)}, 0.02)`);

        chartInstances.push(new window.Chart(revenueTrendCanvas, {
          type: "line",
          data: {
            labels,
            datasets: [
              {
                label: "Revenue",
                data: [42, 51, 49, 64, 71, 78, 86],
                borderColor: theme.primary,
                backgroundColor: gradient,
                fill: true,
                tension: 0.38,
                borderWidth: 3,
                pointRadius: 0,
                pointHoverRadius: 5
              },
              {
                label: "Signups",
                data: [18, 22, 21, 29, 33, 38, 41],
                borderColor: theme.success,
                backgroundColor: "transparent",
                tension: 0.38,
                borderWidth: 3,
                pointRadius: 0,
                pointHoverRadius: 5
              }
            ]
          },
          options: chartDefaults(theme)
        }));
      }

      const subscriptionMixCanvas = document.getElementById("subscriptionMixChart");
      if (subscriptionMixCanvas) {
        chartInstances.push(new window.Chart(subscriptionMixCanvas, {
          type: "doughnut",
          data: {
            labels: ["Growth", "Scale", "Enterprise", "Starter"],
            datasets: [{
              data: [34, 26, 24, 16],
              backgroundColor: [theme.primary, theme.success, theme.warning, theme.danger],
              borderColor: root.getAttribute("data-theme") === "dark" ? "#101a2f" : "#ffffff",
              borderWidth: 4,
              hoverOffset: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "68%",
            plugins: chartDefaults(theme).plugins
          }
        }));
      }

      const acquisitionBarCanvas = document.getElementById("acquisitionBarChart");
      if (acquisitionBarCanvas) {
        chartInstances.push(new window.Chart(acquisitionBarCanvas, {
          type: "bar",
          data: {
            labels: ["Organic", "Paid Search", "Email", "Partners", "Referral", "Social"],
            datasets: [{
              label: "Qualified Leads",
              data: [142, 118, 86, 74, 69, 91],
              backgroundColor: [theme.primary, theme.success, theme.warning, theme.primarySoft, theme.successSoft, theme.warningSoft],
              borderRadius: 10,
              borderSkipped: false
            }]
          },
          options: chartDefaults(theme)
        }));
      }

      const forecastComboCanvas = document.getElementById("forecastComboChart");
      if (forecastComboCanvas) {
        chartInstances.push(new window.Chart(forecastComboCanvas, {
          data: {
            labels,
            datasets: [
              {
                type: "bar",
                label: "Forecast",
                data: [36, 41, 45, 48, 54, 58, 61],
                backgroundColor: theme.primarySoft,
                borderRadius: 10,
                borderSkipped: false
              },
              {
                type: "line",
                label: "Actual",
                data: [34, 43, 44, 52, 57, 60, 66],
                borderColor: theme.primary,
                backgroundColor: "transparent",
                borderWidth: 3,
                tension: 0.35,
                pointBackgroundColor: theme.primary,
                pointBorderWidth: 0
              }
            ]
          },
          options: chartDefaults(theme)
        }));
      }

      const teamRadarCanvas = document.getElementById("teamRadarChart");
      if (teamRadarCanvas) {
        chartInstances.push(new window.Chart(teamRadarCanvas, {
          type: "radar",
          data: {
            labels: ["Retention", "NPS", "Response", "Expansion", "Activation", "Efficiency"],
            datasets: [
              {
                label: "This Quarter",
                data: [82, 76, 88, 67, 91, 79],
                borderColor: theme.primary,
                backgroundColor: `rgba(${hexToRgb(theme.primary)}, 0.14)`,
                pointBackgroundColor: theme.primary
              },
              {
                label: "Previous Quarter",
                data: [74, 70, 79, 62, 84, 73],
                borderColor: theme.success,
                backgroundColor: `rgba(${hexToRgb(theme.success)}, 0.12)`,
                pointBackgroundColor: theme.success
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: chartDefaults(theme).plugins,
            scales: {
              r: {
                angleLines: {
                  color: theme.border
                },
                grid: {
                  color: theme.border
                },
                pointLabels: {
                  color: theme.muted
                },
                ticks: {
                  display: false
                }
              }
            }
          }
        }));
      }

      const trafficPolarCanvas = document.getElementById("trafficPolarChart");
      if (trafficPolarCanvas) {
        chartInstances.push(new window.Chart(trafficPolarCanvas, {
          type: "polarArea",
          data: {
            labels: ["APAC", "North America", "Europe", "LATAM", "Middle East"],
            datasets: [{
              data: [28, 34, 22, 11, 5],
              backgroundColor: [theme.primary, theme.success, theme.warning, theme.danger, theme.primarySoft],
              borderWidth: 0
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: chartDefaults(theme).plugins,
            scales: {
              r: {
                grid: {
                  color: theme.border
                },
                angleLines: {
                  color: theme.border
                },
                ticks: {
                  color: theme.muted,
                  backdropColor: "transparent"
                }
              }
            }
          }
        }));
      }
    };

    renderCharts();
    window.addEventListener("Zenvora:theme-change", renderCharts);
  }

  if (window.innerWidth < 992) {
    closeMobileSidebar();
  } else {
    updateToggleState();
  }
});

if (systemThemeQuery) {
  const handleSystemThemeChange = (event) => {
    const storedTheme = getStoredTheme();

    if (storedTheme === "light" || storedTheme === "dark") {
      return;
    }

    applyTheme(event.matches ? "dark" : "light");
    document.querySelectorAll("[data-theme-toggle]").forEach((toggle) => {
      const icon = toggle.querySelector("i");
      const label = toggle.querySelector(".visually-hidden");
      const isDark = event.matches;

      toggle.classList.toggle("is-dark", isDark);
      toggle.setAttribute("aria-pressed", String(isDark));
      toggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");

      if (icon) {
        icon.className = `bi ${isDark ? "bi-sun-fill" : "bi-moon-stars-fill"}`;
      }

      if (label) {
        label.textContent = isDark ? "Switch to light mode" : "Switch to dark mode";
      }
    });

    window.dispatchEvent(new CustomEvent("Zenvora:theme-change", { detail: { theme: event.matches ? "dark" : "light" } }));
  };

  if (typeof systemThemeQuery.addEventListener === "function") {
    systemThemeQuery.addEventListener("change", handleSystemThemeChange);
  } else if (typeof systemThemeQuery.addListener === "function") {
    systemThemeQuery.addListener(handleSystemThemeChange);
  }
}
