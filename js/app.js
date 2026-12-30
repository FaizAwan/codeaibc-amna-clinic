/* app.js — hash router, sidebar, public pages, demo auth, dynamic-upgrade page */
(function(){
"use strict";

var main = document.getElementById("main");
var sidebar = document.getElementById("sidebar");

/* ---------- sidebar ---------- */
function buildSidebar(){
  var groups = {};
  MODULES.forEach(function(m){ (groups[m.group] = groups[m.group] || []).push(m); });
  var html = '<nav>';
  html += '<div class="nav-group"><a href="#/app" data-nav="app">Dashboard</a>' +
    '<a href="#/reports" data-nav="reports">Reports</a>' +
    '<a href="#/settings" data-nav="settings">Settings</a></div>';
  Object.keys(groups).forEach(function(g){
    html += '<div class="nav-group"><h3>' + esc(g) + '</h3>';
    groups[g].forEach(function(m){
      html += '<a href="#/m/' + m.k + '" data-nav="m/' + m.k + '">' + esc(m.title) + '</a>';
    });
    html += '</div>';
  });
  html += '</nav>';
  sidebar.innerHTML = html;
}

function markNav(key){
  sidebar.querySelectorAll("[data-nav]").forEach(function(a){
    if(a.dataset.nav === key) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

/* ---------- demo auth (never collects real passwords) ---------- */
function renderLogin(){
  var html = '<div class="page" style="max-width:520px"><div class="card">' +
    '<h1>Demo log in</h1><p class="lede">This is a demonstration. No real password is asked for or stored — just pick a role to explore.</p><br>' +
    '<form id="loginForm">' +
    '<div class="field"><label for="l-name">Your display name</label><input id="l-name" required placeholder="e.g. Sara"></div>' +
    '<div class="field"><label for="l-role">Log in as (role switcher)</label>' +
    '<select id="l-role"><option>Receptionist</option><option>Doctor</option><option>Patient</option><option>Super Admin</option></select></div>' +
    '<button class="btn btn-primary" type="submit" style="width:100%">Enter the demo clinic</button></form>' +
    '<p style="margin-top:16px">New here? <a href="#/signup">Try the demo sign-up</a> · <a href="#/pricing">See pricing</a></p></div></div>';
  main.innerHTML = html;
  document.getElementById("loginForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    Session.set({ name: document.getElementById("l-name").value.trim() || "Demo user",
      role: document.getElementById("l-role").value });
    toast("Welcome, " + (Session.get().name) + " (" + Session.get().role + " — demo only)", "ok");
    location.hash = "#/app";
  });
}

function renderSignup(){
  var html = '<div class="page" style="max-width:520px"><div class="card">' +
    '<h1>Demo sign-up</h1><p class="lede">A demonstration of the sign-up screen. Nothing is sent anywhere and no real password is collected.</p><br>' +
    '<form id="signupForm">' +
    '<div class="field"><label for="su-clinic">Clinic name</label><input id="su-clinic" required></div>' +
    '<div class="field"><label for="su-name">Your name</label><input id="su-name" required></div>' +
    '<div class="field"><label for="su-email">Email</label><input id="su-email" type="email" required></div>' +
    '<div class="field"><label for="su-plan">Plan</label><select id="su-plan">' +
    Store.list("plans").map(function(p){ return '<option>' + esc(p.name) + ' — PKR ' + p.price.toLocaleString() + '/month</option>'; }).join("") +
    '</select></div>' +
    '<button class="btn btn-primary" type="submit" style="width:100%">Create demo account</button></form>' +
    '<p style="margin-top:16px;color:var(--muted)">No card details are ever asked for in this demo.</p></div></div>';
  main.innerHTML = html;
  document.getElementById("signupForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    var t = Store.create("tenants", {
      clinicName: document.getElementById("su-clinic").value.trim(),
      owner: document.getElementById("su-name").value.trim(),
      plan: Store.list("plans")[document.getElementById("su-plan").selectedIndex].id,
      status: "Trial"
    });
    toast("Demo clinic “" + t.clinicName + "” created with a Trial subscription.", "ok");
    location.hash = "#/app";
  });
}

