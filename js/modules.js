/* modules.js — configuration for every module screen.
   The generic CRUD engine in crud.js reads this file, so adding a module
   here automatically gives it list/search/filter/sort/pagination/forms. */
(function(){
"use strict";

/* helper: field definition */
function f(k,label,type,extra){
  return Object.assign({k:k,label:label,type:type||"text"}, extra||{});
}
function ref(k,label,module,req){
  return {k:k,label:label,type:"ref",ref:module,req:req};
}

var DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

window.MODULES = [
  { k:"patients", title:"Patients", group:"Front Desk", singular:"patient",
    cols:["code","name","phone","gender","city"],
    fields:[ f("code","Patient code","text",{req:true}), f("name","Full name","text",{req:true}),
      f("phone","Phone","tel",{req:true}), f("gender","Gender","select",{opts:["Male","Female","Other"]}),
      f("dob","Date of birth","date"), f("bloodGroup","Blood group"),
      f("city","City"), f("notes","Notes","textarea") ],
    search:["code","name","phone","city"], filters:[{k:"gender",label:"Gender"}] },

  { k:"doctors", title:"Doctors", group:"Front Desk", singular:"doctor",
    cols:["name","specialty","phone","fee","branch"],
    fields:[ f("name","Doctor name","text",{req:true}), f("specialty","Specialty","text",{req:true}),
      f("phone","Phone","tel",{req:true}), f("fee","Consultation fee (PKR)","number",{req:true,min:0}),
      ref("branch","Branch","branches") ],
    search:["name","specialty"], filters:[{k:"specialty",label:"Specialty"}] },

  { k:"schedules", title:"Doctor schedules", group:"Front Desk", singular:"schedule",
    cols:["doctor","day","start","end","room"],
    fields:[ ref("doctor","Doctor","doctors",true), f("day","Day","select",{opts:DAYS,req:true}),
      f("start","Start time","time",{req:true}), f("end","End time","time",{req:true}),
      f("room","Room") ],
    search:["room"], filters:[{k:"day",label:"Day",opts:DAYS}] },

  { k:"appointments", title:"Appointments", group:"Front Desk", singular:"appointment",
    cols:["patient","doctor","date","time","status"],
    fields:[ ref("patient","Patient","patients",true), ref("doctor","Doctor","doctors",true),
      f("date","Date","date",{req:true}), f("time","Time","time",{req:true}),
      f("reason","Reason","textarea"), f("status","Status","select",{opts:["Scheduled","Completed","Cancelled"]}) ],
    search:["reason"], filters:[{k:"status",label:"Status",opts:["Scheduled","Completed","Cancelled"]}],
    /* HARD RULE: the same doctor + date + time slot can never be booked twice */
    validate:function(v,id){
      var clash = Store.list("appointments").find(function(a){
        return a.doctor==v.doctor && a.date===v.date && a.time===v.time && a.id!==id && a.status!=="Cancelled";
      });
      return clash ? "That time slot is already booked for this doctor. Please pick another time." : null;
    } },

  { k:"tokens", title:"Tokens", group:"Front Desk", singular:"token",
    cols:["number","appointment","date","status"],
    fields:[ f("number","Token number","number",{req:true,min:1}), ref("appointment","Appointment","appointments",true),
      f("date","Date","date",{req:true}), f("status","Status","select",{opts:["Waiting","Called","Done"]}) ],
    search:[], filters:[{k:"status",label:"Status",opts:["Waiting","Called","Done"]}] },

  { k:"visits", title:"Visits", group:"Clinical", singular:"visit",
    cols:["patient","doctor","date","complaint"],
    fields:[ ref("patient","Patient","patients",true), ref("doctor","Doctor","doctors",true),
      f("date","Date","date",{req:true}), f("complaint","Main complaint","text",{req:true}),
      f("notes","Doctor notes","textarea") ],
    search:["complaint","notes"], filters:[] },

  { k:"vitals", title:"Vitals", group:"Clinical", singular:"vital",
    cols:["visit","temperature","bp","pulse","weight"],
    fields:[ ref("visit","Visit","visits",true), f("temperature","Temperature (°C)","number",{step:"0.1"}),
      f("bp","Blood pressure (e.g. 120/80)"), f("pulse","Pulse (bpm)","number",{min:0}),
      f("weight","Weight (kg)","number",{min:0}), f("height","Height (cm)","number",{min:0}) ],
    search:[], filters:[] },

  { k:"diagnoses", title:"Diagnoses", group:"Clinical", singular:"diagnosis",
    cols:["visit","name","details"],
    fields:[ ref("visit","Visit","visits",true), f("name","Diagnosis","text",{req:true}),
      f("details","Details","textarea") ],
    search:["name","details"], filters:[] },

  { k:"prescriptions", title:"Prescriptions", group:"Clinical", singular:"prescription",
    cols:["visit","medicine","dosage","duration"],
    fields:[ ref("visit","Visit","visits",true), ref("medicine","Medicine","medicines",true),
      f("dosage","Dosage","text",{req:true}), f("duration","Duration","text",{req:true}),
      f("instructions","Instructions","textarea") ],
    search:["dosage"], filters:[] },

  { k:"medicines", title:"Medicines list", group:"Clinical", singular:"medicine",
    cols:["name","form","price","stock"],
    fields:[ f("name","Medicine name","text",{req:true}),
      f("form","Form","select",{opts:["Tablet","Capsule","Syrup","Injection","Ointment","Other"]}),
      f("price","Price (PKR)","number",{req:true,min:0}), f("stock","Stock quantity","number",{min:0}) ],
    search:["name"], filters:[{k:"form",label:"Form",opts:["Tablet","Capsule","Syrup","Injection","Ointment","Other"]}] },

  { k:"labRequests", title:"Lab requests", group:"Clinical", singular:"lab request",
    cols:["visit","testName","status"],
    fields:[ ref("visit","Visit","visits",true), f("testName","Test name","text",{req:true}),
      f("notes","Notes","textarea"), f("status","Status","select",{opts:["Pending","Completed"]}) ],
    search:["testName"], filters:[{k:"status",label:"Status",opts:["Pending","Completed"]}] },

  { k:"documents", title:"Patient documents", group:"Clinical", singular:"document",
    cols:["patient","title","type","link"],
    fields:[ ref("patient","Patient","patients",true), f("title","Title","text",{req:true}),
      f("type","Type","select",{opts:["Report","Prescription","Scan","Other"]}),
      f("link","File name or link") ],
    search:["title"], filters:[{k:"type",label:"Type",opts:["Report","Prescription","Scan","Other"]}] },

  { k:"followups", title:"Follow-ups", group:"Clinical", singular:"follow-up",
    cols:["patient","date","note","done"],
    fields:[ ref("patient","Patient","patients",true), f("date","Due date","date",{req:true}),
      f("note","Note","text",{req:true}), f("done","Done?","select",{opts:["No","Yes"]}) ],
    search:["note"], filters:[{k:"done",label:"Done",opts:["Yes","No"]}] },

  { k:"services", title:"Services and fees", group:"Billing", singular:"service",
    cols:["name","category","fee"],
    fields:[ f("name","Service name","text",{req:true}),
      f("category","Category","select",{opts:["Consultation","Lab","Procedure","Other"]}),
      f("fee","Fee (PKR)","number",{req:true,min:0}) ],
    search:["name"], filters:[{k:"category",label:"Category",opts:["Consultation","Lab","Procedure","Other"]}] },

  { k:"invoices", title:"Invoices", group:"Billing", singular:"invoice", financial:true,
    cols:["patient","service","amount","date","status"],
    fields:[ ref("patient","Patient","patients",true), ref("service","Service","services",true),
      f("amount","Amount (PKR)","number",{req:true,min:1}), f("date","Date","date",{req:true}),
      f("status","Status","select",{opts:["Draft","Issued","Paid","Cancelled"]}) ],
    search:[], filters:[{k:"status",label:"Status",opts:["Draft","Issued","Paid","Cancelled"]}] },

  { k:"payments", title:"Payments", group:"Billing", singular:"payment", financial:true,
    cols:["invoice","amount","method","date","status"],
    fields:[ ref("invoice","Invoice","invoices",true), f("amount","Amount (PKR)","number",{req:true,min:1}),
      f("method","Method","select",{opts:["Cash","Card","Bank Transfer"]}), f("date","Date","date",{req:true}),
      f("status","Status","select",{opts:["Completed","Reversed"]}) ],
    search:[], filters:[{k:"status",label:"Status",opts:["Completed","Reversed"]}] },

  { k:"expenses", title:"Expenses", group:"Billing", singular:"expense", financial:true,
    cols:["title","category","amount","date","status"],
    fields:[ f("title","Expense title","text",{req:true}),
      f("category","Category","select",{opts:["Rent","Salaries","Utilities","Supplies","Other"]}),
      f("amount","Amount (PKR)","number",{req:true,min:1}), f("date","Date","date",{req:true}),
      f("status","Status","select",{opts:["Recorded","Reversed"]}) ],
    search:["title"], filters:[{k:"category",label:"Category",opts:["Rent","Salaries","Utilities","Supplies","Other"]}] },

  { k:"certificates", title:"Certificates", group:"Clinical", singular:"certificate",
    cols:["patient","type","date","details"],
    fields:[ ref("patient","Patient","patients",true),
      f("type","Type","select",{opts:["Sickness","Fitness","Medical"]}), f("date","Date","date",{req:true}),
      f("details","Details","textarea") ],
    search:["details"], filters:[{k:"type",label:"Type",opts:["Sickness","Fitness","Medical"]}] },

  { k:"users", title:"Users and roles", group:"Administration", singular:"user",
    cols:["name","username","role","phone"],
    fields:[ f("name","Full name","text",{req:true}), f("username","Username","text",{req:true}),
      f("role","Role","select",{opts:["Receptionist","Doctor","Patient","Super Admin"]}),
      f("phone","Phone","tel") ],
    search:["name","username"], filters:[{k:"role",label:"Role",opts:["Receptionist","Doctor","Patient","Super Admin"]}] },

  { k:"branches", title:"Branches", group:"Administration", singular:"branch",
    cols:["name","city","phone","address"],
    fields:[ f("name","Branch name","text",{req:true}), f("city","City","text",{req:true}),
      f("phone","Phone","tel"), f("address","Address","textarea") ],
    search:["name","city"], filters:[] },

  { k:"notifications", title:"Notifications", group:"Administration", singular:"notification",
    cols:["title","date","read"],
    fields:[ f("title","Title","text",{req:true}), f("message","Message","textarea",{req:true}),
      f("date","Date","date",{req:true}), f("read","Read?","select",{opts:["No","Yes"]}) ],
    search:["title","message"], filters:[{k:"read",label:"Read",opts:["Yes","No"]}] },

  { k:"messages", title:"Contact messages", group:"Administration", singular:"message",
    cols:["name","email","subject","status"],
    fields:[ f("name","Sender name","text",{req:true}), f("email","Email","email",{req:true}),
      f("subject","Subject","text",{req:true}), f("message","Message","textarea",{req:true}),
      f("status","Status","select",{opts:["New","Replied"]}) ],
    search:["name","subject"], filters:[{k:"status",label:"Status",opts:["New","Replied"]}] },

  { k:"tenants", title:"Tenants", group:"SaaS", singular:"tenant",
    cols:["clinicName","owner","plan","status"],
    fields:[ f("clinicName","Clinic name","text",{req:true}), f("owner","Owner name","text",{req:true}),
      ref("plan","Plan","plans",true), f("status","Status","select",{opts:["Trial","Active","Cancelled"]}) ],
    search:["clinicName","owner"], filters:[{k:"status",label:"Status",opts:["Trial","Active","Cancelled"]}] },

  { k:"plans", title:"Plans", group:"SaaS", singular:"plan",
    cols:["name","price","features"],
    fields:[ f("name","Plan name","text",{req:true}), f("price","Price (PKR / month)","number",{req:true,min:0}),
      f("features","What is included","textarea") ],
    search:["name"], filters:[] },

  { k:"subscriptions", title:"Subscriptions", group:"SaaS", singular:"subscription", financial:true,
    cols:["tenant","plan","start","status"],
    fields:[ ref("tenant","Tenant","tenants",true), ref("plan","Plan","plans",true),
      f("start","Start date","date",{req:true}), f("status","Status","select",{opts:["Active","Cancelled"]}) ],
    search:[], filters:[{k:"status",label:"Status",opts:["Active","Cancelled"]}] },

  { k:"subscriptionPayments", title:"Subscription payments", group:"SaaS", singular:"subscription payment", financial:true,
    cols:["subscription","amount","method","date","status"],
    fields:[ ref("subscription","Subscription","subscriptions",true), f("amount","Amount (PKR)","number",{req:true,min:1}),
      f("method","Method","select",{opts:["Cash","Card","Bank Transfer"]}), f("date","Date","date",{req:true}),
      f("status","Status","select",{opts:["Completed","Reversed"]}) ],
    search:[], filters:[{k:"status",label:"Status",opts:["Completed","Reversed"]}] }
];

/* Audit log: auto-written, read-only. Defined separately so no Create/Edit/Delete UI is shown. */
window.AUDIT_MODULE = {
  k:"auditLog", title:"Audit log", group:"Administration", singular:"audit entry", readOnly:true,
  cols:["at","user","action","module","details"],
  fields:[ f("at","When"), f("user","User"), f("action","Action"), f("module","Module"), f("details","Details") ],
  search:["user","module","details","action"], filters:[{k:"action",label:"Action",opts:["Created","Updated","Deleted","Cancelled","Reversed","Seeded"]}]
};

window.getModule = function(key){
  if(key === "auditLog") return window.AUDIT_MODULE;
  return window.MODULES.find(function(m){ return m.k === key; }) || null;
};
})();