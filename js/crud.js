/* crud.js — one generic CRUD engine used by every module screen.
   List (search + filter + sort + pagination) → detail view → create/edit form
   with validation → delete with confirm. Financial modules get Cancel/Reverse
   with a reason instead of delete; the audit log is read-only. */
(function(){
"use strict";
var PAGE_SIZE = 8;
var state = {}; // per-module UI state: search, filter, sortKey, sortDir, page

function mod(){ return window._currentModule; }

function getState(key){
  if(!state[key]) state[key] = { search:"", filter:{}, sortKey:null, sortDir:1, page:1 };
  return state[key];
}

function filteredRows(m, st){
  var rows = Store.list(m.k);
  if(st.search){
    var q = st.search.toLowerCase();
    rows = rows.filter(function(r){
      return m.search.some(function(k){ return String(r[k]||"").toLowerCase().indexOf(q) !== -1; });
    });
  }
  m.filters.forEach(function(fl){
    var v = st.filter[fl.k];
    if(v) rows = rows.filter(function(r){ return String(r[fl.k]) === v; });
  });
  if(st.sortKey){
    var k = st.sortKey;
    rows = rows.slice().sort(function(a,b){
      var x = a[k], y = b[k];
      if(typeof x === "number" && typeof y === "number") return (x-y)*st.sortDir;
      return String(x||"").localeCompare(String(y||""))*st.sortDir;
    });
  }
  return rows;
}

function statusPill(v){
  var cls = "";
  if(/cancel|revers/i.test(v)) cls = "err";
  else if(/pending|waiting|draft|new|trial/i.test(v)) cls = "warn";
  else if(/paid|completed|active|done|yes|replied/i.test(v)) cls = "ok";
  return '<span class="pill ' + cls + '">' + esc(v) + '</span>';
}

function render(m){
  window._currentModule = m;
  var st = getState(m.k);
  var rows = filteredRows(m, st);
  var pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  if(st.page > pages) st.page = pages;
  var slice = rows.slice((st.page-1)*PAGE_SIZE, st.page*PAGE_SIZE);

  var html = '<div class="page"><div class="page-head"><div><h1>' + esc(m.title) + '</h1>' +
    '<p class="lede">' + rows.length + ' record' + (rows.length===1?"":"s") +
    (m.financial ? ' · records are never erased, they are cancelled or reversed' : '') + '</p></div>';
  if(!m.readOnly) html += '<button class="btn btn-primary" id="newBtn">+ New ' + esc(m.singular) + '</button>';
  html += '</div>';

  html += '<div class="toolbar"><input id="searchBox" type="search" placeholder="Search…" value="' + esc(st.search) + '" aria-label="Search ' + esc(m.title) + '">';
  m.filters.forEach(function(fl){
    html += '<select data-filter="' + esc(fl.k) + '" aria-label="Filter by ' + esc(fl.label) + '"><option value="">All ' + esc(fl.label.toLowerCase()) + '</option>';
    (fl.opts||[]).forEach(function(o){ html += '<option ' + (st.filter[fl.k]===String(o)?"selected":"") + '>' + esc(o) + '</option>'; });
    html += '</select>';
  });
  html += '</div>';

  if(rows.length === 0){
    html += '<div class="card empty"><h3>No ' + esc(m.title.toLowerCase()) + ' yet</h3><p>' +
      (st.search || Object.keys(st.filter).length ? "Nothing matches your search or filter. Try clearing them." :
      "Use the “New " + esc(m.singular) + "” button to add the first one.") + '</p></div></div>';
    document.getElementById("main").innerHTML = html;
    bind(m, st);
    return;
  }

  html += '<div class="table-wrap"><table><thead><tr>';
  m.cols.forEach(function(c){
    var field = m.fields.find(function(x){ return x.k === c; });
    var label = field ? field.label : c;
    var arrow = st.sortKey === c ? (st.sortDir === 1 ? " ↑" : " ↓") : "";
    html += '<th><button data-sort="' + esc(c) + '">' + esc(label) + arrow + '</button></th>';
  });
  html += '<th>Actions</th></tr></thead><tbody>';
  slice.forEach(function(r){
    html += '<tr>';
    m.cols.forEach(function(c){
      var field = m.fields.find(function(x){ return x.k === c; });
      var v = r[c];
      var cell = (field && field.type === "select" && v) ? statusPill(v) : displayValue(m, field, v);
      html += '<td>' + cell + '</td>';
    });
    html += '<td><div class="row-actions">' +
      '<button class="btn btn-sm btn-ghost" data-view="' + r.id + '">View</button>';
    if(!m.readOnly){
      html += '<button class="btn btn-sm btn-ghost" data-edit="' + r.id + '">Edit</button>';
      if(m.financial){
        html += '<button class="btn btn-sm btn-danger" data-cancel="' + r.id + '">Cancel / Reverse</button>';
      } else {
        html += '<button class="btn btn-sm btn-danger" data-del="' + r.id + '">Delete</button>';
      }
    }
    html += '</div></td></tr>';
  });
  html += '</tbody></table></div>';

  html += '<div class="pager no-print">';
  for(var p=1; p<=pages; p++){
    html += '<button class="btn btn-sm ' + (p===st.page ? "btn-primary" : "btn-ghost") + '" data-page="' + p + '">' + p + '</button>';
  }
  html += '</div></div>';

  document.getElementById("main").innerHTML = html;
  bind(m, st);
}

function bind(m, st){
  var main = document.getElementById("main");
  var nb = document.getElementById("newBtn");
  if(nb) nb.addEventListener("click", function(){ openForm(m, null); });

  main.querySelectorAll("[data-sort]").forEach(function(b){
    b.addEventListener("click", function(){
      var k = b.dataset.sort;
      if(st.sortKey === k) st.sortDir *= -1; else { st.sortKey = k; st.sortDir = 1; }
      render(m);
    });
  });
  var sb = document.getElementById("searchBox");
  if(sb) sb.addEventListener("input", function(){ st.search = sb.value; st.page = 1; render(m);
    var box = document.getElementById("searchBox"); if(box){ box.focus(); box.setSelectionRange(box.value.length, box.value.length); } });
  main.querySelectorAll("[data-filter]").forEach(function(s){
    s.addEventListener("change", function(){ st.filter[s.dataset.filter] = s.value; st.page = 1; render(m); });
  });
  main.querySelectorAll("[data-page]").forEach(function(b){
    b.addEventListener("click", function(){ st.page = Number(b.dataset.page); render(m); });
  });
  main.querySelectorAll("[data-view]").forEach(function(b){
    b.addEventListener("click", function(){ openDetail(m, Number(b.dataset.view)); });
  });
  main.querySelectorAll("[data-edit]").forEach(function(b){
    b.addEventListener("click", function(){ openForm(m, Number(b.dataset.edit)); });
  });
  main.querySelectorAll("[data-del]").forEach(function(b){
    b.addEventListener("click", function(){ askDelete(m, Number(b.dataset.del)); });
  });
  main.querySelectorAll("[data-cancel]").forEach(function(b){
    b.addEventListener("click", function(){ askCancel(m, Number(b.dataset.cancel)); });
  });
}

function openDetail(m, id){
  var r = Store.get(m.k, id);
  if(!r){ toast("Record not found", "err"); return; }
  var html = '<dl class="dl">';
  m.fields.forEach(function(f){
    html += '<dt>' + esc(f.label) + '</dt><dd>' +
      (f.type === "select" && r[f.k] ? statusPill(r[f.k]) : displayValue(m, f, r[f.k])) + '</dd>';
  });
  html += '</dl><div class="modal-actions">';
  if(!m.readOnly){
    html += '<button class="btn btn-ghost" data-edit="' + id + '">Edit</button>';
    if(m.financial) html += '<button class="btn btn-danger" data-cancel="' + id + '">Cancel / Reverse</button>';
    else html += '<button class="btn btn-danger" data-del="' + id + '">Delete</button>';
  }
  html += '<button class="btn btn-ghost" data-close>Close</button></div>';
  var modal = openModal(m.title + " — detail", html);
  modal.querySelector("[data-close]").addEventListener("click", closeModal);
  var e = modal.querySelector("[data-edit]"); if(e) e.addEventListener("click", function(){ closeModal(); openForm(m, id); });
  var c = modal.querySelector("[data-cancel]"); if(c) c.addEventListener("click", function(){ closeModal(); askCancel(m, id); });
  var d = modal.querySelector("[data-del]"); if(d) d.addEventListener("click", function(){ closeModal(); askDelete(m, id); });
}

function openForm(m, id){
  var r = id ? Store.get(m.k, id) : {};
  var html = '<form id="crudForm" novalidate><div class="form-grid">';
  m.fields.forEach(function(f){
    var v = r[f.k] !== undefined ? r[f.k] : (f.type === "select" && f.opts ? f.opts[0] : "");
    html += '<div class="field' + (f.type === "textarea" ? " span2" : "") + '"><label for="fld-' + f.k + '">' +
      esc(f.label) + (f.req ? " *" : "") + '</label>';
    if(f.type === "select"){
      html += '<select id="fld-' + f.k + '" name="' + f.k + '">';
      f.opts.forEach(function(o){ html += '<option ' + (v===o?"selected":"") + '>' + esc(o) + '</option>'; });
      html += '</select>';
    } else if(f.type === "ref"){
      var list = Store.list(f.ref);
      html += '<select id="fld-' + f.k + '" name="' + f.k + '"><option value="">— choose —</option>';
      list.forEach(function(o){
        html += '<option value="' + o.id + '" ' + (String(v)===String(o.id)?"selected":"") + '>' +
          esc(o.name || o.title || o.clinicName || ("#" + o.id)) + '</option>';
      });
      html += '</select>';
    } else if(f.type === "textarea"){
      html += '<textarea id="fld-' + f.k + '" name="' + f.k + '">' + esc(v) + '</textarea>';
    } else {
      html += '<input id="fld-' + f.k + '" name="' + f.k + '" type="' + f.type + '" value="' + esc(v) + '"' +
        (f.step ? ' step="' + f.step + '"' : '') + '>';
    }
    html += '<p class="err" data-err="' + f.k + '" hidden></p></div>';
  });
  html += '</div><div class="modal-actions">' +
    '<button type="button" class="btn btn-ghost" data-closeform>Cancel</button>' +
    '<button type="submit" class="btn btn-primary">' + (id ? "Save changes" : "Create " + m.singular) + '</button></div></form>';
  var modal = openModal((id ? "Edit " : "New ") + m.singular, html);
  modal.querySelector("[data-closeform]").addEventListener("click", closeModal);
  modal.querySelector("#crudForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    submitForm(m, id, modal);
  });
}

function submitForm(m, id, modal){
  var values = {}, valid = true;
  m.fields.forEach(function(f){
    var el = modal.querySelector("#fld-" + f.k);
    var errEl = modal.querySelector('[data-err="' + f.k + '"]');
    var v = el.value.trim();
    var msg = null;
    if(f.req && !v) msg = "This field is required.";
    else if(f.type === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = "Please enter a valid email address.";
    else if(f.type === "number" && v !== "" && (isNaN(Number(v)) || (f.min !== undefined && Number(v) < f.min)))
      msg = "Please enter a number" + (f.min !== undefined ? " of at least " + f.min : "") + ".";
    else if(f.type === "ref" && f.req && !v) msg = "Please choose one.";
    if(msg){ errEl.textContent = msg; errEl.hidden = false; valid = false; }
    else { errEl.hidden = true; values[f.k] = (f.type === "number" && v !== "") ? Number(v) : v; }
  });
  if(!valid){ toast("Please fix the highlighted fields.", "err"); return; }
  if(m.validate){
    var custom = m.validate(values, id);
    if(custom){ toast(custom, "err"); return; }
  }
  try{
    if(id){ Store.update(m.k, id, values); toast(m.singular.charAt(0).toUpperCase() + m.singular.slice(1) + " updated.", "ok"); }
    else { Store.create(m.k, values); toast(m.singular.charAt(0).toUpperCase() + m.singular.slice(1) + " created.", "ok"); }
    closeModal(); render(m);
  }catch(e){ toast("Could not save: " + e.message, "err"); }
}

function askDelete(m, id){
  var r = Store.get(m.k, id);
  confirmDialog("Delete this " + m.singular + " (" + (r.name || r.title || "#" + id) + ")? This cannot be undone.", function(){
    Store.remove(m.k, id);
    toast(m.singular.charAt(0).toUpperCase() + m.singular.slice(1) + " deleted.", "ok");
    render(m);
  }, "Yes, delete");
}

/* Financial records are never erased: Cancel or Reverse with a mandatory reason */
function askCancel(m, id){
  var r = Store.get(m.k, id);
  var isReversal = ["payments","expenses","subscriptionPayments"].indexOf(m.k) !== -1;
  var word = isReversal ? "reverse" : "cancel";
  var html = '<form id="cancelForm"><div class="field"><label for="reason">Reason (required, saved to the audit log)</label>' +
    '<textarea id="reason" required></textarea><p class="err" data-err="reason" hidden></p></div>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-closeform>Keep record</button>' +
    '<button type="submit" class="btn btn-danger">Yes, ' + word + ' it</button></div></form>';
  var modal = openModal((isReversal ? "Reverse " : "Cancel ") + m.singular, html);
  modal.querySelector("[data-closeform]").addEventListener("click", closeModal);
  modal.querySelector("#cancelForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    var reason = modal.querySelector("#reason").value.trim();
    var errEl = modal.querySelector('[data-err="reason"]');
    if(!reason){ errEl.textContent = "A reason is required."; errEl.hidden = false; return; }
    var patch = { status: isReversal ? "Reversed" : "Cancelled", cancelReason: reason };
    Store.update(m.k, id, patch);
    Store.log(isReversal ? "Reversed" : "Cancelled", m.k, (r.name || r.title || "#" + id) + " — " + reason);
    Store.save();
    closeModal(); toast(m.singular + " " + word + "ed with reason recorded.", "ok");
    render(m);
  });
}

window.Crud = { render: render };
})();