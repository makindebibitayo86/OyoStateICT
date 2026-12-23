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
  function options(select,label,values){ const old=select.value; select.innerHTML=`<option value="">${esc(label)}</option>`+[...new Set(values.filter(v=>v!=null&&String(v).trim()))].sort((a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})).map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join(""); if([...select.options].some(o=>o.value===old))select.value=old; }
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
  async function load(){
    if(!URL_||!KEY){$("count").textContent="Supabase configuration is missing. Check js/config.js.";return;}
    $("count").textContent="Loading officer records…";
    try{
      const all=[],size=1000,token=sessionStorage.getItem(TOKEN);
      for(let offset=0;;offset+=size){
        const res=await fetch(`${URL_}/rest/v1/officer_records?select=*&order=submitted_at,id&limit=${size}&offset=${offset}`,{headers:{apikey:KEY,Authorization:"Bearer "+token}});
        if(res.status===401||res.status===403){signOut("Your session has expired. Please sign in again.");return;}
        if(!res.ok){const detail=await res.text();throw new Error(detail||`Request failed (${res.status})`);}
        const batch=await res.json();all.push(...batch);if(batch.length<size)break;
      }
      rows=all;page=1;setupFilters();render();
    }catch(err){console.error("Admin data load failed",err);$("count").textContent="Could not load records. Check your connection and press Refresh.";}
  }
  function filteredRows(){
    const mda=$("fMda").value,gl=$("fGl").value,zone=$("fZone").value,gender=$("fGender").value;
    const subject=$("fSubject").value,category=$("fCategory").value,cadre=$("fCadre").value;
    const st=$("fStatus").value,days=+$("fPeriod").value;
    return rows.filter(r=>{
      if(st&&status(r)!==st)return false;if(days&&!(Date.parse(r.submitted_at)>=Date.now()-days*864e5))return false;
      if(mda&&r.mda!==mda)return false;if(gl&&r.grade_level!==gl)return false;if(gender&&r.gender!==gender)return false;
      if(zoneKey&&zone&&r[zoneKey]!==zone)return false;
      // The All Zones state deliberately ignores category and cadre. They only narrow a selected zone.
      if(subjectKey&&subject&&r[subjectKey]!==subject)return false;
      if(zoneKey&&zone){if(categoryKey&&category&&r[categoryKey]!==category)return false;if(cadreKey&&cadre&&r[cadreKey]!==cadre)return false;}
      return true;
    });
  }
  // Search: typing only fills the dropdown. The table changes when a result is picked.
  let picked="",active=-1,hits=[];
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
  function choose(i){const r=hits[i];if(!r)return;picked=rowId(r);$("q").value=fullName(r);closeSearch();page=1;render();}
  function clearPick(){picked="";$("q").value="";closeSearch();}
  function render(){
    filtered=filteredRows();const val=r=>String(raw(r,sort.key)??"");filtered.sort((a,b)=>sort.dir*val(a).localeCompare(val(b),undefined,{numeric:true,sensitivity:"base"}));
    const list=listed();const pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(page,pages);const start=(page-1)*pageSize,items=list.slice(start,start+pageSize);
    $("statOfficers").textContent=filtered.length.toLocaleString();$("statMdas").textContent=new Set(filtered.map(r=>r.mda).filter(Boolean)).size.toLocaleString();
    $("statRecent").textContent=new Set(filtered.map(r=>r.grade_level).filter(Boolean)).size;$("statPhotos").textContent=filtered.filter(hasDoc).length.toLocaleString();$("sideCount").textContent=filtered.length.toLocaleString();$("count").textContent=`${filtered.length.toLocaleString()} matching officers · ${rows.length.toLocaleString()} total records`;
    $("rangeLabel").textContent=list.length?`Showing ${start+1}–${Math.min(start+pageSize,list.length)} of ${list.length.toLocaleString()} officers`:"No matching officers";
    const first=Math.max(1,Math.min(page-2,pages-4));$("pageLabel").innerHTML=Array.from({length:Math.min(5,pages)},(_,i)=>`<button data-p="${first+i}"${first+i===page?' class="on"':""}>${first+i}</button>`).join("");$("prevPage").disabled=page<=1;$("nextPage").disabled=page>=pages;
    renderTable(items,start);renderCards(items);renderInsights();renderRoute();fit();$("tableWrap").scrollTop=$("officers").scrollTop=0;
  }
  // On wide screens the table card and Quick Insights run to the bottom of the window
  function fit(){const dir=$("directory"),side=$("insights");dir.style.height=side.style.height="";if(!matchMedia("screen and (min-width:1201px)").matches||dir.hidden||$("app").hidden)return;const h=Math.max(420,innerHeight-(dir.getBoundingClientRect().top+scrollY)-16)+"px";dir.style.height=side.style.height=h;}
  addEventListener("resize",fit);
  function photo(r,cls="person-photo"){return safeUrl(r.passport_link)?`<img class="${cls}" src="${esc(r.passport_link)}" alt="Passport photograph" loading="lazy">`:`<span class="${cls} person-initials">${esc((r.surname||fullName(r)||"O").slice(0,1)+(r.first_name||r.second_name||"").slice(0,1))}</span>`;}
  function actions(r){const u="#o/"+encodeURIComponent(r.ref||r.id||""),doc=[r.career_documents_link,r.qualification_documents_link].find(safeUrl);return `<td class="ab"><a href="${u}" title="View">👁</a><a href="${u}" data-print title="Print profile">⎙</a>${doc?`<a href="${esc(doc)}" target="_blank" rel="noopener" title="Open document">📄</a>`:""}</td>`;}
  function renderTable(items,start){const cols=COLS.filter(c=>shown.has(c[0]));let html="<thead><tr>"+cols.map(([k,label])=>`<th data-k="${k}">${esc(label)} ${sort.key===k?(sort.dir===1?"↑":"↓"):""}</th>`).join("")+"<th>Actions</th></tr></thead><tbody>";
    if(!items.length)html+=`<tr><td colspan="${cols.length+1}" class="empty-state"><b>No officers found</b>Try adjusting or clearing your filters.</td></tr>`;
    else html+=items.map((r,i)=>`<tr data-ref="${esc(encodeURIComponent(r.ref||r.id||""))}">`+cols.map(([k])=>{if(k==="sn")return `<td>${start+i+1}</td>`;if(k==="photo")return `<td>${photo(r,"table-photo")}</td>`;if(k==="status")return `<td><span class="st ${status(r)}">${status(r)}</span></td>`;if(k==="grade_level")return `<td><span class="grade-pill inline">${esc(value(r,k)||"—")}</span></td>`;if(k.endsWith("_link"))return `<td>${safeUrl(r[k])?`<a href="${esc(r[k])}" target="_blank" rel="noopener" class="subtle-link">Open ↗</a>`:"—"}</td>`;return `<td>${esc(value(r,k)||"—")}</td>`;}).join("")+actions(r)+"</tr>").join("")+`<tr class="filler" aria-hidden="true">${"<td></td>".repeat(cols.length+1)}</tr>`;
    $("tbl").innerHTML=html;$("tableWrap").hidden=viewMode!=="list";$("officers").classList.toggle("is-grid",viewMode==="grid");$("listView").classList.toggle("selected",viewMode==="list");$("gridView").classList.toggle("selected",viewMode==="grid");
  }
  function renderCards(items){$("officers").innerHTML=items.length?items.map(r=>`<a class="officer-card" href="#o/${encodeURIComponent(r.ref||r.id||"")}">${photo(r)}<span class="person-info"><b>${esc(fullName(r))}</b><small>${esc(r.designation||"")}</small><small>${esc(r.mda||"")}</small><span class="person-meta"><i class="grade-pill">${esc(r.grade_level||"Grade not set")}</i>${String(r.staff_id||"").startsWith("DEMO-")?'<i class="demo-pill">Demo</i>':""}</span></span></a>`).join(""):`<div class="empty-state"><b>No officers found</b>Try adjusting or clearing your filters.</div>`;}
  function spark(id,count){const pts=Array.from({length:14},(_,i)=>{const t=Date.now()-(13-i)*864e5;return count(filtered.filter(r=>Date.parse(r.submitted_at)<=t));});const max=Math.max(1,...pts),d=pts.map((v,i)=>`${i?"L":"M"}${(i*90/13).toFixed(1)} ${(32-v/max*28).toFixed(1)}`).join("");$(id+"S").innerHTML=`<path class="area" d="${d}V34H0Z"/><path d="${d}"/>`;const now=pts[13],was=pts[6];$(id+"T").textContent=was&&now!==was?`↑ ${((now-was)/was*100).toFixed(1)}%`:"";}
  function renderInsights(){const n=filtered.length,a=filtered.filter(r=>status(r)==="Active").length,p=n?Math.round(a/n*100):0;$("donut").style.background=`conic-gradient(#650d2b ${p}%,#e8b86a 0)`;$("pct").textContent=p+"%";$("nA").textContent=a.toLocaleString();$("nR").textContent=(n-a).toLocaleString();
    const last=rows.map(r=>r.submitted_at).filter(Boolean).sort().pop();$("lastSub").textContent=last?new Date(last).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"}):"—";
    spark("statOfficers",l=>l.length);spark("statMdas",l=>new Set(l.map(r=>r.mda)).size);spark("statRecent",l=>new Set(l.map(r=>r.grade_level)).size);spark("statPhotos",l=>l.filter(hasDoc).length);
    const w=rows.filter(r=>Date.parse(r.submitted_at)>=Date.now()-7*864e5).length;$("bellN").hidden=!w;$("bellN").textContent=w>99?"99+":w;}
  const hasDoc=r=>safeUrl(r.career_documents_link)||safeUrl(r.qualification_documents_link);
  const GROUPS=[["Personal information",["gender","dob","state_origin","lga_origin","marital_status","phone","official_email"]],["Employment",["staff_id","mda","department","designation","grade_level","first_appt_date","confirm_date","present_appt_date","expected_retirement"]],["Conversion, promotion and posting",["last_conversion","last_conversion_date","last_promotion","last_promotion_date","last_posting_mda","last_posting_post","last_posting_date"]],["Qualifications and skills",["academic_qualifications","professional_certifications","ict_skills","ict_years","trainings","projects","remarks"]]];
  const LABEL=Object.fromEntries(COLS.map(c=>[c[0],c[1]]));
  function profile(r){if(!r){$("profile").innerHTML='<div class="panel empty-state">Record not found.</div>';return;}const docs=[["career_documents_link","Career documents"],["qualification_documents_link","Qualification documents"]].filter(([k])=>safeUrl(r[k]));$("profile").innerHTML=`<div class="profile-back"><a class="btn btn-soft" href="#officers">← Back to officers</a><button class="btn btn-primary" id="profilePrint">Print profile</button></div><div class="panel profile-hero">${photo(r,"photo")}<div><p class="eyebrow">OFFICER RECORD</p><h1>${esc(fullName(r))}</h1><p class="muted">${esc(r.designation||"")}<br>${esc(r.mda||"")}</p><p class="small muted">${esc(r.ref||"")} · Submitted ${esc(date(r.submitted_at))}</p></div></div><div class="profile-grid">`+GROUPS.map(([title,keys])=>`<article class="panel profile-card"><h3>${title}</h3><dl>`+keys.map(k=>{let v=value(r,k);if(!v)return "";return `<dt>${esc(LABEL[k]||k)}</dt><dd>${esc(v)}</dd>`;}).join("")+"</dl></article>").join("")+"</div>"+docs.map(([k,t])=>`<article class="panel profile-card"><h3>${t}</h3><a class="btn btn-soft" href="${esc(r[k])}" target="_blank" rel="noopener">Open PDF ↗</a> <button class="btn btn-primary" data-pdf="${esc(r[k])}">Preview here</button></article>`).join("");$("profilePrint").onclick=()=>window.print();}
  function renderRoute(){const hash=location.hash.slice(1),isProfile=hash.startsWith("o/"),page=isProfile?"profile":["officers","register"].includes(hash)?hash:"overview";const dashboard=page!=="profile";document.body.dataset.page=page;["overview","insights","directory","registerTools"].forEach(id=>$(id).hidden=!dashboard);$("filterTrack").parentElement.hidden=!dashboard;$("q").disabled=!dashboard;$("profile").hidden=dashboard;$("pageName").textContent=isProfile?"Officer profile":page[0].toUpperCase()+page.slice(1);document.querySelectorAll(".side-nav a").forEach(a=>a.classList.toggle("active",a.dataset.page===(isProfile?"officers":page)));if(isProfile){const ref=decodeURIComponent(hash.slice(2));profile(rows.find(r=>String(r.ref||r.id||"")===ref));}}
  function exportCsv(){const cols=COLS.filter(c=>shown.has(c[0])&&c[0]!=="photo");const cell=s=>{s=String(s??"");return '"'+(/^[=+\-@\t\r]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';};const lines=[cols.map(c=>cell(c[1])).join(","),...listed().map((r,i)=>cols.map(([k])=>cell(k==="sn"?i+1:value(r,k))).join(","))];const blob=new Blob(["\ufeff"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="oyo-state-it-officers-register.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function show(signed){$("loginWrap").hidden=signed;$("app").hidden=!signed;$("out").hidden=!signed;}
  function signOut(note=""){sessionStorage.removeItem(TOKEN);rows=filtered=[];show(false);$("msg").textContent=note;}
  $("login").addEventListener("submit",async e=>{e.preventDefault();$("msg").textContent="";busy(true);try{const res=await fetch(`${URL_}/auth/v1/token?grant_type=password`,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({email:$("email").value,password:$("pass").value})});if(!res.ok){busy(false);$("msg").textContent="Wrong email or password.";return;}const data=await res.json();sessionStorage.setItem(TOKEN,data.access_token);$("remember").checked?localStorage.setItem("oyo_admin_email",$("email").value):localStorage.removeItem("oyo_admin_email");$("pass").value="";$("msg").textContent="";await greet(data.user||{});show(true);resetCard();await load();}catch(err){console.error(err);busy(false);$("msg").textContent="No connection. Try again.";}});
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
  $("clear").onclick=()=>{clearPick();["q","fStatus","fPeriod","fMda","fGl","fZone","fGender","fSubject","fCategory","fCadre"].forEach(id=>$(id).value="");page=1;render();};$("csv").onclick=exportCsv;$("print").onclick=()=>window.print();$("out").onclick=()=>signOut();$("reload").addEventListener("click",load);
  $("listView").onclick=()=>{viewMode="list";render();};$("gridView").onclick=()=>{viewMode="grid";render();};$("prevPage").onclick=()=>{page=Math.max(1,page-1);render();};$("nextPage").onclick=()=>{page=Math.min(Math.ceil(listed().length/pageSize),page+1);render();};
  $("pageLabel").addEventListener("click",e=>{const p=+e.target.dataset.p;if(p){page=p;render();}});if($("scrollFilters"))$("scrollFilters").onclick=()=>$("filterTrack").scrollBy({left:300,behavior:"smooth"});$("menuToggle").onclick=()=>innerWidth>850?$("app").classList.toggle("mini"):$("sidebar").classList.add("open");
  $("bell").onclick=()=>{clearPick();$("fPeriod").value="7";page=1;render();};
  $("tbl").addEventListener("click",e=>{if(e.target.closest("[data-print]"))setTimeout(()=>window.print(),600);});
  addEventListener("scroll",()=>{$("top").hidden=scrollY<300;},{passive:true});
  $("top").onclick=()=>scrollTo({top:0,behavior:"smooth"});$("sidebarClose").onclick=()=>$("sidebar").classList.remove("open");document.querySelectorAll(".side-nav a").forEach(a=>a.addEventListener("click",()=>$("sidebar").classList.remove("open")));
  $("profile").addEventListener("click",e=>{const url=e.target.dataset.pdf;if(!url)return;const frame=document.createElement("iframe");frame.src=url;frame.title="PDF preview";e.target.closest("article").append(frame);e.target.remove();});window.addEventListener("hashchange",()=>{if(readResetLink()){show(false);return;}renderRoute();fit();window.scrollTo(0,0);});
  $("today").textContent=new Date().toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
  document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("q").focus();}});
  if(!readResetLink()&&sessionStorage.getItem(TOKEN)){show(true);load();}else show(false);
})();
// Re-measure the table card when late fonts or wrapping change the height above it
new ResizeObserver(() => dispatchEvent(new Event("resize"))).observe(document.querySelector(".hero"));
new ResizeObserver(() => dispatchEvent(new Event("resize"))).observe(document.querySelector(".stats"));
document.fonts.ready.then(() => dispatchEvent(new Event("resize")));
