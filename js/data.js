/* data.js — the ONLY file that touches localStorage.
   Every screen talks to Store.list/get/create/update/remove, so the storage
   can later be replaced by a real API without changing the screens. */
(function(){
"use strict";

function seed(){
  return {
    meta:{seq:{}},
    settings:{clinicName:"Sehat Family Clinic",address:"12-B Main Boulevard, Lahore",phone:"042-111-222-333",currency:"PKR",tokenFee:200,openingHours:"9:00 AM - 9:00 PM"},
    branches:[
      {id:1,name:"Main Branch",city:"Lahore",phone:"042-111-222-333",address:"12-B Main Boulevard, Lahore"},
      {id:2,name:"Town Clinic",city:"Kasur",phone:"049-555-666",address:"Shop 4, Kacheri Road, Kasur"}],
    doctors:[
      {id:1,name:"Dr. Ayesha Khan",specialty:"General Physician",phone:"0300-1234567",fee:1500,branch:1},
      {id:2,name:"Dr. Bilal Ahmed",specialty:"Child Specialist",phone:"0301-7654321",fee:2000,branch:2}],
    patients:[
      {id:1,code:"P-001",name:"Fatima Noor",phone:"0321-1112223",gender:"Female",dob:"1994-03-12",city:"Lahore",bloodGroup:"A+",notes:"Allergic to penicillin."},
      {id:2,code:"P-002",name:"Usman Tariq",phone:"0333-4445556",gender:"Male",dob:"1988-11-02",city:"Lahore",bloodGroup:"O+",notes:""},
      {id:3,code:"P-003",name:"Hina Aslam",phone:"0345-7778889",gender:"Female",dob:"2020-06-25",city:"Kasur",bloodGroup:"B+",notes:"Accompanied by mother."}],
    schedules:[
      {id:1,doctor:1,day:"Monday",start:"09:00",end:"13:00",room:"Room 1"},
      {id:2,doctor:1,day:"Wednesday",start:"09:00",end:"13:00",room:"Room 1"},
      {id:3,doctor:2,day:"Tuesday",start:"16:00",end:"20:00",room:"Room 2"},
      {id:4,doctor:2,day:"Thursday",start:"16:00",end:"20:00",room:"Room 2"}],
    appointments:[
      {id:1,patient:1,doctor:1,date:"2026-01-06",time:"09:30",reason:"Fever and headache",status:"Completed"},
      {id:2,patient:2,doctor:2,date:"2026-01-06",time:"16:30",reason:"Child vaccination follow-up",status:"Scheduled"},
      {id:3,patient:3,doctor:2,date:"2026-01-07",time:"17:00",reason:"Cough",status:"Scheduled"}],
    tokens:[
      {id:1,appointment:1,number:1,date:"2026-01-06",status:"Done"},
      {id:2,appointment:2,number:2,date:"2026-01-06",status:"Called"},
      {id:3,appointment:3,number:3,date:"2026-01-07",status:"Waiting"}],
    visits:[
      {id:1,patient:1,doctor:1,date:"2026-01-06",complaint:"Fever for 3 days",notes:"Throat congested, no rash."},
      {id:2,patient:2,doctor:2,date:"2025-12-20",complaint:"Routine check-up",notes:"Growth normal."}],
    vitals:[
      {id:1,visit:1,temperature:38.4,bp:"120/80",pulse:92,weight:58,height:163},
      {id:2,visit:2,temperature:36.8,bp:"110/70",pulse:80,weight:22,height:98}],
    diagnoses:[
      {id:1,visit:1,name:"Viral fever",details:"Symptomatic treatment, review in 3 days."},
      {id:2,visit:2,name:"Healthy growth",details:"No concerns."}],
    medicines:[
      {id:1,name:"Paracetamol 500mg",form:"Tablet",price:30,stock:120},
      {id:2,name:"Cetirizine syrup",form:"Syrup",price:120,stock:40},
      {id:3,name:"Amoxicillin 250mg",form:"Capsule",price:210,stock:60},
      {id:4,name:"Vicks VapoRub",form:"Ointment",price:350,stock:25},
      {id:5,name:"ORS sachet",form:"Other",price:25,stock:200}],
    prescriptions:[
      {id:1,visit:1,medicine:1,dosage:"1 tablet",duration:"3 days",instructions:"After meals"},
      {id:2,visit:1,medicine:2,dosage:"5 ml",duration:"5 days",instructions:"At night"}],
    labRequests:[
      {id:1,visit:1,testName:"Complete Blood Count (CBC)",notes:"Fasting not required",status:"Completed"},
      {id:2,visit:1,testName:"Dengue NS1",notes:"Rule out dengue",status:"Pending"}],
    documents:[
      {id:1,patient:1,title:"CBC report Jan 2026",type:"Report",link:"reports/cbc-fatima.pdf"},
      {id:2,patient:2,title:"Vaccination card",type:"Other",link:"docs/usman-card.pdf"}],
    followups:[
      {id:1,patient:1,date:"2026-01-09",note:"Review fever after 3 days",done:"No"},
      {id:2,patient:2,date:"2026-06-20",note:"Annual check-up",done:"No"}],
    services:[
      {id:1,name:"General consultation",fee:1500,category:"Consultation"},
      {id:2,name:"Child consultation",fee:2000,category:"Consultation"},
      {id:3,name:"CBC blood test",fee:900,category:"Lab"},
      {id:4,name:"Dressing / minor procedure",fee:700,category:"Procedure"}],
    invoices:[
      {id:1,patient:1,service:1,amount:1500,date:"2026-01-06",status:"Paid"},
      {id:2,patient:1,service:3,amount:900,date:"2026-01-06",status:"Issued"},
      {id:3,patient:2,service:2,amount:2000,date:"2025-12-20",status:"Paid"},
      {id:4,patient:3,service:2,amount:2000,date:"2026-01-07",status:"Draft"}],
    payments:[
      {id:1,invoice:1,amount:1500,method:"Cash",date:"2026-01-06",status:"Completed"},
      {id:2,invoice:3,amount:2000,method:"Card",date:"2025-12-20",status:"Completed"},
      {id:3,invoice:2,amount:450,method:"Cash",date:"2026-01-06",status:"Completed"}],
    expenses:[
      {id:1,title:"January clinic rent",category:"Rent",amount:60000,date:"2026-01-01",status:"Recorded"},
      {id:2,title:"Receptionist salary",category:"Salaries",amount:45000,date:"2026-01-01",status:"Recorded"},
      {id:3,title:"Medicine restock",category:"Supplies",amount:18500,date:"2026-01-03",status:"Recorded"}],
    certificates:[
      {id:1,patient:1,type:"Sickness",date:"2026-01-06",details:"Advised 2 days rest from work."}],
    users:[
      {id:1,name:"Sara Reception",username:"sara",role:"Receptionist",phone:"0300-0000001"},
      {id:2,name:"Dr. Ayesha Khan",username:"ayesha",role:"Doctor",phone:"0300-1234567"},
      {id:3,name:"Fatima Noor",username:"fatima",role:"Patient",phone:"0321-1112223"},
      {id:4,name:"Super Admin",username:"admin",role:"Super Admin",phone:"0300-0000000"}],
    notifications:[
      {id:1,title:"Low stock alert",message:"Vicks VapoRub stock is below 30 units.",date:"2026-01-05",read:"No"},
      {id:2,title:"Follow-up due",message:"Fatima Noor follow-up due on 2026-01-09.",date:"2026-01-06",read:"No"}],
    messages:[
      {id:1,name:"Ali Raza",email:"ali@example.com",subject:"Appointment timing",message:"Are you open on Sunday?",status:"New"},
      {id:2,name:"Sana Malik",email:"sana@example.com",subject:"Lab reports",message:"How do I collect my report?",status:"Replied"}],
    tenants:[
      {id:1,clinicName:"Sehat Family Clinic",owner:"Dr. Ayesha Khan",plan:2,status:"Active"},
      {id:2,clinicName:"Aman Eye Care",owner:"Dr. Sana Malik",plan:1,status:"Trial"}],
    plans:[
      {id:1,name:"Starter",price:6000,features:"1 branch, 2 doctors, appointments, invoices"},
      {id:2,name:"Clinic",price:6000,features:"3 branches, 8 doctors, labs, certificates, reports"},
      {id:3,name:"Group",price:6000,features:"Unlimited branches, priority support, data import"}],
    subscriptions:[
      {id:1,tenant:1,plan:2,start:"2026-01-01",status:"Active"},
      {id:2,tenant:2,plan:1,start:"2026-01-04",status:"Active"}],
    subscriptionPayments:[
      {id:1,subscription:1,amount:6000,method:"Bank Transfer",date:"2026-01-01",status:"Completed"},
      {id:2,subscription:2,amount:6000,method:"Card",date:"2026-01-04",status:"Completed"}],
    auditLog:[
      {id:1,at:"2026-01-06T09:00:00Z",user:"Demo user",action:"Seeded",module:"system",details:"Sample data loaded"}
    ]
  };
}

const Store = {
  KEY:"sehat_cms_v1", db:null,
  load(){
    try{ this.db = JSON.parse(localStorage.getItem(this.KEY)); }catch(e){ this.db = null; }
    if(!this.db || !this.db.meta){ this.db = seed(); this.save(); }
  },
  save(){ try{ localStorage.setItem(this.KEY, JSON.stringify(this.db)); }catch(e){ console.error("Save failed", e); } },
  list(t){ return (this.db[t]||[]).slice(); },
  get(t,id){ return (this.db[t]||[]).find(function(r){ return r.id === id; }); },
  nextId(t){ this.db.meta.seq[t] = (this.db.meta.seq[t]||0) + 1; return this.db.meta.seq[t]; },
  log(action, module, details){
    this.db.auditLog.unshift({ id:this.nextId("auditLog"), at:new Date().toISOString(),
      user:(Session.get() && Session.get().name) || "Demo user", action:action, module:module, details:details||"" });
  },
  create(t,o){
    var rec = Object.assign({ id:this.nextId(t), createdAt:new Date().toISOString() }, o);
    (this.db[t] = this.db[t]||[]).push(rec);
    this.log("Created", t, rec.name || rec.title || rec.code || ("#"+rec.id));
    this.save(); return rec;
  },
  update(t,id,patch){
    var r = this.get(t,id); if(!r) return null;
    Object.assign(r, patch, { updatedAt:new Date().toISOString() });
    this.log("Updated", t, r.name || r.title || r.code || ("#"+r.id));
    this.save(); return r;
  },
  remove(t,id){
    var r = this.get(t,id); if(!r) return false;
    this.db[t] = this.db[t].filter(function(x){ return x.id !== id; });
    this.log("Deleted", t, r.name || r.title || r.code || ("#"+r.id));
    this.save(); return true;
  },
  getSettings(){ return this.db.settings; },
  saveSettings(o){ this.db.settings = o; this.log("Updated","settings","Clinic settings"); this.save(); },
  exportJSON(){ return JSON.stringify(this.db, null, 2); },
  importJSON(text){
    var d = JSON.parse(text);
    if(!d || !d.meta || typeof d !== "object") throw new Error("Not a valid Sehat backup file");
    this.db = d; this.save();
  },
  reset(){ this.db = seed(); this.save(); }
};

const Session = {
  KEY:"sehat_session",
  get(){ try{ return JSON.parse(localStorage.getItem(this.KEY)); }catch(e){ return null; } },
  set(s){ localStorage.setItem(this.KEY, JSON.stringify(s)); },
  clear(){ localStorage.removeItem(this.KEY); }
};

window.Store = Store;
window.Session = Session;
Store.load();
})();