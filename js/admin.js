(() => {
  "use strict";
  const cfg = window.CONFIG || {};
  const { SUPABASE_URL: URL_, SUPABASE_KEY: KEY } = cfg;
  const $ = id => document.getElementById(id);
  // Use the exact embedded Oyo State crest and IT Officers logo already used by the acknowledgement slip.
  function applyBrandAssets(){
    document.querySelectorAll("[data-crest]").forEach(img => {
      if (window.CREST && window.CREST.data) img.src = window.CREST.data;
    });
    document.querySelectorAll("[data-oyo-logo]").forEach(img => {
      if (window.LOGO && window.LOGO.data) img.src = window.LOGO.data;
    });
  }
  applyBrandAssets();
  const TOKEN = "oyo_admin_token";
  const COLS = [
    ["sn","#",1],["photo","Photo",1],["name","Name",1],["staff_id","Staff ID",0],["gender","Gender",0],["phone","Phone",0],
    ["mda","MDA",1],["department","Department / Unit",0],["grade_level","Grade Level",1],["designation","Cadre",1],["status","Status",1],
    ["zone","Zone",0],["category","Category",0],["cadre","Cadre",0],["submitted_at","Submitted",0],
    ["passport_link","Passport",0],["career_documents_link","Career PDF",0],["qualification_documents_link","Qualification PDF",0],
    ["official_email","Official Email",0],["dob","Date of Birth",0],["state_origin","State of Origin",0],["lga_origin","LGA",0],
    ["marital_status","Marital Status",0],["first_appt_date","First Appointment",0],["confirm_date","Confirmation",0],
    ["present_appt_date","Present Appointment",0],["last_conversion","Last Conversion",0],["last_conversion_date","Conversion Date",0],
    ["last_promotion","Last Promotion",0],["last_promotion_date","Promotion Date",0],["last_posting_mda","Last Posting MDA",0],
    ["last_posting_post","Last Posting Post",0],["last_posting_date","Last Posting Date",0],["expected_retirement","Retirement",0],
    ["academic_qualifications","Qualifications",0],["professional_certifications","Memberships",0],["ict_skills","ICT Skills",0],
    ["ict_years","ICT Years",0],["trainings","Trainings",0],["projects","Projects",0],["remarks","Remarks",0]
  ];
  const NAME_KEYS = ["surname","second_name","first_name"];
  let rows = [], filtered = [], page = 1, pageSize = 50, viewMode = "list", sort = {key:"name",dir:1};
  const shown = new Set(COLS.filter(c => c[2]).map(c => c[0]));
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeUrl = v => typeof v === "string" && /^https:\/\//i.test(v);
  const date = v => { if(!v) return ""; const d = new Date(v); return Number.isNaN(+d) ? String(v) : d.toLocaleDateString("en-GB"); };
  const fullName = r => [r.surname,r.second_name,r.first_name].filter(Boolean).join(" ").trim() || r.full_name || r.name || "Unnamed officer";
  const status = r => r.expected_retirement && Date.parse(r.expected_retirement) < Date.now() ? "Retired" : "Active";
  const raw = (r,k) => k === "name" ? fullName(r) : k === "status" ? status(r) : r[k];
  function value(r,k){ const v=raw(r,k); if(v==null||v==="")return ""; if(["submitted_at","dob","expected_retirement"].includes(k)||/_date$/.test(k))return date(v); if(Array.isArray(v))return v.map(x=>typeof x==="object"?Object.values(x).filter(Boolean).join(", "):x).join("; "); if(typeof v==="object")return JSON.stringify(v); return String(v); }
  // Our own button face, so a long choice is cut with "…" inside the filter. Only for browsers that draw the list in page style.
  function faceSelect(select){ if(!CSS.supports("appearance","base-select"))return; select.querySelector(":scope>button")?.remove(); const b=document.createElement("button"); b.append(document.createElement("selectedcontent")); select.prepend(b); }
  document.querySelectorAll("#filterTrack select").forEach(faceSelect);
  function options(select,label,values){ const old=select.value; select.innerHTML=`<option value="">${esc(label)}</option>`+[...new Set(values.filter(v=>v!=null&&String(v).trim()))].sort((a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})).map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join(""); if([...select.options].some(o=>o.value===old))select.value=old; faceSelect(select); }
  function detectKey(keys){ for(const k of keys)if(rows.some(r=>r[k]!=null&&r[k]!==""))return k; return null; }
  let zoneKey=null,subjectKey=null,categoryKey=null,cadreKey=null;
  function setupFilters(){
    zoneKey=detectKey(["zone","zone_name","administrative_zone","senatorial_zone"]);
    subjectKey=detectKey(["subject","subject_area","ict_subject"]);
    categoryKey=detectKey(["staff_category","category","officer_category"]);
    cadreKey=detectKey(["cadre","service_cadre","officer_cadre"]);
    $("zoneWrap").hidden=!zoneKey;
    options($("fZone"),"All Zones",zoneKey?rows.map(r=>r[zoneKey]):[]);
    $("subjectWrap").hidden=!subjectKey;
    if(subjectKey)options($("fSubject"),"All Subjects",rows.map(r=>r[subjectKey]));
    options($("fMda"),"All MDAs",rows.map(r=>r.mda));
    options($("fGl"),"All Grade Levels",rows.map(r=>r.grade_level));
    options($("fGender"),"All Genders",rows.map(r=>r.gender));
    $("categoryWrap").hidden=!categoryKey; $("cadreWrap").hidden=!cadreKey;
    if(categoryKey)options($("fCategory"),"All Categories",rows.map(r=>r[categoryKey]));
    if(cadreKey)options($("fCadre"),"All Cadres",rows.map(r=>r[cadreKey]));
    updateZoneDependentFilters();
  }
  function updateZoneDependentFilters(){
    const selected=Boolean(zoneKey && $("fZone").value);
    $("categoryWrap").hidden=!(categoryKey && selected);
    $("cadreWrap").hidden=!(cadreKey && selected);
    if(!selected){$("fCategory").value="";$("fCadre").value="";}
  }
  // The header shows the name saved on the signed-in account (Google sign-in fills it in by itself)
  // Saved on the admin's own sign-in account. The role is a label only; it grants no access.
  let me=null,mePhoto=null;
  const AVATARS="admin-avatars",ownPhoto=u=>String(u||"").startsWith(`${URL_}/storage/v1/object/public/${AVATARS}/`)?u:"";
  function face(box,url){box.textContent="";if(url){const i=new Image();i.src=url;i.alt="";box.append(i);}else box.innerHTML='<svg viewBox="0 0 24 24" class="i"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0"/></svg>';}
  // The Dashboard circle carries the admin's photo; the crest stands in until there is one
  let crestSrc="";
  function dashFace(url){const b=$("avBtn"),i=b.querySelector("img");crestSrc=crestSrc||i.getAttribute("src")||"";b.classList.toggle("has-photo",!!url);const src=url||crestSrc;if(src)i.src=src;}
  $("avBtn").onclick=()=>{location.hash="me";};
  function showMe(user){
    me=user;mePhoto=null;const m=user?.user_metadata||{},name=String(m.full_name||m.name||m.display_name||"").trim(),role=String(m.job_title||"").trim();
    // Surname only in the header (names are written surname first); the full name is on hover
    const who=$("adminMenu").querySelector(".am-who"),small=who.querySelector("small");
    who.querySelector("b").textContent=name.split(/[\s,]+/)[0]||"Administrator";small.textContent=role;small.hidden=!role;
    face($("adminMenu").querySelector(".face"),ownPhoto(m.admin_avatar));face($("meFace"),ownPhoto(m.admin_avatar));dashFace(ownPhoto(m.admin_avatar));
    $("meEmail").textContent=user?.email||"…";$("meName").value=name;$("meRole").value=role;$("meFile").value="";$("meMsg").textContent="";
    $("meStaff").value=myRecord().rec?.staff_id||"";profileState();
  }
  // The register entry for this admin. Verified only when its official email is the sign-in email
  // (worked out from the records each time, never stored). A Staff ID link is the admin's own claim.
  function myRecord(){
    const mail=String(me?.email||"").trim().toLowerCase();
    const same=mail?rows.filter(r=>String(r.official_email||"").trim().toLowerCase()===mail):[];
    if(same.length===1)return {rec:same[0],verified:true};
    // Confirmed by the system owner in Supabase (app_metadata cannot be changed by the account itself)
    const sure=String(me?.app_metadata?.register_ref||""),confirmed=sure?rows.find(r=>rowId(r)===sure):null;
    if(confirmed)return {rec:confirmed,verified:true};
    const ref=String(me?.user_metadata?.register_ref||"");
    return {rec:ref?rows.find(r=>rowId(r)===ref):null,verified:false};
  }
  // Linking by hand: Staff ID, slip reference, phone or official email. Every match is returned,
  // so a value shared by two records is never linked by guesswork.
  function findRecords(text){
    const t=text.trim().toLowerCase(),tail=v=>String(v||"").replace(/\D/g,"").slice(-10);
    const phone=/^\+?[\d\s()-]+$/.test(t)&&tail(t).length===10?tail(t):"";
    return t?rows.filter(r=>[r.staff_id,r.ref,r.official_email].some(v=>String(v||"").trim().toLowerCase()===t)||(phone&&tail(r.phone)===phone)):[];
  }
  // Marks on the header: amber "!" until name, role and photo are saved; green tick when complete and verified
  function profileState(){
    const m=me?.user_metadata||{},{rec,verified}=myRecord();
    const missing=[!String(m.full_name||m.name||m.display_name||"").trim()&&"name",!String(m.job_title||"").trim()&&"role",!ownPhoto(m.admin_avatar)&&"photo"].filter(Boolean);
    const todo=!!me&&missing.length>0,ok=!!me&&!todo&&verified;
    const say=todo?`Profile not updated: add your ${missing.join(", ")}`:ok?"Profile verified against the register":"My profile";
    [$("adminMenu"),$("avBtn")].forEach(b=>{b.classList.toggle("todo",todo);b.classList.toggle("verified",ok);b.title=say;});
    $("meState").textContent=say;
    showRecord(me?rec:null);
    const box=$("meRecord");$("meStaffWrap").hidden=verified;
    if(loading&&!rows.length)return;
    if(!me){box.textContent="";return;}
    box.className="me-record"+(verified?" ok":"");
    box.innerHTML=rec?`<b>${verified?"✓ Verified on the register":"Linked, not verified"}</b><span>${esc(fullName(rec))}${rec.staff_id?", "+esc(rec.staff_id):""}</span>${verified?"":"<span>To verify, the system owner confirms this record for your account.</span>"}<a href="#o/${encodeURIComponent(rowId(rec))}">View register record</a>`:"<b>Not linked to the register</b><span>It links by itself when a record’s official email matches your sign-in email. Otherwise enter your Staff ID, slip reference, phone number or official email.</span>";
  }
  let meDone=false; // the account request has finished, whether or not it worked
  // Placeholders in the shape of the outlook
  const skl=w=>`<i class="sk skl" style="width:${w}"></i>`;
  function meSkeleton(){
    const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
    const card=body=>`<article class="panel me-card"><h3>${skl("110px")}</h3>${body}</article>`;
    return `<span class="sr" role="status">Loading your profile</span><div class="me-tiles" aria-hidden="true">${many(4,i=>`<article class="panel me-tile"><small>${skl("60%")}</small><b>${skl("75%")}</b><span>${skl("55%")}${i?"":"<br>"+skl("35%")}</span></article>`)}</div>`+
      card(`<div class="me-bar sk"></div><p>${skl("190px")}</p><ol class="me-line">${many(5,()=>`<li><b>${skl("80px")}</b><small>${skl("60%")}</small></li>`)}</ol>`)+
      `<div class="me-grid" aria-hidden="true">`+card(many(2,()=>`<div class="me-row"><span>${skl("130px")}<small>${skl("70px")}</small></span><b>${skl("60px")}</b></div>`))+
      card(many(7,i=>`<div class="me-check"><i class="sk"></i>${skl(90+i*23%70+"px")}</div>`))+
      card(`<p>${skl("90px")}</p><div class="chips">${[130,110,140,170,90,160,150,120,130].map(w=>`<span class="sk" style="width:${w}px">&nbsp;</span>`).join("")}</div>`)+`</div>`;
  }
  // Coming up: public holidays and birthdays. Islamic dates follow the calendar estimate, so they read "expected".
  const day=(y,m,d)=>new Date(y,m-1,d);
  function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,n=h+l-7*Math.floor((a+11*h+22*l)/451)+114;return day(y,Math.floor(n/31),n%31+1);}
  function holidays(from,to){
    const out=[];
    for(let y=from.getFullYear();y<=to.getFullYear();y++){
      [[1,1,"New Year’s Day"],[5,1,"Workers’ Day"],[6,12,"Democracy Day"],[8,20,"Isese Day (Oyo)"],[10,1,"Independence Day"],[12,25,"Christmas Day"],[12,26,"Boxing Day"]].forEach(([m,d,t])=>out.push([t,day(y,m,d)]));
      const e=easter(y);out.push(["Good Friday",day(y,e.getMonth()+1,e.getDate()-2)],["Easter Monday",day(y,e.getMonth()+1,e.getDate()+1)]);
    }
    try{
      const hijri=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{month:"numeric",day:"numeric"});
      for(let d=new Date(from);d<=to;d.setDate(d.getDate()+1)){
        const p=hijri.formatToParts(d),get=k=>+p.find(x=>x.type===k).value,key=get("month")+"/"+get("day"),t={"10/1":"Eid al-Fitr","12/10":"Eid al-Adha","3/12":"Eid-el-Maulud"}[key];
        if(t)out.push([t+" (expected)",new Date(d)]);
      }
    }catch(e){}
    return out.filter(x=>x[1]>=from&&x[1]<=to);
  }
  // Next time this date of birth comes round, today included
  function birthday(dob,from){
    const m=/^\d{4}-(\d\d)-(\d\d)/.exec(String(dob||""));if(!m)return null;
    const d=day(from.getFullYear(),+m[1],+m[2]);if(d<from)d.setFullYear(d.getFullYear()+1);return d;
  }
  function comingUp(r,milestones){
    const t=new Date(),today=day(t.getFullYear(),t.getMonth()+1,t.getDate()),ahead=n=>day(t.getFullYear(),t.getMonth()+1,t.getDate()+n);
    const items=holidays(today,ahead(90)).map(([n,d])=>[n,d,"holiday"]),mine=birthday(r.dob,today);
    if(mine)items.push(["Your birthday",mine,"birthday"]);
    rows.forEach(o=>{if(rowId(o)===rowId(r))return;const d=birthday(o.dob,today);if(d&&d<=ahead(30))items.push([`${fullName(o)}’s birthday`,d,"birthday"]);});
    milestones.forEach(([n,d])=>items.push([n,new Date(d),"service"]));
    const when=d=>{const n=Math.round((d-today)/864e5);if(n<=0)return "today";if(n===1)return "tomorrow";if(n<61)return `in ${n} days`;const mo=Math.floor(n/30.4375),y=Math.floor(mo/12);return y?`in ${y} yr ${mo%12} mo`:`in ${mo} mo`;};
    return items.sort((a,b)=>a[1]-b[1]).map(([n,d,k])=>`<div class="me-row ${k}"><span>${esc(n)}<small>${esc(longDate(d))}</small></span><b>${when(d)}</b></div>`).join("");
  }
  // One line icon per skill on the form's list; anything else (older records) gets the plain chip icon
  const SKILL_ICON={
    "Software development":"M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
    "Web development":"M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18",
    "Artificial Intelligence":"M10 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM18 3v5M15.5 5.5h5",
    "Database management":"M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
    "Networking":"M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4",
    "Systems administration":"M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01M12 7.5h5M12 16.5h5",
    "Cloud computing":"M7 19h10a4 4 0 00.5-7.97A6 6 0 006 9.5 4.8 4.8 0 007 19z",
    "Cyber security":"M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5",
    "Hardware repair & maintenance":"M14.500 6a4 4 0 005 5l-9 9a2.100 2.100 0 01-3-3l9-9M14.500 6a4 4 0 014-3l-2 3 2 2 3-2a4 4 0 01-2 5",
    "Data analysis":"M4 3v18h17M9 17v-5M13.500 17V8M18 17v-8",
    "Graphic design / Multimedia":"M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4",
    "GIS":"M12 21s7-6.200 7-11.500a7 7 0 00-14 0C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z",
    "Technical support / Helpdesk":"M4 14v-2a8 8 0 0116 0v2M4 13h3v6H4zM17 13h3v6h-3zM18.500 19c0 2-3 2.500-6 2.500",
    "Project management":"M8 5H5v16h14V5h-3M8 3h8v4H8zM8.500 14l2.500 2.500 4.500-5",
    "Data entry / Digitisation":"M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"
  };
  const skillIcon=k=>`<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="${SKILL_ICON[k]||"M6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"}"/></svg>`;
  // An outlook on the linked record: only what the form beside it does not already say
  function showRecord(r){
    const box=$("meData");
    const wait=(loading&&!rows.length)||(!me&&!meDone);$("mePage").classList.toggle("loading",wait);
    if(wait){box.innerHTML=meSkeleton();$("meRecord").className="me-record";$("meRecord").innerHTML=`<b>${skl("65%")}</b><span>${skl("85%")}</span><span>${skl("45%")}</span>`;return;}
    if(!r){box.innerHTML=`<div class="panel me-empty">${rows.length?"<b>Your outlook will show here</b>Link your record using the box on the left.":"<b>Could not load records</b>Check your connection and reload the page."}</div>`;return;}
    const at=v=>Date.parse(v),now=Date.now(),start=at(r.first_appt_date),end=at(r.expected_retirement);
    const span=ms=>{const m=Math.max(0,Math.floor(ms/2629800000)),y=Math.floor(m/12);return y?`${y} yr ${m%12} mo`:`${m} mo`;};
    const pct=end>start?Math.min(100,Math.max(0,(now-start)/(end-start)*100)):0;
    const tile=(v,t,sub)=>`<article class="panel me-tile"><small>${t}</small><b>${esc(v)}</b><span>${esc(sub)}</span></article>`;
    const card=(t,body,cls="")=>`<article class="panel me-card ${cls}"><h3>${t}</h3>${body}</article>`;
    const steps=[["First appointment",r.first_appt_date],["Confirmation",r.confirm_date],["Last conversion",r.last_conversion_date],["Last promotion",r.last_promotion_date],["Present appointment",r.present_appt_date],["Retirement",r.expected_retirement]].filter(x=>at(x[1])).sort((x,y)=>at(x[1])-at(y[1]));
    const next=[];
    if(start){let n=5;const when=k=>{const d=new Date(start);d.setFullYear(d.getFullYear()+k);return +d;};while(when(n)<=now)n+=5;if(!end||when(n)<end)next.push([`${n} years of service`,when(n)]);}
    if(end>now)next.push(["Retirement",end]);
    const checks=[["Passport photograph",safeUrl(r.passport_link)],["Career documents",safeUrl(r.career_documents_link),r.career_documents_link],["Qualification documents",safeUrl(r.qualification_documents_link),r.qualification_documents_link],["Qualifications",list(r.academic_qualifications).length],["ICT skills",list(r.ict_skills).length],["Trainings",has(r.trainings)],["Projects",has(r.projects)]];
    const done=checks.filter(c=>c[1]).length,score=Math.round(done/checks.length*100);
    const skills=list(r.ict_skills).map(k=>`<li><i>${skillIcon(k)}</i>${esc(k)}</li>`).join("");
    box.innerHTML=`<div class="me-tiles">`+
      tile(r.grade_level||"—","Grade level",r.department||r.mda||"")+
      tile(start?span(now-start):"—","In service",start?"since "+longDate(r.first_appt_date):"")+
      tile(at(r.present_appt_date)?span(now-at(r.present_appt_date)):"—","On present appointment",longDate(r.present_appt_date))+
      tile(end?span(end-now):"—","Until retirement",longDate(r.expected_retirement))+`</div>`+
      card("Career journey",`<div class="me-bar" role="img" aria-label="${Math.round(pct)}% of service completed"><i style="width:${pct}%"></i></div><p>${Math.round(pct)}% of your service completed</p><ol class="me-line">${steps.map(([t,d])=>`<li class="${at(d)<=now?"past":""}"><b>${esc(longDate(d))}</b><small>${t}</small></li>`).join("")}</ol>`)+
      `<div class="me-grid">`+
      card("Coming up",`<div class="me-next" tabindex="0">${comingUp(r,next)||"<p>No dates to show.</p>"}</div>`,"next")+
      card(`Record health <em>${score}%</em>`,checks.map(([t,ok,u])=>`<div class="me-check${ok?" ok":""}"><i>${ok?"✓":"!"}</i>${u&&ok?`<a href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>`:t+(ok?"":" missing")}</div>`).join(""))+
      card("ICT strengths",`<p><b>${esc(has(r.ict_years)?r.ict_years:"—")}</b> years in ICT</p><div class="me-next" tabindex="0">${skills?`<ul class="me-skills">${skills}</ul>`:"<p>No skills recorded.</p>"}</div>`,"next")+`</div>`;
  }
  // Square 256px JPEG, so a large phone photo never goes up as it is
  async function squarePhoto(file){
    const img=await createImageBitmap(file),side=Math.min(img.width,img.height),c=document.createElement("canvas");c.width=c.height=256;
    const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,256,256);x.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,256,256);
    return new Promise(done=>c.toBlob(done,"image/jpeg",.86));
  }
  $("meFile").onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{mePhoto=await squarePhoto(file);face($("meFace"),URL.createObjectURL(mePhoto));$("meMsg").textContent="";}
    catch(err){mePhoto=null;$("meMsg").textContent="That image could not be read. Try a JPG or PNG.";}
  };
  $("meForm").onsubmit=async e=>{
    e.preventDefault();const token=sessionStorage.getItem(TOKEN),say=t=>$("meMsg").textContent=t,name=$("meName").value.trim();
    if(!name){say("Enter your full name.");return;}
    if(!me){say("Your account has not loaded yet. Refresh and try again.");return;}
    const auth={apikey:KEY,Authorization:"Bearer "+token},data={full_name:name,job_title:$("meRole").value.trim()};
    if(!myRecord().verified&&rows.length){
      const id=$("meStaff").value.trim(),found=findRecords(id),rec=found[0];
      if(id&&!found.length){say("No register record matches that. Check it and try again.");return;}
      if(found.length>1){say("More than one record matches. Use your slip reference number.");return;}
      data.register_ref=rec?rowId(rec):"";
    }
    $("meSave").disabled=true;say("Saving…");
    try{
      if(mePhoto){
        const path=`${AVATARS}/${me.id}/avatar.jpg`;
        const up=await fetch(`${URL_}/storage/v1/object/${path}`,{method:"POST",headers:{...auth,"Content-Type":"image/jpeg","x-upsert":"true"},body:mePhoto});
        if(!up.ok)throw new Error("photo");
        data.admin_avatar=`${URL_}/storage/v1/object/public/${path}?v=${Date.now()}`;
      }
      const res=await fetch(`${URL_}/auth/v1/user`,{method:"PUT",headers:{...auth,"Content-Type":"application/json"},body:JSON.stringify({data})});
      if(!res.ok)throw new Error(res.status===401?"session":"save");
      showMe(await res.json());say("Profile saved.");logAction("update_own_profile");
    }catch(err){say(err.message==="session"?"Your session has expired. Sign in again.":err.message==="photo"?"The photo could not be uploaded, so nothing was saved.":"Could not save. Check your connection and try again.");}
    finally{$("meSave").disabled=false;}
  };
  $("adminMenu").onclick=()=>{location.hash="me";};
  async function loadAdminName(token){
    try{
      const res=await fetch(`${URL_}/auth/v1/user`,{headers:{apikey:KEY,Authorization:"Bearer "+token}});if(!res.ok)return;
      const user=await res.json();if(sessionStorage.getItem(TOKEN)!==token)return;
      showMe(user);
      // A new admin has no name yet: take them to their profile once, from the dashboard only
      if(!$("meName").value&&!sessionStorage.getItem("oyo_admin_asked")&&["","#overview"].includes(location.hash)){sessionStorage.setItem("oyo_admin_asked","1");location.hash="me";}
    }catch(e){} // the header keeps "Administrator"
    finally{meDone=true;profileState();}
  }
  let loading=false;
  async function load(){
    if(!URL_||!KEY){$("count").textContent="Supabase configuration is missing. Check js/config.js.";return;}
    $("count").textContent="Loading officer records…";
    loading=true;if(!rows.length)render();
    try{
      const all=[],size=1000,token=sessionStorage.getItem(TOKEN);
      loadAdminName(token);
      for(let offset=0;;offset+=size){
        const res=await fetch(`${URL_}/rest/v1/officer_records?select=*&order=submitted_at,id&limit=${size}&offset=${offset}`,{headers:{apikey:KEY,Authorization:"Bearer "+token}});
        if(res.status===401||res.status===403){signOut("Your session has expired. Please sign in again.");return;}
        if(!res.ok){const detail=await res.text();throw new Error(detail||`Request failed (${res.status})`);}
        const batch=await res.json();all.push(...batch);if(batch.length<size)break;
      }
      loading=false;rows=all;page=1;viewMode=viewFor(pageOf());setupFilters();render();
    }catch(err){console.error("Admin data load failed",err);loading=false;profileState();if(pageOf()==="profile")$("profile").innerHTML='<div class="panel empty-state">Could not load this record. Check your connection and reload the page.</div>';$("count").textContent="Could not load records. Check your connection and press Refresh.";
      if(!rows.length){const note='<div class="empty-state"><b>Could not load records</b>Check your connection and press Refresh.</div>';$("officers").innerHTML=note;$("tbl").innerHTML=`<tbody><tr><td>${note}</td></tr></tbody>`;STAT_IDS.forEach(id=>$(id).textContent="—");$("rangeLabel").textContent="";}}
    finally{document.documentElement.classList.remove("to-doc");} // never leave the document skeleton up
  }
  function filteredRows(){
    const mda=$("fMda").value,gl=$("fGl").value,zone=$("fZone").value,gender=$("fGender").value;
    const subject=$("fSubject").value,category=$("fCategory").value,cadre=$("fCadre").value;
    const st=$("fStatus").value,days=+$("fPeriod").value;
    return rows.filter(r=>{
      if(only&&!only.ids.has(rowId(r)))return false;
      if(st&&status(r)!==st)return false;if(days&&!(Date.parse(r.submitted_at)>=Date.now()-days*864e5))return false;
      if(mda&&r.mda!==mda)return false;if(gl&&r.grade_level!==gl)return false;if(gender&&r.gender!==gender)return false;
      if(zoneKey&&zone&&r[zoneKey]!==zone)return false;
      // The All Zones state deliberately ignores category and cadre. They only narrow a selected zone.
      if(subjectKey&&subject&&r[subjectKey]!==subject)return false;
      if(zoneKey&&zone){if(categoryKey&&category&&r[categoryKey]!==category)return false;if(cadreKey&&cadre&&r[cadreKey]!==cadre)return false;}
      return true;
    });
  }
  // Search: typing only fills the dropdown. Picking a result filters the table on Overview and Register; other pages open the officer.
  let picked="",active=-1,hits=[],only=null;
  const LAST="oyo_admin_last",SEEN="oyo_admin_seen";
  const rowId=r=>String(r.ref||r.id||"");
  const listed=()=>picked?rows.filter(r=>rowId(r)===picked):filtered;
  function closeSearch(){$("qList").hidden=true;$("q").setAttribute("aria-expanded","false");$("q").removeAttribute("aria-activedescendant");active=-1;}
  function mark(){[...$("qList").querySelectorAll("[role=option]")].forEach((el,i)=>{el.setAttribute("aria-selected",i===active);if(i===active){el.scrollIntoView({block:"nearest"});$("q").setAttribute("aria-activedescendant",el.id);}});}
  function openSearch(){
    const q=$("q").value.trim().toLowerCase();if(!q){closeSearch();return;}
    const all=rows.filter(r=>[fullName(r),r.staff_id,r.phone,r.ref,r.mda,r.designation,r.grade_level,r.department].some(v=>String(v??"").toLowerCase().includes(q)));
    hits=all.slice(0,8);active=hits.length?0:-1;
    $("qList").innerHTML=hits.length?hits.map((r,i)=>`<div class="opt" role="option" id="opt${i}" data-i="${i}">${photo(r,"table-photo")}<span><b>${esc(fullName(r))}</b><small>${esc([r.staff_id,r.mda].filter(Boolean).join(" · "))}</small></span></div>`).join("")+(all.length>8?`<p>${all.length-8} more. Keep typing to narrow the list.</p>`:""):"<p>No officer matches that search.</p>";
    $("qList").hidden=false;$("q").setAttribute("aria-expanded","true");mark();
  }
  function choose(i){const r=hits[i];if(!r)return;closeSearch();if(!["overview","register"].includes(document.body.dataset.page)){$("q").value="";$("q").blur();via={ref:rowId(r),from:"search"};location.hash="o/"+encodeURIComponent(rowId(r));return;}picked=rowId(r);$("q").value=fullName(r);page=1;render();}
  function clearPick(){picked="";$("q").value="";closeSearch();}
  // Placeholders in the shape of the real content, shown until the first records arrive
  const STAT_IDS=["statOfficers","statMdas","statRecent","statPhotos"];
  function listSkeleton(){
    const bar=w=>`<i class="sk" style="width:${w}%"></i>`;
    viewMode=viewFor(pageOf());
    const cols=tableCols();
    $("tbl").innerHTML="<thead><tr>"+cols.map(c=>`<th data-k="${c[0]}">${esc(c[1])}</th>`).join("")+'<th>Actions</th></tr></thead><tbody aria-hidden="true">'+Array.from({length:12},(_,i)=>"<tr>"+cols.map(([k])=>`<td${k==="status"?' class="c-status"':""}>${bar(55+i*13%35)}</td>`).join("")+`<td>${bar(55+i*13%35)}</td>`+"</tr>").join("")+"</tbody>";
    $("officers").innerHTML=Array.from({length:12},(_,i)=>`<span class="officer-card loading" aria-hidden="true"><span class="oc-head"><i class="sk oc-photo"></i><span class="oc-who">${bar(75+i*7%20)}${bar(50+i*11%30)}${bar(65+i*5%25)}${bar(70)}</span></span><span class="oc-facts"><span>${bar(60)}</span><span>${bar(75)}</span></span></span>`).join("");
    $("tableWrap").hidden=viewMode!=="list";$("officers").classList.toggle("is-grid",viewMode==="grid");$("listView").classList.toggle("selected",viewMode==="list");$("gridView").classList.toggle("selected",viewMode==="grid");
    STAT_IDS.forEach(id=>$(id).innerHTML='<i class="sk stat-sk"></i>');
    $("rangeLabel").textContent="Loading officer records…";$("pageLabel").innerHTML="";$("prevPage").disabled=$("nextPage").disabled=true;
  }
  function render(){
    if(loading&&!rows.length){listSkeleton();showRecord(null);renderRoute();fit();return;}
    showRecord(myRecord().rec);
    if(me){if(!$("meStaff").value)$("meStaff").value=myRecord().rec?.staff_id||"";profileState();}
    pageSize=viewMode==="grid"?60:50;filtered=filteredRows();const val=r=>String(raw(r,sort.key)??"");filtered.sort((a,b)=>sort.dir*val(a).localeCompare(val(b),undefined,{numeric:true,sensitivity:"base"}));
    const list=listed();const pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(page,pages);const start=(page-1)*pageSize,items=list.slice(start,start+pageSize);
    $("statOfficers").textContent=filtered.length.toLocaleString();$("statMdas").textContent=new Set(filtered.map(r=>r.mda).filter(Boolean)).size.toLocaleString();
    $("statRecent").textContent=new Set(filtered.map(r=>r.grade_level).filter(Boolean)).size;$("statPhotos").textContent=filtered.filter(hasDoc).length.toLocaleString();$("sideCount").textContent=filtered.length.toLocaleString();$("count").textContent=`${filtered.length.toLocaleString()} matching officers · ${rows.length.toLocaleString()} total records`;
    $("rangeLabel").textContent=list.length?`Showing ${start+1}–${Math.min(start+pageSize,list.length)} of ${list.length.toLocaleString()} officers`:"No matching officers";
    const first=Math.max(1,Math.min(page-2,pages-4));$("pageLabel").innerHTML=Array.from({length:Math.min(5,pages)},(_,i)=>`<button data-p="${first+i}"${first+i===page?' class="on"':""}>${first+i}</button>`).join("");$("prevPage").disabled=page<=1;$("nextPage").disabled=page>=pages;
    renderTable(items,start);renderCards(items);renderInsights();renderRoute();fit();$("tableWrap").scrollTop=$("officers").scrollTop=0;
  }
  // On wide screens the table card and Quick Insights run to the bottom of the window
  function fit(){const dir=$("directory"),side=$("insights");dir.style.height=side.style.height="";if(!matchMedia("screen and (min-width:1201px)").matches||dir.hidden||$("app").hidden)return;const h=Math.max(420,(innerHeight-(dir.getBoundingClientRect().top+scrollY))/(+getComputedStyle(document.documentElement).getPropertyValue("--z")||1)-16)+"px";dir.style.height=side.style.height=h;}
  addEventListener("resize",fit);
  function photo(r,cls="person-photo"){return safeUrl(r.passport_link)?`<img class="${cls}" src="${esc(r.passport_link)}" alt="Passport photograph" loading="lazy">`:`<span class="${cls} person-initials">${esc((r.surname||fullName(r)||"O").slice(0,1)+(r.first_name||r.second_name||"").slice(0,1))}</span>`;}
  function actions(r){const u="#o/"+encodeURIComponent(r.ref||r.id||""),doc=[r.career_documents_link,r.qualification_documents_link].find(safeUrl);return `<td class="ab"><a href="${u}" title="View">👁</a><a href="${u}" data-print title="Print profile">⎙</a>${doc?`<a href="${esc(doc)}" target="_blank" rel="noopener" title="Open document">📄</a>`:""}</td>`;}
  // Photo next to Name shows as one "Name" column, on screen as in print (the key stays "name", so sorting works)
  function tableCols(){const cols=COLS.filter(c=>shown.has(c[0])),at=cols.findIndex((c,i)=>c[0]==="photo"&&cols[i+1]?.[0]==="name");if(at>=0)cols.splice(at,2,["name","Name",1,true]);return cols;}
  function renderTable(items,start){const cols=tableCols();let html="<thead><tr>"+cols.map(([k,label])=>`<th data-k="${k}">${esc(label)} ${sort.key===k?(sort.dir===1?"↑":"↓"):""}</th>`).join("")+"<th>Actions</th></tr></thead><tbody>";
    if(!items.length)html+=`<tr><td colspan="${cols.length+1}" class="empty-state"><b>No officers found</b>Try adjusting or clearing your filters.</td></tr>`;
    else html+=items.map((r,i)=>`<tr data-ref="${esc(encodeURIComponent(r.ref||r.id||""))}">`+cols.map(([k,,,withPhoto])=>{if(k==="sn")return `<td>${start+i+1}</td>`;if(withPhoto)return `<td><span class="who">${photo(r,"table-photo")}<span>${esc(value(r,k)||"—")}</span></span></td>`;if(k==="photo")return `<td>${photo(r,"table-photo")}</td>`;if(k==="status")return `<td class="c-status"><span class="st ${status(r)}">${status(r)}</span></td>`;if(k==="grade_level")return `<td><span class="grade-pill inline">${esc(value(r,k)||"—")}</span></td>`;if(k.endsWith("_link"))return `<td>${safeUrl(r[k])?`<a href="${esc(r[k])}" target="_blank" rel="noopener" class="subtle-link">Open ↗</a>`:"—"}</td>`;return `<td>${esc(value(r,k)||"—")}</td>`;}).join("")+actions(r)+"</tr>").join("")+`<tr class="filler" aria-hidden="true">${cols.map(([k])=>k==="status"?`<td class="c-status"></td>`:"<td></td>").join("")}<td></td></tr>`;
    $("tbl").innerHTML=html;$("tableWrap").hidden=viewMode!=="list";$("officers").classList.toggle("is-grid",viewMode==="grid");$("listView").classList.toggle("selected",viewMode==="list");$("gridView").classList.toggle("selected",viewMode==="grid");
  }
  function renderCards(items){$("officers").innerHTML=items.length?items.map(r=>{
    const fact=(label,v)=>`<span><small>${label}</small><b>${esc(v||"—")}</b></span>`;
    const demo=String(r.staff_id||"").startsWith("DEMO-")?'<i class="demo-pill">Demo</i>':"";
    // One flag per merged PDF. The row is always there, so every card is the same height.
    const flag=(label,v)=>{const ok=safeUrl(v),say=`${label} documents ${ok?"uploaded":"missing"}`;return `<i class="oc-flag${ok?"":" miss"}" title="${say}"><span aria-hidden="true">${ok?"✓":"!"} ${label}</span><span class="sr">${say}</span></i>`;};
    return `<a class="officer-card" href="#o/${encodeURIComponent(r.ref||r.id||"")}"><span class="oc-head">${photo(r,"oc-photo")}<span class="oc-who"><b title="${esc(fullName(r))}">${esc(fullName(r))}</b><span class="oc-post" title="${esc(r.designation||"")}">${esc(r.designation||"")}</span><span class="oc-mda" title="${esc(r.mda||"")}">${esc(r.mda||"")}</span><span class="oc-flags">${flag("Career",r.career_documents_link)}${flag("Qualifications",r.qualification_documents_link)}</span></span>${demo}</span><span class="oc-facts">${fact("GL",String(r.grade_level||"").replace(/^GL\s*/i,""))}${fact("ID",r.staff_id)}</span></a>`;
  }).join(""):`<div class="empty-state"><b>No officers found</b>Try adjusting or clearing your filters.</div>`;}
  // Smooth line through the points that never dips or overshoots between them, so it cannot show counts that did not happen
  function curve(p){
    const n=p.length,sl=p.slice(1).map((q,i)=>(q[1]-p[i][1])/(q[0]-p[i][0]));
    const m=p.map((_,i)=>{if(!i)return sl[0];if(i===n-1)return sl[n-2];const a=sl[i-1],b=sl[i];return a*b<=0?0:2*a*b/(a+b);});
    return p.reduce((d,q,i)=>{if(!i)return `M${q[0].toFixed(1)} ${q[1].toFixed(1)}`;const a=p[i-1],h=(q[0]-a[0])/3;return d+`C${(a[0]+h).toFixed(1)} ${(a[1]+m[i-1]*h).toFixed(1)} ${(q[0]-h).toFixed(1)} ${(q[1]-m[i]*h).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;},"");
  }
  // Running total from just before the first submission to now (at most the last 90 days)
  function spark(id,count){
    const now=Date.now(),upTo=t=>count(filtered.filter(r=>Date.parse(r.submitted_at)<=t));
    const first=Math.min(now,...filtered.map(r=>Date.parse(r.submitted_at)).filter(Number.isFinite));
    const span=Math.min(90*864e5,Math.max(36e5,(now-first)*1.15));
    const pts=Array.from({length:12},(_,i)=>upTo(now-span+i*span/11)),max=Math.max(1,...pts);
    // Keep only the points where the total changes, then stretch them across the box: one long sweep instead of flat steps
    const rise=pts.map((v,i)=>[i,v]).filter(([i,v])=>!i||v!==pts[i-1]),end=rise[rise.length-1][0]||1;
    if(rise.length<2)rise.push([end,pts[0]]);
    const d=curve(rise.map(([i,v])=>[i*90/end,32-v/max*28]));
    $(id+"S").innerHTML=`<path class="area" d="${d}L90 34H0Z"/><path d="${d}"/>`;
    const total=pts[11],was=upTo(now-7*864e5);$(id+"T").textContent=was&&total!==was?`↑ ${((total-was)/was*100).toFixed(1)}%`:"";
  }
  function renderInsights(){const n=filtered.length,a=filtered.filter(r=>status(r)==="Active").length,p=n?Math.round(a/n*100):0;$("donut").style.background=`conic-gradient(#650d2b ${p}%,#e8b86a 0)`;$("pct").textContent=p+"%";$("nA").textContent=a.toLocaleString();$("nR").textContent=(n-a).toLocaleString();
    const last=rows.map(r=>r.submitted_at).filter(Boolean).sort().pop();$("lastSub").textContent=last?new Date(last).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"}):"—";
    spark("statOfficers",l=>l.length);spark("statMdas",l=>new Set(l.map(r=>r.mda)).size);spark("statRecent",l=>new Set(l.map(r=>r.grade_level)).size);spark("statPhotos",l=>l.filter(hasDoc).length);
    renderBell();}
  // Bell: new submissions and things in the register that need attention, all worked out from the records
  const ago=v=>{const m=Math.floor((Date.now()-Date.parse(v))/6e4);if(!(m>=0))return "";if(m<60)return m<1?"just now":m+" min ago";if(m<1440)return Math.floor(m/60)+" hr ago";const d=Math.floor(m/1440);return d===1?"yesterday":d<30?d+" days ago":date(v);};
  const seenAt=()=>Date.parse(localStorage.getItem(SEEN)||"")||Date.now()-7*864e5;
  function alerts(){
    const soon=Date.now()+365*864e5;
    return [["Retiring within 12 months",r=>{const t=Date.parse(r.expected_retirement);return t>=Date.now()&&t<=soon;}],
      ["Missing documents",r=>!safeUrl(r.career_documents_link)||!safeUrl(r.qualification_documents_link)],
      ["Missing passport photograph",r=>!safeUrl(r.passport_link)]].map(([label,test])=>({label,ids:new Set(rows.filter(test).map(rowId))})).filter(a=>a.ids.size);
  }
  function renderBell(){
    const since=seenAt(),n=rows.filter(r=>Date.parse(r.submitted_at)>since).length;
    $("bellN").hidden=!n;$("bellN").textContent=n>99?"99+":n;
  }
  // The bell's holiday list: the next four within 90 days
  function holidayNotes(){
    const t=new Date(),today=day(t.getFullYear(),t.getMonth()+1,t.getDate()),next=holidays(today,day(t.getFullYear(),t.getMonth()+1,t.getDate()+90)).sort((a,b)=>a[1]-b[1]).slice(0,4);
    const when=d=>{const n=Math.round((d-today)/864e5);return n===0?"Today":n===1?"Tomorrow":`in ${n} days`;};
    return next.length?`<h4>Coming holidays</h4>${next.map(([n,d])=>`<div class="holiday-row"><span><b>${esc(n)}</b><small>${esc(longDate(d))}</small></span><em>${when(d)}</em></div>`).join("")}`:"";
  }
  function openBell(open){
    const menu=$("bellMenu");menu.hidden=!open;$("bell").setAttribute("aria-expanded",open);if(!open)return;
    const since=seenAt(),recent=[...rows].filter(r=>r.submitted_at).sort((a,b)=>Date.parse(b.submitted_at)-Date.parse(a.submitted_at)).slice(0,8),notes=alerts();
    menu.innerHTML=`<h3>Updates</h3>`+(notes.length?`<h4>Needs attention</h4>${notes.map((a,i)=>`<button type="button" class="note-row" data-alert="${i}"><span>${a.label}</span><b>${a.ids.size}</b></button>`).join("")}`:"")+
      holidayNotes()+`<h4>Recent submissions</h4>`+(recent.length?recent.map(r=>`<a class="sub-row${Date.parse(r.submitted_at)>since?" unread":""}" href="#o/${encodeURIComponent(rowId(r))}">${photo(r,"table-photo")}<span><b>${esc(fullName(r))}</b><small>${esc(r.mda||"")}</small></span><em>${ago(r.submitted_at)}</em></a>`).join(""):'<p class="none">No submissions yet.</p>');
    menu.notes=notes;
    localStorage.setItem(SEEN,new Date().toISOString());renderBell();
  }
  // Look for new submissions every two minutes without disturbing the page being read
  async function checkNew(){
    const token=sessionStorage.getItem(TOKEN);if(!token||!rows.length||document.hidden)return;
    const last=rows.map(r=>r.submitted_at).filter(Boolean).sort().pop();if(!last)return;
    try{
      const res=await fetch(`${URL_}/rest/v1/officer_records?select=*&order=submitted_at,id&submitted_at=gt.${encodeURIComponent(last)}`,{headers:{apikey:KEY,Authorization:"Bearer "+token}});
      if(!res.ok)return;
      const have=new Set(rows.map(rowId)),fresh=(await res.json()).filter(r=>!have.has(rowId(r)));
      if(!fresh.length||!sessionStorage.getItem(TOKEN))return;
      rows.push(...fresh);setupFilters();document.body.dataset.page==="profile"?renderBell():render();
    }catch(err){console.error(err);}
  }
  setInterval(checkNew,12e4);
  $("bell").addEventListener("click",()=>openBell($("bellMenu").hidden));
  $("bellMenu").addEventListener("click",e=>{
    const a=e.target.closest("[data-alert]");
    if(a){only=$("bellMenu").notes[+a.dataset.alert];openBell(false);picked="";$("q").value="";page=1;if(pageOf()==="register")render();else location.hash="register";return;}
    const link=e.target.closest("a");if(link){via={ref:decodeURIComponent(link.hash.slice(3)),from:"notifications"};openBell(false);}
  });
  document.addEventListener("click",e=>{if(!e.target.closest(".bell-wrap"))openBell(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("bellMenu").hidden){openBell(false);$("bell").focus();}});
  // Sidebar "Officers": back to the officer last looked at, with the search box pulsing to find another
  function pulse(){const box=$("q").parentElement;box.classList.remove("pulse");void box.offsetWidth;box.classList.add("pulse");}
  $("q").addEventListener("focus",()=>$("q").parentElement.classList.remove("pulse"));
  $("q").parentElement.addEventListener("animationend",e=>e.currentTarget.classList.remove("pulse"));
  document.querySelector('.side-nav a[data-page="officers"]').addEventListener("click",e=>{
    e.preventDefault();const last=localStorage.getItem(LAST);if(last)via={ref:last,from:"the Officers menu"};
    location.hash=last&&rows.some(r=>rowId(r)===last)?"o/"+encodeURIComponent(last):"officers";
    pulse();
  });
  const hasDoc=r=>safeUrl(r.career_documents_link)||safeUrl(r.qualification_documents_link);
  const svg=d=>`<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICON={home:"M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",back:"M19 12H5M11 6l-6 6 6 6",print:"M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7z",
    user:"M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",job:"M3 8h18v12H3zM9 8V4h6v4M3 13h18",ict:"M5 5h14v11H5zM2 20h20",history:"M12 7v5l3 2M4 12a8 8 0 108-8 8 8 0 00-6 3M5 3v5h5",
    file:"M6 3h8l4 4v14H6zM14 3v4h4",cap:"M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",open:"M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",check:"M5 12l4 4 10-10",
    cal:"M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",ring:"M9 19a5 5 0 100-10 5 5 0 000 10zM15 15a5 5 0 100-10 5 5 0 000 10z",pin:"M12 21s7-6 7-11a7 7 0 00-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z",
    phone:"M5 3h4l2 5-3 2a12 12 0 006 6l2-3 5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z",mail:"M3 5h18v14H3zM3 7l9 7 9-7",
    copy:"M9 9h11v11H9zM15 9V4H4v11h5",chev:"M6 9l6 6 6-6"};
  const longDate=v=>{if(!v)return "";const d=new Date(v);return Number.isNaN(+d)?String(v):d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});};
  const years=v=>(Date.now()-Date.parse(v))/31557600000;
  const list=v=>Array.isArray(v)?v.filter(Boolean):v?[v]:[];
  const has=v=>v!=null&&v!=="";
  const copyBtn=v=>`<button type="button" class="copy" data-copy="${esc(v)}" title="Copy" aria-label="Copy">${svg(ICON.copy)}</button>`;
  // One table row. Text that does not fit on one line is cut; clicking the row shows all of it (see markClipped).
  const line=(label,v,o={})=>`<tr><th scope="row">${o.icon?svg(ICON[o.icon]):""}${label}</th><td><div class="cell"><div class="v">${o.html||(has(v)?esc(v):"—")}</div>${o.copy&&has(v)?copyBtn(v):""}</div></td></tr>`;
  const card=(title,icon,body,extra="",cls="")=>`<article class="pcard ${cls}"><h3 class="chead">${svg(ICON[icon])}<span>${title}</span>${extra}</h3><div class="body">${body}</div></article>`;
  const table=rows=>`<table class="ptable"><tbody>${rows}</tbody></table>`;
  // A row that opens to show every field of a qualification or membership
  function record(title,sub,when,fields){
    const detail=fields.filter(f=>has(f[1])).map(f=>`<tr><th scope="row">${f[0]}</th><td>${esc(f[1])}</td></tr>`).join("");
    return `<tr class="rec can" tabindex="0" aria-haspopup="dialog"><td><b>${esc(title||"—")}</b><small>${esc(sub||"")}</small></td><td class="yr">${esc(when||"—")}</td><td class="tog">${svg(ICON.chev)}</td></tr><tr class="detail" hidden><td colspan="3">${table(detail)}</td></tr>`;
  }
  function qualification(q){
    if(typeof q!=="object")return record(q,"","",[["Qualification",q]]);
    if(q.level==="NYSC")return record(q.nyscType||"NYSC",q.nyscNo,q.year,[["Type",q.nyscType],["Number",q.nyscNo],["Year",q.year]]);
    return record([q.level,q.course].filter(Boolean).join(" · "),q.institution,q.year,[["Level",q.level],["Course",q.course],["Institution",q.institution],["Grade",q.grade],["Year",q.year]]);
  }
  const membership=m=>typeof m!=="object"?record(m,"","",[["Membership",m]]):record(m.cert,m.body,m.year,[["Membership",m.cert],["Professional body",m.body],["Year",m.year],["Expires",m.expiry]]);
  // Share of the whole career (first appointment to expected retirement) already served
  function donut(r){
    const served=years(r.first_appt_date),left=-years(r.expected_retirement),ok=served>=0&&Number.isFinite(left);
    const rest=ok?Math.max(0,left):0,pct=ok&&served+rest>0?Math.round(served/(served+rest)*100):0;
    return `<div class="ring" role="img" aria-label="${ok?pct+"% of service completed":"Service dates not set"}" style="background:conic-gradient(var(--ring,var(--wine)) ${pct}%,#e8b86a 0)"><div><b>${ok?pct+"%":"—"}</b><small>served</small></div></div><table class="ptable"><tbody><tr><th scope="row"><i class="dot"></i>Served</th><td>${ok?Math.floor(served)+" yrs":"—"}</td></tr><tr><th scope="row"><i class="dot g"></i>Remaining</th><td>${ok?Math.floor(rest)+" yrs":"—"}</td></tr></tbody></table>`;
  }
  // Scalloped blue tick shown beside an active officer's name
  const SEAL='<svg class="seal" viewBox="0 0 24 24" role="img" aria-label="Active officer"><title>Active officer</title><g fill="#1d9bf0"><circle cx="12" cy="12" r="8"/><circle cx="19.00" cy="12.00" r="4"/><circle cx="16.95" cy="16.95" r="4"/><circle cx="12.00" cy="19.00" r="4"/><circle cx="7.05" cy="16.95" r="4"/><circle cx="5.00" cy="12.00" r="4"/><circle cx="7.05" cy="7.05" r="4"/><circle cx="12.00" cy="5.00" r="4"/><circle cx="16.95" cy="7.05" r="4"/></g><path d="M7.8 12.2l2.9 2.9 5.6-5.8" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PDF_LOGO='<svg class="pdf-logo" viewBox="0 0 48 58" aria-hidden="true"><path d="M6 0h26l16 16v36a6 6 0 01-6 6H6a6 6 0 01-6-6V6a6 6 0 016-6z" fill="#c62828"/><path d="M32 0l16 16H36a4 4 0 01-4-4z" fill="#f4b4b4"/><text x="24" y="42" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="DM Sans,Arial,sans-serif">PDF</text></svg>';
  const pdfTile=(url,title)=>`<figure><button type="button" data-pdf="${esc(url)}" data-title="${title}" title="Preview">${PDF_LOGO}<span>${title}</span><i>View</i></button><a href="${esc(url)}" target="_blank" rel="noopener" title="Open in a new tab" aria-label="Open ${title} in a new tab">${svg(ICON.open)}</a></figure>`;
  function skeleton(){
    const bar=w=>`<i class="sk" style="width:${w}%"></i>`;
    const rows=labels=>table(labels.map((l,i)=>`<tr><th scope="row">${l}</th><td>${bar(45+i*17%40)}</td></tr>`).join(""));
    const c=(t,i,b,cls)=>card(t,i,b,"",cls);
    return `<div class="profile-back"><div class="ptitle"><h2>Officer Profile</h2><p role="status">Loading officer record…</p></div></div><div class="profile-hero" aria-hidden="true"><i class="sk photo"></i><div class="who-info">${[70,35,50,45].map(bar).join("")}</div><div class="figures">${["Grade level","Years in service","Years in ICT","Years to retire"].map(t=>`<div><b><i class="sk"></i></b><small>${t}</small></div>`).join("")}</div></div><div class="masonry" aria-hidden="true"><div class="col">`+
      c("Personal &amp; Contact","user",rows(["Gender","Born","Marital","Origin","Phone","Email"]))+c("ICT Profile","ict",rows(["Skills","Trainings","Projects","Remarks"]))+`</div><div class="col">`+
      c("Current Post","job",rows(["Staff ID","MDA","Department","Cadre","Grade level"]))+c("Qualifications","cap",rows(["","","",""]))+`</div><div class="col">`+
      c("Service Timeline","history",rows(["First appt.","Confirmation","Present appt.","Conversion","Promotion","Last posting","Retires"]))+`<div class="duo">`+c("Progress","history",'<i class="sk disc"></i>',"ring-card")+c("Documents","file",'<i class="sk disc"></i>')+`</div></div></div>`;
  }
  function profile(r){
    $("profile").classList.remove("reading");
    if(!r&&loading){$("profile").innerHTML=skeleton();fitProfile();return;}
    if(!r){$("profile").innerHTML='<div class="panel empty-state">Record not found.</div>';return;}
    const docs=[["career_documents_link","Career documents"],["qualification_documents_link","Qualification documents"]].filter(([k])=>safeUrl(r[k]));
    const dated=(text,when)=>[text,longDate(when)].filter(Boolean).join(" · ");
    const age=has(r.dob)&&years(r.dob)>0?` (${Math.floor(years(r.dob))} yrs)`:"";
    const left=has(r.expected_retirement)?-years(r.expected_retirement):NaN;
    const service=has(r.first_appt_date)&&years(r.first_appt_date)>=0?Math.floor(years(r.first_appt_date)):null;
    const skills=list(r.ict_skills),quals=list(r.academic_qualifications),members=list(r.professional_certifications);
    const chips=skills.length?`<div class="chips">${skills.map((k,i)=>`<span${i>6?' class="more" hidden':""}>${esc(k)}</span>`).join("")}${skills.length>7?`<button type="button" data-more>+${skills.length-7} more</button>`:""}</div>`:"";
    const mail=has(r.official_email)?`<a href="mailto:${esc(r.official_email)}">${esc(r.official_email)}</a>`:"";
    const phone=has(r.phone)?`<a href="tel:${esc(String(r.phone).replace(/[^+\d]/g,""))}">${esc(r.phone)}</a>`:"";
    const stat=(n,t)=>`<div><b>${esc(n)}</b><small>${t}</small></div>`;
    $("profile").innerHTML=
      `<div class="profile-back"><div class="ptitle"><nav class="crumbs" aria-label="Breadcrumb"><a href="#overview" aria-label="Dashboard">${svg(ICON.home)}</a><span>›</span><a href="#officers">Officers</a><span>›</span><span aria-current="page">${esc(fullName(r))}</span></nav><h2>Officer Profile</h2><p>Personnel record and professional information</p></div><a class="btn btn-line" href="#officers">${svg(ICON.back)}Back to officers</a><button class="btn btn-primary" id="profilePrint">${svg(ICON.print)}Print profile</button></div>`+
      `<div class="profile-hero">${photo(r,"photo")}<div class="who-info"><h1>${esc(fullName(r))} ${status(r)==="Active"?SEAL:`<span class="st ${status(r)}">${status(r)}</span>`}</h1><p>${svg(ICON.job)}<b>${esc(r.designation||"—")}</b></p><p>${svg(ICON.home)}${esc(r.mda||"—")}</p><p class="meta"><span>${svg(ICON.file)}Ref: ${esc(r.ref||"—")}${has(r.ref)?copyBtn(r.ref):""}</span><span>${svg(ICON.cal)}Submitted ${esc(longDate(r.submitted_at)||"—")}</span></p></div><div class="figures">${stat(r.grade_level||"—","Grade level")}${stat(service==null?"—":service,"Years in service")}${stat(has(r.ict_years)?r.ict_years:"—","Years in ICT")}${stat(left>0?Math.floor(left):"—","Years to retire")}</div></div>`+
      `<div class="masonry"><div class="col">`+
      card("Personal &amp; Contact","user",table(line("Gender",r.gender,{icon:"user"})+line("Born",has(r.dob)?longDate(r.dob)+age:"",{icon:"cal"})+line("Marital",r.marital_status,{icon:"ring"})+line("Origin",[r.lga_origin,r.state_origin].filter(Boolean).join(", "),{icon:"pin"})+line("Phone",r.phone,{html:phone,copy:true,icon:"phone"})+line("Email",r.official_email,{html:mail,copy:true,icon:"mail"})))+
      card("ICT Profile","ict",`<table class="ptable records"><tbody>${[["Skills",skills.join(", "),skills.length],["Trainings",r.trainings],["Projects",r.projects],["Remarks",r.remarks]].map(([t,v,n])=>record(t,has(v)?v:"—",n,[[t,has(v)?v:"None recorded"]])).join("")}</tbody></table>`,`<em>${skills.length} skills</em>`,"grow")+
      `</div><div class="col">`+
      card("Current Post","job",table(line("Staff ID",r.staff_id,{copy:true})+line("MDA",r.mda)+line("Department",r.department)+line("Cadre",r.designation)+line("Grade level",r.grade_level)))+
      card("Qualifications","cap",quals.length||members.length?`<table class="ptable records"><tbody>${quals.map(qualification).join("")}${members.length?`<tr class="sub"><th colspan="3">Professional memberships</th></tr>${members.map(membership).join("")}`:""}</tbody></table>`:'<p class="none">No qualifications recorded.</p>',`<em>${quals.length+members.length}</em>`,"grow")+
      `</div><div class="col">`+
      card("Service Timeline","history",table(line("First appt.",longDate(r.first_appt_date))+line("Confirmation",longDate(r.confirm_date))+line("Present appt.",longDate(r.present_appt_date))+line("Conversion",dated(r.last_conversion,r.last_conversion_date))+line("Promotion",dated(r.last_promotion,r.last_promotion_date))+line("Last posting",dated([r.last_posting_mda,r.last_posting_post].filter(Boolean).join(", "),r.last_posting_date))+line("Retires",longDate(r.expected_retirement))))+
      `<div class="duo">`+
      card("Progress","history",donut(r),"","ring-card")+
      card("Documents","file",docs.length?`<div class="pdf-grid">${docs.map(([k,t])=>pdfTile(r[k],t)).join("")}</div>`:'<p class="none">No documents attached.</p>',`<em>${docs.length}</em>`)+
      `</div></div></div>`+
      `<dialog id="infoDlg"><header><b></b><button type="button" class="btn" data-close>Close</button></header><div></div></dialog>`+
      `<section id="docView" aria-label="Document preview" hidden><div class="dv-bar"><button type="button" class="btn btn-line dv-back" data-doc-close title="Back to ${esc(fullName(r))}’s profile">${svg(ICON.back)}${photo(r,"dv-face")}<span>${esc(String(r.surname||"").trim()||fullName(r))}’s Profile</span></button><div class="dv-tabs">${docs.map(([k,t])=>`<button type="button" data-pdf="${esc(r[k])}" data-title="${t}">${t}</button>`).join("")}</div><a class="btn btn-primary" id="dvOpen" target="_blank" rel="noopener">${svg(ICON.open)}Open in new tab</a></div><div class="dv-sheet" tabindex="0"><div class="dv-pages"></div><div class="dv-wait" role="status" aria-label="Loading document"><svg viewBox="0 0 80 80" aria-hidden="true"><circle class="track" cx="40" cy="40" r="35"/><circle class="arc" cx="40" cy="40" r="35" pathLength="100"/><path class="page" d="M27 21h18l9 9v29H27zM45 21v9h9"/><path class="line" d="M33 38h15" pathLength="1"/><path class="line" d="M33 45h15" pathLength="1"/><path class="line" d="M33 52h10" pathLength="1"/></svg></div></div><iframe title="PDF preview" hidden></iframe></section>`;
    $("profilePrint").onclick=()=>window.print();
    fitProfile();
    reopenDoc();
  }
  function reopenDoc(){
    let last;try{last=JSON.parse(sessionStorage.getItem(DOC_AT));}catch(e){}
    if(!last||last.at!==location.hash)return;
    const tile=$("profile").querySelector(`.dv-tabs [data-title="${last.title}"]`);
    if(!tile)return;
    // The skeleton already stands where the preview goes, so swap without the entrance animation
    $("docView").style.animation="none";document.documentElement.classList.remove("to-doc");
    showDoc(tile.dataset.pdf,last.title);
  }
  // Like the dashboard, the cards run to the bottom of the window; rows share any spare height
  function fitProfile(){
    const box=$("profile").querySelector(".masonry");if(!box||!box.clientWidth)return;
    box.style.height=matchMedia("screen and (min-width:1101px)").matches?Math.max(580,Math.floor((innerHeight-(box.getBoundingClientRect().top+scrollY))/(+getComputedStyle(document.documentElement).getPropertyValue("--z")||1)-12))+"px":"";
    markClipped();
  }
  // Only rows with hidden text are clickable
  function markClipped(){$("profile").querySelectorAll(".ptable .v").forEach(v=>{const tr=v.closest("tr");if(tr.classList.contains("open")||!v.clientWidth||v.querySelector(".chips"))return;const cut=v.scrollWidth>v.clientWidth+1||v.scrollHeight>v.clientHeight+1;tr.classList.toggle("can",cut);cut?tr.setAttribute("tabindex","0"):tr.removeAttribute("tabindex");});}
  function showInfo(title,html){const d=$("infoDlg");d.querySelector("b").textContent=title;d.querySelector("header+div").innerHTML=html;d.showModal();}
  function showRow(tr){
    if(tr.classList.contains("rec"))showInfo(tr.querySelector("b").textContent,tr.nextElementSibling.cells[0].innerHTML);
    else showInfo(tr.cells[0].textContent,`<p>${esc(tr.querySelector(".v").textContent)}</p>`);
  }
  addEventListener("resize",()=>fitProfile());
  // Documents are read on the page itself: the profile gives way to a centred preview
  let docFrom="";
  // Pages are drawn onto our own A4 sheet (PDF.js), so each one can bleed onto the white paper.
  // isEvalSupported stays off: these files are uploaded by the public.
  const PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";
  let pdfLib,docTask,docWatch,docRun=0;
  const DOC_AT="oyo_admin_doc"; // the open document, so a refresh returns to it
  const loadPdfLib=()=>pdfLib||(pdfLib=import(PDFJS+"pdf.min.mjs").then(lib=>{lib.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.mjs";return lib;}).catch(e=>{pdfLib=null;throw e;}));
  function dropDoc(){docRun++;docWatch?.disconnect();docTask?.destroy().catch(()=>{});docTask=null;}
  // If the pages cannot be drawn here, hand the file to the browser's own reader
  function useReader(view,url){
    const frame=view.querySelector("iframe");view.querySelector(".dv-sheet").hidden=true;
    frame.hidden=false;frame.src=url+"#navpanes=0&view=FitH";
  }
  async function drawDoc(view,url){
    const sheet=view.querySelector(".dv-sheet"),pages=sheet.querySelector(".dv-pages"),wait=sheet.querySelector(".dv-wait"),frame=view.querySelector("iframe");
    dropDoc();view.dataset.url=url;const run=docRun;
    pages.textContent="";sheet.scrollTop=0;sheet.hidden=false;wait.hidden=false;frame.hidden=true;frame.removeAttribute("src");
    try{
      const lib=await loadPdfLib();if(run!==docRun)return;
      docTask=lib.getDocument({url,isEvalSupported:false});
      const pdf=await docTask.promise;if(run!==docRun)return;
      // One blank sheet per page; each is drawn only when it comes near the view
      docWatch=new IntersectionObserver(list=>list.forEach(async x=>{
        if(!x.isIntersecting)return;const box=x.target;docWatch.unobserve(box);
        try{
          const page=await pdf.getPage(+box.dataset.n),one=page.getViewport({scale:1});
          const view2=page.getViewport({scale:box.clientWidth*Math.min(devicePixelRatio||1,2)/one.width});
          const c=document.createElement("canvas");c.width=view2.width;c.height=view2.height;
          await page.render({canvasContext:c.getContext("2d"),viewport:view2}).promise;if(run!==docRun)return;
          box.style.aspectRatio=`${one.width}/${one.height}`;box.append(c);wait.hidden=true;
        }catch(e){if(run===docRun)useReader(view,url);}
      }),{root:sheet,rootMargin:"300px 0px"});
      for(let n=1;n<=pdf.numPages;n++){const box=document.createElement("div");box.className="dv-page";box.dataset.n=n;pages.append(box);docWatch.observe(box);}
    }catch(e){if(run===docRun)useReader(view,url);}
  }
  function showDoc(url,title){
    logAction("view_document",seenRef,title);
    const view=$("docView");
    if(view.hidden)docFrom=title;
    $("profile").classList.add("reading");view.hidden=false;
    view.querySelectorAll(".dv-tabs button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.title===title));
    if(view.dataset.url!==url)drawDoc(view,url);
    sessionStorage.setItem(DOC_AT,JSON.stringify({at:location.hash,title}));
    view.querySelector(".dv-sheet").setAttribute("aria-label",title);view.querySelector("iframe").title=title;
    $("dvOpen").href=url;window.scrollTo(0,0);view.querySelector("[aria-pressed=true]").focus({preventScroll:true});
  }
  function closeDoc(){
    const view=$("docView");if(!view||view.hidden)return;
    dropDoc();delete view.dataset.url;sessionStorage.removeItem(DOC_AT);view.hidden=true;view.querySelector("iframe").removeAttribute("src");$("profile").classList.remove("reading");fitProfile();
    $("profile").querySelector(`figure [data-title="${docFrom}"]`)?.focus({preventScroll:true});
  }
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("profile").hidden)closeDoc();});
  function profileClick(e){
    const t=e.target;
    const copy=t.closest("[data-copy]");if(copy){navigator.clipboard?.writeText(copy.dataset.copy).then(()=>{copy.classList.add("done");copy.innerHTML=svg(ICON.check);setTimeout(()=>{copy.classList.remove("done");copy.innerHTML=svg(ICON.copy);},1200);});return;}
    const pdf=t.closest("[data-pdf]");if(pdf){showDoc(pdf.dataset.pdf,pdf.dataset.title);return;}
    if(t.closest("[data-doc-close]")){closeDoc();return;}
    const dlg=t.closest("dialog");if(dlg&&(t===dlg||t.closest("[data-close]"))){dlg.close();return;}
    const more=t.closest("[data-more]");if(more){showInfo("Skills",`<div class="chips">${[...more.parentElement.querySelectorAll("span")].map(x=>`<span>${x.innerHTML}</span>`).join("")}</div>`);return;}
    const tr=t.closest("tr.can");if(tr&&!t.closest("a,button"))showRow(tr);
  }
  $("profile").addEventListener("click",profileClick);
  $("profile").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("tr.can")){e.preventDefault();showRow(e.target);}});
  new ResizeObserver(()=>fitProfile()).observe($("profile"));
  const pageOf=()=>{const h=location.hash.slice(1);return h.startsWith("o/")?"profile":["officers","register","me","log"].includes(h)?h:"overview";};
  // Officers opens as photo cards, the other pages as a table
  const viewFor=p=>p==="officers"?"grid":"list";
  // Activity log. The database fills in who and when; entries can be added and read, never changed or deleted
  let seenRef="",logOpen=false,logRows=[];
  // Where a record was opened from, for the log. Search, the bell and the sidebar say so themselves; otherwise it is the page just left
  let via=null;
  const openedFrom=(ref,prev)=>via?.ref===ref?via.from:picked===ref?"search":only&&prev==="register"?"notifications":{overview:"Dashboard",officers:"Officers",register:"Register",log:"Log"}[prev]||"";
  function logAction(action,ref="",detail=""){
    const token=sessionStorage.getItem(TOKEN);if(!token)return;
    fetch(`${URL_}/rest/v1/rpc/log_admin_action`,{method:"POST",keepalive:true,headers:{apikey:KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({p_action:action,p_officer_ref:ref||null,p_detail:detail||null})}).then(res=>{if(!res.ok)console.error("Activity not logged",res.status);}).catch(err=>console.error(err));
  }
  // Time on a record: counted only while the tab is showing, and logged on leaving it
  let seenMs=0,seenSince=0;
  const stayed=ms=>{const t=Math.round(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60);return "Stayed "+(h?`${h} hr ${m} min`:m?`${m} min ${t%60} sec`:`${t} sec`);};
  function leaveRecord(){if(!seenRef)return;logAction("close_record",seenRef,stayed(seenMs+(seenSince?Date.now()-seenSince:0)));seenRef="";}
  document.addEventListener("visibilitychange",()=>{if(!seenRef)return;if(document.hidden){if(seenSince)seenMs+=Date.now()-seenSince;seenSince=0;}else seenSince=Date.now();});
  addEventListener("pagehide",leaveRecord);
  const LOG_TEXT={close_record:"Left a record",sign_in:"Signed in",sign_out:"Signed out",view_record:"Opened a record",view_document:"Opened a document",print_record:"Printed a record",print_register:"Printed the list",export_list:"Exported the list",update_own_profile:"Updated own profile"};
  // An admin's photo sits over their initials and is removed if they have not uploaded one
  const logFace=(id,name)=>`<span class="table-photo person-initials face">${esc(String(name||"A").split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase())}<img src="${URL_}/storage/v1/object/public/${AVATARS}/${esc(id)}/avatar.jpg" alt="" loading="lazy"></span>`;
  $("logBody").addEventListener("error",e=>{if(e.target.matches(".face img"))e.target.remove();},true);
  // One line per visit to a record: everything an admin did to it from opening to leaving. The stored entries are untouched
  function visits(list){
    const out=[],open={};
    [...list].reverse().forEach(l=>{
      let v=l.officer_ref&&l.action!=="view_record"?open[l.admin_id]:null;
      if(!v||v.officer_ref!==l.officer_ref||Date.parse(l.at)-v.last>36e5){v={...l,acts:[],notes:[]};out.push(v);if(l.officer_ref)open[l.admin_id]=v;}
      v.last=Date.parse(l.at);v.acts.push(l.action);if(l.detail){if(l.action==="view_record")v.from=l.detail;else v.notes.push(l.detail);}
      if(l.action==="close_record")delete open[l.admin_id];
    });
    return out.reverse();
  }
  // Each action gets its own line in the Action cell; leaving is only named when it is all there is, since the time stayed already says it
  // Colour family of an action. A visit's cell takes the tint of the most notable thing done in it (earliest in KIND_RANK)
  const KIND={sign_in:"in",sign_out:"out",view_record:"open",close_record:"open",view_document:"doc",print_record:"print",print_register:"print",export_list:"print",update_own_profile:"self"};
  const KIND_RANK=["print","doc","search","open","in","out","self"];
  function did(acts,from){
    const shownActs=acts.length>1?acts.filter(a=>a!=="close_record"):acts,n={};
    shownActs.forEach(a=>n[a]=(n[a]||0)+1);
    return Object.keys(n).map(a=>{const text=a==="view_record"&&from?"Opened from "+from:LOG_TEXT[a]||a;return{kind:a==="view_record"&&from==="search"?"search":KIND[a]||"open",text:n[a]>1?`${text} (${n[a]}×)`:text};});
  }
  const actionCell=lines=>`<td class="log-acts k-${KIND_RANK.find(k=>lines.some(x=>x.kind===k))}">${lines.map(x=>`<span class="k-${x.kind}">${esc(x.text)}</span>`).join("<br>")}</td>`;
  // The Log page's own skeleton: the same cells, faces and side panels as the loaded page, shown until the first entries arrive
  function logSkeleton(){
    const sk=(w,cls="")=>`<span class="sk${cls}" style="width:${w}px"></span>`,face=sk(32," table-photo"),dash='<div class="log-empty">—</div>';
    // A visit has a photo, a link and its action lines; signing in or out has neither officer nor detail
    const shape=[[112,80,142,[152,124],150,116],[108,92,148,[96],0,0],[113,80,142,[140],132,104],[110,104,146,[148,124,110],163,119],[109,80,142,[92],0,0],[113,92,148,[154,118],144,110]];
    $("logBody").innerHTML=Array.from({length:14},(_,i)=>{const[when,name,mail,acts,officer,note]=shape[i%shape.length];
      return `<tr aria-hidden="true"><td>${sk(when)}</td><td><span class="who">${face}<span><b>${sk(name)}</b><small>${sk(mail)}</small></span></span></td><td class="log-acts">${acts.map(w=>sk(w)).join("<br>")}</td><td>${officer?`<span class="who">${face}${sk(officer)}</span>`:dash}</td><td class="log-acts">${note?sk(note):dash}</td></tr>`;}).join("");
    $("logToday").innerHTML=`<div class="log-ring" aria-hidden="true"><svg viewBox="0 0 100 100"><circle class="s-none" r="42" cx="50" cy="50"/></svg><div><b>${sk(30)}</b><small>${sk(44)}</small></div></div><ul class="log-key" aria-hidden="true">${[52,96,58,104].map(w=>`<li class="s-none"><span>${sk(w)}</span><b>${sk(14)}</b></li>`).join("")}</ul>`;
    $("logTop").innerHTML=`<ol class="log-top" aria-hidden="true">${[1,.8,.6,.45,.3].map((n,i)=>`<li style="--w:${n}">${sk(30," table-photo")}<div><a>${sk([150,128,164,116,140][i])}</a><i class="sk"></i></div><b>${sk(10)}</b></li>`).join("")}</ol>`;
    $("logPages").innerHTML="";$("logPrev").disabled=$("logNext").disabled=true;
  }
  // Fifty lines a page, like the officer tables. Entries are fetched only as far as the page being shown needs
  const LOG_SIZE=50,LOG_BATCH=500;
  let logAt=1,logDone=false,logBusy=false;
  async function loadLog(to){
    if(logBusy)return;logBusy=true;
    const say=t=>{$("logNote").textContent=t;},fresh=!to;say("Loading…");
    if(fresh&&!logRows.length)logSkeleton();
    try{
      let got=fresh?[]:logRows,done=!fresh&&logDone;const want=(to||1)*LOG_SIZE+10; // a few spare, so a visit is never cut in two
      while(!done&&visits(got).length<=want){
        const res=await fetch(`${URL_}/rest/v1/admin_log?select=*&order=id.desc&limit=${LOG_BATCH}${got.length?`&id=lt.${got[got.length-1].id}`:""}`,{headers:{apikey:KEY,Authorization:"Bearer "+sessionStorage.getItem(TOKEN)}});
        if(!res.ok)throw new Error(res.status);
        const more=await res.json();got=got.concat(more);done=more.length<LOG_BATCH;
      }
      logRows=got;logDone=done;logAt=to||1;drawLog();drawSide();if(fresh)playSide();
    }catch(err){console.error(err);if(!logRows.length)["logBody","logToday","logTop"].forEach(id=>$(id).innerHTML="");say("The log could not be loaded. Try Refresh.");}
    finally{logBusy=false;}
  }
  // Side panels. They animate only on a fresh load (opening the page or Refresh), not when changing page
  const SIDE=[["in","Sign-ins"],["open","Records opened"],["search","Searches"],["print","Print and export"],["out","Sign-outs"],["self","Profile updates"]];
  function drawSide(){
    const today=new Date().toDateString(),n={};let total=0;
    logRows.forEach(l=>{if(l.action==="close_record"||new Date(l.at).toDateString()!==today)return;const k=l.action==="view_record"&&l.detail==="search"?"search":KIND[l.action]||"open";if(k==="doc")return;n[k]=(n[k]||0)+1;total++;});
    let at=0;const parts=SIDE.filter(([k])=>n[k]),arcs=parts.map(([k])=>{const len=n[k]/total*100,c=`<circle class="s-${k}" r="42" cx="50" cy="50" pathLength="100" stroke-dasharray="${len} ${100-len}" stroke-dashoffset="${-at}"/>`;at+=len;return c;}).join("");
    $("logToday").innerHTML=`<div class="log-ring"><svg viewBox="0 0 100 100" aria-hidden="true">${arcs||'<circle class="s-none" r="42" cx="50" cy="50"/>'}</svg><div><b id="logTotal">${total}</b><small>action${total===1?"":"s"}</small></div></div><ul class="log-key">${parts.map(([k,t])=>`<li class="s-${k}"><span>${t}</span><b>${n[k]}</b></li>`).join("")}</ul>`;
    const seen={};
    logRows.forEach(l=>{if(l.action!=="view_record"||!l.officer_ref)return;const s=seen[l.officer_ref]||(seen[l.officer_ref]={ref:l.officer_ref,name:l.officer_name||l.officer_ref,n:0});s.n++;});
    const top=Object.values(seen).sort((a,b)=>b.n-a.n).slice(0,5);
    $("logTop").innerHTML=top.length?`<ol class="log-top">${top.map((s,i)=>{const o=rows.find(r=>rowId(r)===s.ref);return `<li style="--w:${s.n/top[0].n};--d:${i*70}ms">${o?photo(o,"table-photo"):""}<div><a href="#o/${encodeURIComponent(s.ref)}">${esc(s.name)}</a><i></i></div><b>${s.n}</b></li>`;}).join("")}</ol>${logDone?"":'<p class="muted small">From recent entries.</p>'}`:'<p class="muted small">No records opened yet.</p>';
  }
  function playSide(){
    const side=document.querySelector(".log-side");side.classList.remove("play");void side.offsetWidth;side.classList.add("play");
    const el=$("logTotal"),end=+el.textContent;if(!end||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const t0=performance.now(),step=t=>{const p=Math.min(1,(t-t0)/600);el.textContent=Math.round(end*(1-(1-p)**3));if(p<1)requestAnimationFrame(step);};el.textContent=0;requestAnimationFrame(step);
  }
  function drawLog(){
    const list=visits(logRows),pages=Math.max(1,Math.ceil(list.length/LOG_SIZE));logAt=Math.min(logAt,pages);const start=(logAt-1)*LOG_SIZE;
    $("logBody").innerHTML=list.slice(start,start+LOG_SIZE).map(l=>{const o=l.officer_ref&&rows.find(r=>rowId(r)===l.officer_ref),name=l.admin_name||l.admin_email;
        return `<tr><td>${esc(new Date(l.at).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"}))}</td><td><span class="who">${logFace(l.admin_id,name)}<span><b>${esc(name)}</b><small>${esc(l.admin_name?l.admin_email:"")}</small></span></span></td>${actionCell(did(l.acts,l.from))}<td>${l.officer_ref?`<span class="who">${o?photo(o,"table-photo"):""}<a href="#o/${encodeURIComponent(l.officer_ref)}">${esc(l.officer_name||l.officer_ref)}</a></span>`:'<div class="log-empty">—</div>'}</td><td class="log-acts">${[...new Set(l.notes)].map(t=>{const c=l.notes.filter(x=>x===t).length;return esc(c>1?`${t} (${c}×)`:t);}).join("<br>")||'<div class="log-empty">—</div>'}</td></tr>`;}).join("");
    $("logNote").textContent=list.length?`Showing ${start+1}–${Math.min(start+LOG_SIZE,list.length)} of ${list.length.toLocaleString()}${logDone?"":"+"} entries`:"Nothing logged yet.";
    const first=Math.max(1,Math.min(logAt-2,pages-4));$("logPages").innerHTML=Array.from({length:Math.min(5,pages)},(_,i)=>`<button type="button" data-p="${first+i}"${first+i===logAt?' class="on"':""}>${first+i}</button>`).join("");
    $("logPrev").disabled=logAt<=1;$("logNext").disabled=logAt>=pages;
    document.querySelector(".log-scroll").scrollTop=0;
  }
  $("logReload").onclick=()=>loadLog();$("logPrev").onclick=()=>loadLog(logAt-1);$("logNext").onclick=()=>loadLog(logAt+1);
  $("logPages").addEventListener("click",e=>{const p=+e.target.dataset.p;if(p)loadLog(p);});
  // Documents opened in a new tab
  document.addEventListener("click",e=>{const a=e.target.closest('a[href*="/officer-document"]');if(a)logAction("view_document",a.closest("tr[data-ref]")?.dataset.ref||seenRef,a.title||"");});
  function renderRoute(){const hash=location.hash.slice(1),isProfile=hash.startsWith("o/"),page=isProfile?"profile":["officers","register","me","log"].includes(hash)?hash:"overview";const dashboard=page!=="profile",prev=document.body.dataset.page;document.body.dataset.page=page;["directory","registerTools"].forEach(id=>$(id).hidden=!dashboard);["overview","insights"].forEach(id=>$(id).hidden=page!=="overview");$("directoryTitle").textContent=only?only.label:page==="register"?"Register":"IT Officers";$("filterTrack").parentElement.hidden=!dashboard;$("profile").hidden=dashboard;$("pageName").textContent=isProfile?"Officer profile":page[0].toUpperCase()+page.slice(1);document.querySelectorAll(".side-nav a").forEach(a=>a.classList.toggle("active",a.dataset.page===(isProfile?"officers":page)));if(isProfile){const ref=decodeURIComponent(hash.slice(2));const rec=rows.find(r=>String(r.ref||r.id||"")===ref);if(rec)localStorage.setItem(LAST,ref);profile(rec);if(rec&&seenRef!==ref){leaveRecord();seenRef=ref;seenMs=0;seenSince=document.hidden?0:Date.now();logAction("view_record",ref,openedFrom(ref,prev));}via=null;}else leaveRecord();if(page!=="log")logOpen=false;else if(!logOpen){logOpen=true;loadLog();}}
  // Printed register: ruled A4 landscape pages with a fixed number of rows; unused rows stay blank so every page is full
  const PRINT_ROWS=19,PRINT_W={sn:3,who:20,photo:4,name:17,mda:20,department:14,designation:14,grade_level:6,status:6,gender:6,staff_id:10,phone:10};
  function buildPrint(){
    $("printSheet")?.remove();document.body.classList.remove("print-register");
    if($("app").hidden||["profile","log"].includes(pageOf())||!rows.length)return null;
    const data=listed(),cols=COLS.filter(c=>shown.has(c[0]));
    // Photo next to Name prints as one "Name" column
    const at=cols.findIndex((c,i)=>c[0]==="photo"&&cols[i+1]?.[0]==="name");if(at>=0)cols.splice(at,2,["who","Name"]);
    const total=cols.reduce((n,c)=>n+(PRINT_W[c[0]]||11),0);
    const pages=Math.max(1,Math.ceil(data.length/PRINT_ROWS));
    const filters=[...document.querySelectorAll("#filterTrack select")].filter(s=>s.value).map(s=>s.selectedOptions[0].text);
    if(picked&&data[0])filters.push(fullName(data[0]));
    const note=[filters.join(", ")||"All officers",`${data.length.toLocaleString()} officer${data.length===1?"":"s"}`,`Printed ${longDate(new Date())}`].join(" | ");
    const cell=(r,k,i)=>{if(!r)return "";if(k==="sn")return i+1;if(k==="who")return `<span class="who">${cell(r,"photo",i)||"<i></i>"}<span>${cell(r,"name",i)}</span></span>`;if(k==="photo")return safeUrl(r.passport_link)?`<img src="${esc(r.passport_link)}" alt="">`:"";if(k.endsWith("_link"))return safeUrl(r[k])?"Yes":"No";return esc(value(r,k));};
    const head=`<colgroup>${cols.map(c=>`<col style="width:${(PRINT_W[c[0]]||11)/total*100}%">`).join("")}</colgroup><thead><tr>${cols.map(c=>`<th class="p-${c[0]}">${esc(c[1])}</th>`).join("")}</tr></thead>`;
    const sheet=document.createElement("div");sheet.id="printSheet";
    sheet.innerHTML=Array.from({length:pages},(_,p)=>`<section><header>${window.CREST?.data?`<img src="${window.CREST.data}" alt="">`:""}<div><p>Oyo State Government</p><h1>IT Officers ${esc(only?only.label:"Register")}</h1><small>${esc(note)}</small></div></header><table>${head}<tbody>${Array.from({length:PRINT_ROWS},(_,n)=>{const i=p*PRINT_ROWS+n,r=data[i];return `<tr>${cols.map(([k])=>`<td class="p-${k}"><div>${cell(r,k,i)}</div></td>`).join("")}</tr>`;}).join("")}</tbody></table><footer>Page ${p+1} of ${pages}</footer></section>`).join("");
    document.body.append(sheet);document.body.classList.add("print-register");return sheet;
  }
  // The Print button waits for the photographs before opening the print window
  async function printRegister(){const sheet=buildPrint();if(sheet)await Promise.race([Promise.all([...sheet.querySelectorAll("img")].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,8000))]);sheetReady=Boolean(sheet);window.print();}
  let sheetReady=false;
  addEventListener("beforeprint",()=>{if(!$("app").hidden&&pageOf()!=="log")pageOf()==="profile"?logAction("print_record",seenRef):logAction("print_register","",`${listed().length} records`);if(!sheetReady)buildPrint();});
  addEventListener("afterprint",()=>{sheetReady=false;$("printSheet")?.remove();document.body.classList.remove("print-register");});
  function exportCsv(){logAction("export_list","",`${listed().length} records`);const cols=COLS.filter(c=>shown.has(c[0])&&c[0]!=="photo");const cell=s=>{s=String(s??"");return '"'+(/^[=+\-@\t\r]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';};const lines=[cols.map(c=>cell(c[1])).join(","),...listed().map((r,i)=>cols.map(([k])=>cell(k==="sn"?i+1:value(r,k))).join(","))];const blob=new Blob(["\ufeff"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="oyo-state-it-officers-register.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function show(signed){document.documentElement.classList.toggle("signed",signed);$("loginWrap").hidden=signed;$("app").hidden=!signed;$("out").hidden=!signed;}
  function signOut(note=""){seenRef="";logOpen=false;logRows=[];showMe(null);sessionStorage.removeItem("oyo_admin_asked");sessionStorage.removeItem(TOKEN);sessionStorage.removeItem(DOC_AT);localStorage.removeItem(LAST);only=null;$("bellMenu").hidden=true;rows=filtered=[];show(false);$("msg").textContent=note;}
  $("login").addEventListener("submit",async e=>{e.preventDefault();$("msg").textContent="";busy(true);try{const res=await fetch(`${URL_}/auth/v1/token?grant_type=password`,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email:$("email").value,password:$("pass").value})});if(!res.ok){busy(false);$("msg").textContent="Wrong email or password.";return;}const data=await res.json();sessionStorage.setItem(TOKEN,data.access_token);logAction("sign_in");$("remember").checked?localStorage.setItem("oyo_admin_email",$("email").value):localStorage.removeItem("oyo_admin_email");$("pass").value="";$("msg").textContent="";await greet(data.user||{});show(true);resetCard();await load();}catch(err){console.error(err);busy(false);$("msg").textContent="No connection. Try again.";}});
  const saved=localStorage.getItem("oyo_admin_email");if(saved){$("email").value=saved;$("remember").checked=true;}
  $("eye").onclick=()=>{const show=$("pass").type==="password";$("pass").type=show?"text":"password";$("eye").setAttribute("aria-label",show?"Hide password":"Show password");};
  // Sign-in gate: sign in and password recovery
  let step = 0, resetToken = "";
  function go(id, focus){document.querySelectorAll(".stage .login-card").forEach(c=>{const on=c.id===id;c.classList.toggle("front",on);c.inert=!on;});if(focus)$(id).querySelector("input")?.focus({preventScroll:true});}
  function setStep(n){step=n;$("rmsg").textContent="";document.querySelectorAll("#recover .view").forEach((el,i)=>el.hidden=i!==n);document.querySelectorAll("#recover .steps li").forEach((el,i)=>el.classList.toggle("on",i===n));}
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go,true));
  $("forgot").onclick=()=>{if(!step)$("rmail").value=$("email").value;go("recover",true);};
  $("again").onclick=()=>{setStep(0);$("rmail").focus();};
  $("recover").addEventListener("submit",async e=>{
    e.preventDefault();
    const btn=e.target.querySelector(".view:not([hidden]) .signin"),say=t=>{$("rmsg").textContent=t;};
    if(!btn||btn.disabled)return;
    say("");
    if(step===0&&(!$("rmail").value||!$("rmail").checkValidity()))return say("Enter a valid email address.");
    if(step===2&&$("new1").value.length<8)return say("Use at least 8 characters.");
    if(step===2&&$("new1").value!==$("new2").value)return say("The passwords do not match.");
    btn.disabled=true;btn.classList.add("busy");
    try{
      if(step===0){
        const back=encodeURIComponent(location.origin+location.pathname);
        const res=await fetch(`${URL_}/auth/v1/recover?redirect_to=${back}`,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email:$("rmail").value})});
        if(res.ok)setStep(1);else say(res.status===429?"Too many requests. Wait a while and try again.":"Could not send the link. Try again.");
      }else{
        const res=await fetch(`${URL_}/auth/v1/user`,{method:"PUT",headers:{apikey:KEY,Authorization:`Bearer ${resetToken}`,"Content-Type":"application/json"},body:JSON.stringify({password:$("new1").value})});
        if(res.ok){resetToken="";$("new1").value=$("new2").value="";setStep(0);go("login",true);$("msg").textContent="Password changed. Sign in with it now.";}
        else if(res.status===401||res.status===403){setStep(0);say("That link has expired. Send a new one.");}
        else{const d=await res.json().catch(()=>({}));say(d.msg||"Could not save the password. Try again.");}
      }
    }catch(err){console.error(err);say("No connection. Try again.");}
    finally{btn.disabled=false;btn.classList.remove("busy");}
  });
  // Supabase sends the reset link back with the result in the URL hash
  function readResetLink(){
    const p=new URLSearchParams(location.hash.slice(1)),failed=p.has("error_code");
    if(!failed&&p.get("type")!=="recovery")return false;
    history.replaceState(null,"",location.pathname+location.search);
    resetToken=p.get("access_token")||"";
    sessionStorage.removeItem(TOKEN);
    setStep(resetToken?2:0);go("recover");
    if(!resetToken)$("rmsg").textContent="That link has expired. Send a new one.";
    return true;
  }
  go("login");
  function busy(on){$("signin").classList.toggle("busy",on);$("signin").disabled=on;$("signin").querySelector("span").textContent=on?"Signing in…":"Sign in";}
  function resetCard(){busy(false);$("login").classList.remove("done");$("hello").hidden=true;}
  async function greet(user){const card=$("login"),mail=user.email||"",name=user.user_metadata?.full_name||mail.split("@")[0];
    $("who").textContent=name;$("whoMail").textContent=mail;
    card.classList.add("done");$("hello").hidden=false;
    await new Promise(r=>setTimeout(r,1800));}
  $("cols").innerHTML=COLS.map(([k,label])=>`<label><input type="checkbox" value="${k}"${shown.has(k)?" checked":""}> ${esc(label)}</label>`).join("");$("cols").addEventListener("change",e=>{if(e.target.matches("input")){e.target.checked?shown.add(e.target.value):shown.delete(e.target.value);render();}});
  $("tbl").addEventListener("click",e=>{const th=e.target.closest("th[data-k]");if(th){const k=th.dataset.k;sort={key:k,dir:sort.key===k?-sort.dir:1};render();return;}const tr=e.target.closest("tr[data-ref]");if(tr&&!e.target.closest("a"))location.hash="o/"+tr.dataset.ref;});
  ["fStatus","fPeriod","fMda","fGl","fGender","fSubject","fCategory","fCadre"].forEach(id=>$(id).addEventListener("input",()=>{clearPick();page=1;render();}));
  $("q").addEventListener("input",()=>{if(!$("q").value.trim()&&picked){picked="";page=1;render();}openSearch();});
  $("q").addEventListener("focus",()=>{if(!picked)openSearch();});
  $("q").addEventListener("blur",closeSearch);
  $("q").addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();closeSearch();return;}if($("qList").hidden||!hits.length)return;if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();active=(active+(e.key==="ArrowDown"?1:-1)+hits.length)%hits.length;mark();}else if(e.key==="Enter"){e.preventDefault();choose(active);}});
  $("qList").addEventListener("pointerdown",e=>e.preventDefault());
  $("qList").addEventListener("click",e=>{const o=e.target.closest("[data-i]");if(o)choose(+o.dataset.i);});
  $("fZone").addEventListener("change",()=>{clearPick();updateZoneDependentFilters();page=1;render();});
  $("clear").onclick=()=>{only=null;clearPick();["q","fStatus","fPeriod","fMda","fGl","fZone","fGender","fSubject","fCategory","fCadre"].forEach(id=>$(id).value="");page=1;render();};$("csv").onclick=exportCsv;$("print").onclick=printRegister;$("out").onclick=()=>{leaveRecord();logAction("sign_out");signOut();};$("reload").addEventListener("click",load);
  $("listView").onclick=()=>{viewMode="list";page=1;render();};$("gridView").onclick=()=>{viewMode="grid";page=1;render();};$("prevPage").onclick=()=>{page=Math.max(1,page-1);render();};$("nextPage").onclick=()=>{page=Math.min(Math.ceil(listed().length/pageSize),page+1);render();};
  $("pageLabel").addEventListener("click",e=>{const p=+e.target.dataset.p;if(p){page=p;render();}});if($("scrollFilters"))$("scrollFilters").onclick=()=>$("filterTrack").scrollBy({left:300,behavior:"smooth"});$("menuToggle").onclick=()=>innerWidth>850?$("app").classList.toggle("mini"):$("sidebar").classList.add("open");
  $("tbl").addEventListener("click",e=>{if(e.target.closest("[data-print]"))setTimeout(()=>window.print(),600);});
  addEventListener("scroll",()=>{$("top").hidden=scrollY<300;},{passive:true});
  $("top").onclick=()=>scrollTo({top:0,behavior:"smooth"});$("sidebarClose").onclick=()=>$("sidebar").classList.remove("open");document.querySelectorAll(".side-nav a").forEach(a=>a.addEventListener("click",()=>$("sidebar").classList.remove("open")));
  window.addEventListener("hashchange",()=>{document.documentElement.classList.remove("to-doc");dropDoc();sessionStorage.removeItem(DOC_AT);if(readResetLink()){show(false);return;}const p=pageOf();if(p!==document.body.dataset.page){if(p!=="profile")viewMode=viewFor(p);if(p==="officers"||p==="overview"){only=null;picked="";$("q").value="";}page=1;}render();window.scrollTo(0,0);});
  $("today").textContent=new Date().toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
  document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("q").focus();}});
  if(!readResetLink()&&sessionStorage.getItem(TOKEN)){show(true);load();}else show(false);
})();
// Re-measure the table card when late fonts or wrapping change the height above it
new ResizeObserver(() => dispatchEvent(new Event("resize"))).observe(document.querySelector(".hero"));
new ResizeObserver(() => dispatchEvent(new Event("resize"))).observe(document.querySelector(".stats"));
document.fonts.ready.then(() => dispatchEvent(new Event("resize")));
