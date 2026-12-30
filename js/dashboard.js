/* dashboard.js — KPI totals computed from real stored data, printable report, export/import */
(function(){
"use strict";

function sum(rows, field){
  return rows.reduce(function(s, r){ return s + (Number(r[field]) || 0); }, 0);
}

function kpis(){
  var today = new Date().toISOString().slice(0, 10);
  var appts = Store.list("appointments");
  var invoices = Store.list("invoices").filter(function(i){ return i.status !== "Cancelled"; });
  var pays = Store.list("payments").filter(function(p){ return p.status === "Completed"; });
  var exps = Store.list("expenses").filter(function(e){ return e.status === "Recorded"; });
  return {
    patients: Store.list("patients").length,
    todayAppts: appts.filter(function(a){ return a.date === today && a.status !== "Cancelled"; }).length,
    waiting: Store.list("tokens").filter(function(t){ return t.status === "Waiting"; }).length,
    revenue: sum(pays, "amount"),
    unpaid: sum(invoices.filter(function(i){ return i.status !== "Paid"; }), "amount"),
    expenses: sum(exps, "amount"),
    medicines: Store.list("medicines").length,
    tenants: Store.list("tenants").length
  };
}

function renderDashboard(){
  var k = kpis();
  var cur = Store.getSettings().currency || "PKR";
  var fmt = function(n){ return cur + " " + n.toLocaleString(); };

  /* appointments per doctor, computed from data */
  var perDoctor = Store.list("doctors").map(function(d){
    return { name: d.name, count: Store.list("appointments").filter(function(a){ return a.doctor === d.id; }).length };
  });
  var max = Math.max.apply(null, perDoctor.map(function(d){ return d.count; }).concat([1]));

  var html = '<div class="page">' +
    '<div class="banner no-print"><div><strong>Do you want to make this DYNAMIC?</strong><br>' +
    'Right now your data lives only in this browser. See how to upgrade to a live server.</div>' +
    '<a class="btn btn-accent" href="#/dynamic">Show me how</a></div>' +
    '<div class="page-head"><div><h1>Dashboard</h1><p class="lede">All numbers below are calculated from your own saved records (demo data on first open).</p></div>' +
    '<div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<button class="btn btn-ghost" id="printBtn">Print report</button>' +
    '<a class="btn btn-ghost" href="#/reports">Full report</a></div></div>' +
    '<div class="grid grid-3">' +
    '<div class="stat"><b>' + k.patients + '</b><span>Registered patients</span></div>' +
    '<div class="stat"><b>' + k.todayAppts + '</b><span>Appointments today</span></div>' +
    '<div class="stat"><b>' + k.waiting + '</b><span>Tokens waiting</span></div>' +
    '<div class="stat"><b>' + fmt(k.revenue) + '</b><span>Revenue collected (completed payments)</span></div>' +
    '<div class="stat"><b>' + fmt(k.unpaid) + '</b><span>Still unpaid on invoices</span></div>' +
    '<div class="stat"><b>' + fmt(k.expenses) + '</b><span>Expenses recorded</span></div>' +
    '<div class="stat"><b>' + k.medicines + '</b><span>Medicines in list</span></div>' +
    '<div class="stat"><b>' + k.tenants + '</b><span>Clinics on this platform</span></div>' +
    '</div>' +
    '<div class="card" style="margin-top:24px"><h2>Appointments per doctor</h2><div class="chart">' +
    perDoctor.map(function(d){
      return '<div class="bar"><span>' + esc(d.name) + '</span><i style="width:' +
        Math.round(d.count / max * 100) + '%"></i><span>' + d.count + '</span></div>';
    }).join("") + '</div></div>' +
    '<div class="card" style="margin-top:24px"><h2>Recent audit activity</h2><div class="table-wrap"><table><thead>' +
    '<tr><th>When</th><th>User</th><th>Action</th><th>Module</th></tr></thead><tbody>' +
    Store.list("auditLog").slice(0, 6).map(function(a){
      return '<tr><td>' + esc(a.at.replace("T", " ").slice(0, 16)) + '</td><td>' + esc(a.user) + '</td><td>' +
        esc(a.action) + '</td><td>' + esc(a.module) + '</td></tr>';
    }).join("") + '</tbody></table></div></div></div>';

  document.getElementById("main").innerHTML = html;
  document.getElementById("printBtn").addEventListener("click", function(){ window.print(); });
}

function renderReports(){
  var k = kpis();
  var cur = Store.getSettings().currency || "PKR";
  var rows = Store.list("invoices").map(function(i){
    return '<tr><td>#' + i.id + '</td><td>' + esc(refLabel("patients", i.patient)) + '</td><td>' +
      esc(refLabel("services", i.service)) + '</td><td>' + cur + ' ' + Number(i.amount).toLocaleString() +
      '</td><td>' + esc(i.date) + '</td><td>' + esc(i.status) + '</td></tr>';
  }).join("");
  var html = '<div class="page"><div class="page-head"><div><h1>Printable report</h1>' +
    '<p class="lede">Generated from your saved data on ' + new Date().toLocaleString() + '.</p></div>' +
    '<button class="btn btn-primary no-print" id="printBtn">Print</button></div>' +
    '<div class="grid grid-3" style="margin-bottom:24px">' +
    '<div class="stat"><b>' + k.patients + '</b><span>Patients</span></div>' +
    '<div class="stat"><b>' + cur + ' ' + k.revenue.toLocaleString() + '</b><span>Revenue collected</span></div>' +
    '<div class="stat"><b>' + cur + ' ' + k.expenses.toLocaleString() + '</b><span>Expenses</span></div></div>' +
    '<div class="table-wrap"><table><thead><tr><th>Invoice</th><th>Patient</th><th>Service</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>' +
    '<tbody>' + (rows || '<tr><td colspan="6" class="empty">No invoices yet.</td></tr>') + '</tbody></table></div></div>';
  document.getElementById("main").innerHTML = html;
  document.getElementById("printBtn").addEventListener("click", function(){ window.print(); });
}

function renderSettings(){
  var s = Store.getSettings();
  var html = '<div class="page"><div class="page-head"><div><h1>Settings</h1><p class="lede">Clinic details and your data tools.</p></div></div>' +
    '<div class="grid grid-2"><div class="card"><h2>Clinic details</h2><br>' +
    '<form id="settingsForm">' +
    '<div class="field"><label for="s-name">Clinic name</label><input id="s-name" value="' + esc(s.clinicName) + '" required></div>' +
    '<div class="field"><label for="s-phone">Phone</label><input id="s-phone" value="' + esc(s.phone) + '"></div>' +
    '<div class="field"><label for="s-addr">Address</label><input id="s-addr" value="' + esc(s.address) + '"></div>' +
    '<div class="field"><label for="s-hours">Opening hours</label><input id="s-hours" value="' + esc(s.openingHours) + '"></div>' +
    '<div class="field"><label for="s-cur">Currency</label><input id="s-cur" value="' + esc(s.currency) + '"></div>' +
    '<div class="field"><label for="s-token">Token fee (PKR)</label><input id="s-token" type="number" min="0" value="' + esc(s.tokenFee) + '"></div>' +
    '<button class="btn btn-primary" type="submit">Save settings</button></form></div>' +
    '<div class="card"><h2>Your data</h2><br><p>All records live in this browser only. Back them up or move them to another computer:</p><br>' +
    '<button class="btn btn-primary" id="exportBtn">Export data (JSON)</button><br><br>' +
    '<label for="importFile">Import a backup file</label><input type="file" id="importFile" accept=".json,application/json">' +
    '<br><br><button class="btn btn-danger" id="resetBtn">Reset to demo data</button>' +
    '<p style="margin-top:12px;color:var(--muted);font-size:.88rem">Reset replaces everything in this browser with the original sample data.</p></div></div></div>';

  document.getElementById("main").innerHTML = html;
  document.getElementById("settingsForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    Store.saveSettings({
      clinicName: document.getElementById("s-name").value.trim(),
      phone: document.getElementById("s-phone").value.trim(),
      address: document.getElementById("s-addr").value.trim(),
      openingHours: document.getElementById("s-hours").value.trim(),
      currency: document.getElementById("s-cur").value.trim() || "PKR",
      tokenFee: Number(document.getElementById("s-token").value) || 0
    });
    toast("Settings saved.", "ok");
  });
  document.getElementById("exportBtn").addEventListener("click", function(){
    var blob = new Blob([Store.exportJSON()], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sehat-clinic-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Backup downloaded.", "ok");
  });
  document.getElementById("importFile").addEventListener("change", function(ev){
    var file = ev.target.files[0];
    if(!file) return;
    var reader = new FileReader();
    reader.onload = function(){
      try{ Store.importJSON(reader.result); toast("Data imported successfully.", "ok"); renderDashboard(); }
      catch(e){ toast("Import failed: " + e.message, "err"); }
    };
    reader.readAsText(file);
  });
  document.getElementById("resetBtn").addEventListener("click", function(){
    confirmDialog("Reset everything in this browser back to the demo data?", function(){
      Store.reset(); toast("Demo data restored.", "ok"); renderDashboard();
    }, "Yes, reset");
  });
}

window.Dash = { renderDashboard: renderDashboard, renderReports: renderReports, renderSettings: renderSettings };
})();