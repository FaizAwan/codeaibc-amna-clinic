/* ui.js — small shared helpers: escaping, toasts, modals, labels for referenced records */
(function(){
"use strict";

function esc(v){
  if(v === null || v === undefined) return "";
  return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function toast(msg, type){
  var root = document.getElementById("toastRoot");
  var t = document.createElement("div");
  t.className = "toast " + (type || "");
  t.textContent = msg;
  root.appendChild(t);
  setTimeout(function(){ t.remove(); }, 3500);
}

function openModal(title, bodyHTML){
  closeModal();
  var back = document.createElement("div");
  back.className = "modal-back";
  back.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
    '<h2>' + esc(title) + '</h2><div class="modal-body">' + bodyHTML + '</div></div>';
  back.addEventListener("click", function(e){ if(e.target === back) closeModal(); });
  document.getElementById("modalRoot").appendChild(back);
  var first = back.querySelector("input,select,textarea,button");
  if(first) first.focus();
  return back;
}
function closeModal(){ var r = document.getElementById("modalRoot"); if(r) r.innerHTML = ""; }

function confirmDialog(message, onYes, yesLabel){
  var m = openModal("Please confirm", '<p>' + esc(message) + '</p>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-no>Keep it</button>' +
    '<button type="button" class="btn btn-danger" data-yes>' + esc(yesLabel || "Yes, continue") + '</button></div>');
  m.querySelector("[data-no]").addEventListener("click", closeModal);
  m.querySelector("[data-yes]").addEventListener("click", function(){ closeModal(); onYes(); });
}

/* Human-readable label for a referenced record (used in tables and detail views) */
function refLabel(moduleKey, id){
  var r = Store.get(moduleKey, Number(id));
  if(!r) return "—";
  return r.name || r.title || r.clinicName || r.testName || ("#" + r.id);
}

/* Format a value for display in tables and detail views */
function displayValue(mod, field, value){
  if(value === "" || value === null || value === undefined) return "—";
  if(field && field.type === "ref") return esc(refLabel(field.ref, value));
  if(field && field.type === "date") return esc(value);
  return esc(value);
}

window.esc = esc; window.toast = toast; window.openModal = openModal;
window.closeModal = closeModal; window.confirmDialog = confirmDialog;
window.refLabel = refLabel; window.displayValue = displayValue;
})();