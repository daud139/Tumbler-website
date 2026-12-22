(function () {
  "use strict";

  const SESSION_KEY = "stanley_admin_session";
  const config = window.SUPABASE_CONFIG;
  let orders = [];

  const loginView = document.getElementById("login-view");
  const dashboardView = document.getElementById("dashboard-view");
  const loginForm = document.getElementById("login-form");
  const loginEmail = document.getElementById("login-email");
  const loginError = document.getElementById("login-error");
  const loginSubmit = document.getElementById("login-submit");
  const adminEmail = document.getElementById("admin-email");
  const logoutBtn = document.getElementById("logout-btn");
  const refreshBtn = document.getElementById("refresh-btn");
  const orderSearch = document.getElementById("order-search");
  const statusFilter = document.getElementById("status-filter");
  const ordersTbody = document.getElementById("orders-tbody");
  const ordersEmpty = document.getElementById("orders-empty");
  const ordersCount = document.getElementById("orders-count");
  const ordersError = document.getElementById("orders-error");
  const orderModal = document.getElementById("order-modal");
  const modalClose = document.getElementById("modal-close");
  const modalTitle = document.getElementById("order-modal-title");
  const modalContent = document.getElementById("order-modal-content");

  function getStoredSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch (_) {
      return null;
    }
  }

  function storeSession(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function setLoginError(message) {
    loginError.textContent = message || "";
  }

  function setLoading(isLoading) {
    loginSubmit.disabled = isLoading;
    loginSubmit.textContent = isLoading ? "Signing in..." : "Sign in to dashboard";
  }

  function showLogin() {
    dashboardView.hidden = true;
    loginView.hidden = false;
    setLoading(false);
  }

  function showDashboard(session) {
    loginView.hidden = true;
    dashboardView.hidden = false;
    adminEmail.textContent = session.email || "";
    loadOrders(session);
  }

  async function requestJson(url, options) {
    const response = await fetch(url, options);
    let body = {};
    try {
      body = await response.json();
    } catch (_) {
      body = {};
    }
    if (!response.ok) {
      const message = body.msg || body.message || body.error_description || body.error || "Request failed.";
      throw new Error(message);
    }
    return body;
  }

  async function signIn(email, password) {
    const data = await requestJson(config.url + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: {
        apikey: config.publishableKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email: email, password: password })
    });

    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in * 1000),
      email: data.user && data.user.email ? data.user.email : email
    };
    storeSession(session);
    return session;
  }

  async function refreshSession(session) {
    const data = await requestJson(config.url + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: {
        apikey: config.publishableKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    });

    const refreshed = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in * 1000),
      email: data.user && data.user.email ? data.user.email : session.email
    };
    storeSession(refreshed);
    return refreshed;
  }

  async function getValidSession() {
    let session = getStoredSession();
    if (!session || !session.access_token) return null;

    if (session.expires_at && session.expires_at <= Date.now() + 30000) {
      try {
        session = await refreshSession(session);
      } catch (_) {
        clearSession();
        return null;
      }
    }

    try {
      await requestJson(config.url + "/auth/v1/user", {
        headers: {
          apikey: config.publishableKey,
          Authorization: "Bearer " + session.access_token
        }
      });
      return session;
    } catch (_) {
      clearSession();
      return null;
    }
  }

  async function loadOrders(session) {
    ordersError.textContent = "";
    ordersCount.textContent = "Loading orders...";
    refreshBtn.disabled = true;

    try {
      const response = await fetch(config.url + "/rest/v1/orders?select=*", {
        headers: {
          apikey: config.publishableKey,
          Authorization: "Bearer " + session.access_token,
          Accept: "application/json"
        }
      });

      let body = [];
      try {
        body = await response.json();
      } catch (_) {
        body = [];
      }

      if (!response.ok) {
        const message = body.message || body.details || body.hint || "Unable to load orders.";
        if (response.status === 401 || response.status === 403) {
          clearSession();
          showLogin();
          setLoginError("Your admin session has expired. Please sign in again.");
        }
        throw new Error(message);
      }

      orders = body.sort(function (a, b) {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
      renderDashboard();
    } catch (error) {
      ordersError.textContent = error.message;
      ordersCount.textContent = "Unable to load orders";
      ordersTbody.innerHTML = "";
      ordersEmpty.hidden = true;
    } finally {
      refreshBtn.disabled = false;
    }
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(Number(value || 0));
  }

  function formatDate(value) {
    if (!value) return "N/A";
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(value));
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderDashboard() {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const todayOrders = orders.filter(function (order) {
      return new Date(order.created_at).getTime() >= todayStart;
    });

    document.getElementById("stat-total").textContent = String(orders.length);
    document.getElementById("stat-today").textContent = String(todayOrders.length);
    document.getElementById("stat-revenue").textContent = formatCurrency(
      orders.reduce(function (sum, order) { return sum + Number(order.order_total || 0); }, 0)
    );
    document.getElementById("stat-units").textContent = String(
      orders.reduce(function (sum, order) { return sum + Number(order.quantity || 0); }, 0)
    );
    renderOrders();
  }

  function filteredOrders() {
    const query = orderSearch.value.trim().toLowerCase();
    const status = statusFilter.value;
    return orders.filter(function (order) {
      const haystack = [
        order.order_reference,
        order.full_name,
        order.email,
        order.phone,
        order.city,
        order.pairing
      ].join(" ").toLowerCase();
      return (!query || haystack.indexOf(query) !== -1) &&
        (status === "all" || order.status === status);
    });
  }

  function renderOrders() {
    const visibleOrders = filteredOrders();
    ordersCount.textContent = visibleOrders.length + " of " + orders.length + " orders";
    ordersEmpty.hidden = visibleOrders.length > 0;

    ordersTbody.innerHTML = visibleOrders.map(function (order) {
      const status = order.status || "new";
      return '<tr>' +
        '<td><span class="order-ref">' + escapeHtml(order.order_reference) + '</span></td>' +
        '<td><div class="customer-cell"><strong>' + escapeHtml(order.full_name) + '</strong><small>' + escapeHtml(order.phone) + '</small></div></td>' +
        '<td><div class="product-cell"><strong>' + escapeHtml(order.pairing) + '</strong><small>Qty: ' + escapeHtml(order.quantity) + '</small></div></td>' +
        '<td>' + escapeHtml(order.payment_method || "Cash on Delivery") + '</td>' +
        '<td><strong>' + formatCurrency(order.order_total) + '</strong></td>' +
        '<td><span class="status-badge status-' + escapeHtml(status) + '">' + escapeHtml(status) + '</span></td>' +
        '<td>' + escapeHtml(formatDate(order.created_at)) + '</td>' +
        '<td><button type="button" class="details-btn" data-order-id="' + escapeHtml(order.id) + '" aria-label="View order details"><span class="material-symbols-outlined" aria-hidden="true">visibility</span></button></td>' +
      '</tr>';
    }).join("");
  }

  function showOrderDetails(orderId) {
    const order = orders.find(function (item) { return item.id === orderId; });
    if (!order) return;

    modalTitle.textContent = order.order_reference || "Order details";
    const items = [
      ["Customer", order.full_name],
      ["Phone", order.phone],
      ["Email", order.email],
      ["City", order.city],
      ["Postal code", order.postal_code],
      ["Payment", order.payment_method],
      ["Pairing", order.pairing],
      ["Quantity", order.quantity],
      ["Order total", formatCurrency(order.order_total)],
      ["Gift box", order.gift_box ? "Included" : "Not included"],
      ["Status", order.status || "new"],
      ["Placed", formatDate(order.created_at)],
      ["Address", order.address, true],
      ["Delivery note", order.delivery_note || "None", true]
    ];

    modalContent.innerHTML = items.map(function (item) {
      return '<div class="detail-item' + (item[2] ? ' full' : '') + '">' +
        '<span>' + escapeHtml(item[0]) + '</span>' +
        '<strong>' + escapeHtml(item[1]) + '</strong>' +
      '</div>';
    }).join("");
    orderModal.hidden = false;
  }

  function closeOrderDetails() {
    orderModal.hidden = true;
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    setLoginError("");
    setLoading(true);

    try {
      const session = await signIn(loginEmail.value.trim(), document.getElementById("login-password").value);
      showDashboard(session);
    } catch (error) {
      setLoginError(error.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  });

  logoutBtn.addEventListener("click", function () {
    clearSession();
    orders = [];
    showLogin();
  });

  refreshBtn.addEventListener("click", function () {
    const session = getStoredSession();
    if (session) loadOrders(session);
  });

  orderSearch.addEventListener("input", renderOrders);
  statusFilter.addEventListener("change", renderOrders);

  ordersTbody.addEventListener("click", function (event) {
    const button = event.target.closest(".details-btn");
    if (button) showOrderDetails(button.getAttribute("data-order-id"));
  });

  modalClose.addEventListener("click", closeOrderDetails);
  orderModal.addEventListener("click", function (event) {
    if (event.target === orderModal) closeOrderDetails();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !orderModal.hidden) closeOrderDetails();
  });

  getValidSession().then(function (session) {
    if (session) showDashboard(session);
    else showLogin();
  });
})();