/* ---------- dynamic upgrade page ---------- */
function renderDynamic(){
  var html = '<div class="page" style="max-width:760px"><div class="card prose">' +
    '<h1>Make this system DYNAMIC</h1>' +
    '<p class="lede">Right now every record — patients, appointments, invoices — lives only in <strong>this browser’s localStorage</strong>. ' +
    'It is perfect for learning and demoing, but it is not shared: another computer, another browser, or a cleared cache means the data is gone.</p>' +
    '<h2>The next step: Python + PostgreSQL on a live server</h2>' +
    '<p>With a real backend, many users (receptionists, doctors, patients) can log in at the same time from anywhere, ' +
    'with real accounts, secure password hashing and one shared database.</p>' +
    '<h2>Upgrade steps</h2><ul>' +
    '<li><strong>1. Database:</strong> create a PostgreSQL schema — one table per module (patients, appointments, invoices…) with proper keys and relationships.</li>' +
    '<li><strong>2. API:</strong> build a Python FastAPI (or Flask) server. Replace the five functions in <code>data.js</code> — <code>list, get, create, update, remove</code> — with <code>fetch()</code> calls to the API. No screen needs to change, because every screen already goes through those functions.</li>' +
    '<li><strong>3. Real logins:</strong> add registration and login with hashed passwords (bcrypt) and role-based access: receptionist, doctor, patient, super admin.</li>' +
    '<li><strong>4. Multi-user safety:</strong> move the double-booking check into the server so two receptionists can never grab the same slot at the same moment.</li>' +
    '<li><strong>5. Deploy:</strong> host the API and database on a live server with HTTPS, daily backups and an audit log that is written on the server.</li>' +
    '</ul>' +
    '<h2>What stays the same</h2><p>Every screen, form and report in this demo keeps working — only the storage layer underneath is swapped.</p>' +
    '<p style="margin-top:24px"><a class="btn btn-primary" href="#/app">Back to dashboard</a></p></div></div>';
  main.innerHTML = html;
}

/* ---------- public pages ---------- */
var PUBLIC = {
  home: '<div class="page"><div class="hero"><h1>Run your whole clinic from one calm screen.</h1>' +
    '<p>Sehat Clinic Manager keeps appointments, patient files, prescriptions and bills together — built for small clinics.</p>' +
    '<a class="btn btn-accent" href="#/pricing">See pricing — PKR 6,000 / month</a> ' +
    '<a class="btn btn-ghost" href="#/login" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.4)">Try the demo</a></div>' +
    '<div class="grid grid-3">' +
    '<div class="card"><h3>Front desk in one place</h3><p>Book appointments, issue tokens and call patients without double-booking a slot.</p></div>' +
    '<div class="card"><h3>Complete patient files</h3><p>Visits, vitals, diagnoses, prescriptions, lab requests and documents stay together per patient.</p></div>' +
    '<div class="card"><h3>Billing you can trust</h3><p>Services, invoices, payments and expenses — with records cancelled or reversed, never silently erased.</p></div>' +
    '</div></div>',
  about: '<div class="page prose"><h1>About</h1><p class="lede">Sehat Clinic Manager is a lightweight system for small clinics: one place for the front desk, the doctor’s room and the accounts desk.</p>' +
    '<h2>Who it is for</h2><p>Small and growing clinics that currently juggle paper registers and phone messages. The receptionist books and bills, the doctor records visits and prescriptions, and the owner sees the totals.</p>' +
    '<h2>How it works today</h2><p>This demo runs entirely in your browser with sample data, so you can try every screen safely. When you are ready, the same screens can be connected to a live server (see the DYNAMIC page on the dashboard).</p></div>',
  features: '<div class="page prose"><h1>Features</h1><p class="lede">Everything a small clinic touches in a day, organised into one sidebar.</p><ul>' +
    '<li>Appointments with double-booking protection and printed tokens</li><li>Patient files: visits, vitals, diagnoses, prescriptions, documents</li>' +
    '<li>Medicines list, lab requests and follow-up reminders</li><li>Services and fees, invoices, payments and expenses</li>' +
    '<li>Certificates, notifications and a complete audit log</li><li>Printable reports and JSON backup export / import</li></ul></div>',
  services: '<div class="page prose"><h1>Services</h1><p class="lede">The clinic services this system tracks (sample list — edit yours in Services and fees).</p><ul>' +
    '<li>General and child consultations</li><li>Lab tests such as CBC and dengue screening</li>' +
    '<li>Minor procedures and dressing</li><li>Fitness, sickness and medical certificates</li></ul></div>',
  contact: '<div class="page" style="max-width:640px"><div class="card"><h1>Contact us</h1>' +
    '<p class="lede">Send a message — in this demo it is saved to the “Contact messages” module so you can see the flow.</p><br>' +
    '<form id="contactForm">' +
    '<div class="field"><label for="c-name">Your name</label><input id="c-name" required></div>' +
    '<div class="field"><label for="c-email">Email</label><input id="c-email" type="email" required></div>' +
    '<div class="field"><label for="c-subject">Subject</label><input id="c-subject" required></div>' +
    '<div class="field"><label for="c-msg">Message</label><textarea id="c-msg" required></textarea></div>' +
    '<button class="btn btn-primary" type="submit">Send message</button></form></div></div>',
  pricing: '<div class="page prose"><h1>Pricing</h1><p class="lede">One simple plan for small clinics. This screen is a demo — no card details are ever collected.</p>' +
    '<div class="card price-card" style="max-width:420px;margin-top:24px"><h2>Clinic plan</h2>' +
    '<div class="amount">PKR 6,000<span style="font-size:1rem;color:var(--muted)"> / month</span></div>' +
    '<ul style="list-style:none;margin:16px 0">' +
    '<li>3 branches, 8 doctors</li><li>Appointments, tokens and patient files</li>' +
    '<li>Labs, certificates and reports</li><li>Invoices, payments and expenses</li><li>Email support</li></ul>' +
    '<a class="btn btn-primary" href="#/signup" style="width:100%">Start demo sign-up</a></div></div>'
};

/* ---------- router ---------- */
function route(){
  var hash = location.hash || "#/home";
  var parts = hash.slice(2).split("/");
  document.body.classList.remove("sidebar-open");
  sidebar.classList.remove("open");
  document.getElementById("navToggle").setAttribute("aria-expanded", "false");

  if(parts[0] === "" || parts[0] === "home"){ showPublic("home"); markNav(""); return; }
  if(PUBLIC[parts[0]] && parts.length === 1){ showPublic(parts[0]); markNav(""); return; }

  switch(parts[0]){
    case "login": renderLogin(); markNav(""); return;
    case "signup": renderSignup(); markNav(""); return;
    case "dynamic": renderDynamic(); markNav(""); return;
    case "app": markNav("app"); Dash.renderDashboard(); return;
    case "reports": markNav("reports"); Dash.renderReports(); return;
    case "settings": markNav("settings"); Dash.renderSettings(); return;
    case "m":
      var m = getModule(parts[1]);
      if(m){ markNav("m/" + m.k); Crud.render(m); return; }
      break;
  }
  main.innerHTML = '<div class="page"><div class="card empty"><h2>Page not found</h2><p><a href="#/home">Go to the home page</a></p></div></div>';
}

function showPublic(key){
  main.innerHTML = PUBLIC[key];
  if(key === "contact"){
    document.getElementById("contactForm").addEventListener("submit", function(ev){
      ev.preventDefault();
      Store.create("messages", {
        name: document.getElementById("c-name").value.trim(),
        email: document.getElementById("c-email").value.trim(),
        subject: document.getElementById("c-subject").value.trim(),
        message: document.getElementById("c-msg").value.trim(),
        status: "New"
      });
      ev.target.reset();
      toast("Message sent — see it under Administration → Contact messages.", "ok");
    });
  }
}

function updateAccountLink(){
  var s = Session.get();
  var link = document.getElementById("accountLink");
  if(s){ link.textContent = s.name + " · " + s.role; link.href = "#/app"; }
  else { link.textContent = "Log in"; link.href = "#/login"; }
}

document.getElementById("navToggle").addEventListener("click", function(){
  var open = sidebar.classList.toggle("open");
  this.setAttribute("aria-expanded", open ? "true" : "false");
});
document.getElementById("dynamicBtn").addEventListener("click", function(){
  location.hash = "#/dynamic";
});
window.addEventListener("hashchange", function(){ route(); updateAccountLink(); });

buildSidebar();
updateAccountLink();
route();
})();