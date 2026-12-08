(() => {
const C = window.CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];
const OYO_LGAS = ["Afijio","Akinyele","Atiba","Atisbo","Egbeda","Ibadan North","Ibadan North-East","Ibadan North-West","Ibadan South-East","Ibadan South-West","Ibarapa Central","Ibarapa East","Ibarapa North","Ido","Irepo","Iseyin","Itesiwaju","Iwajowa","Kajola","Lagelu","Ogbomosho North","Ogbomosho South","Ogo Oluwa","Olorunsogo","Oluyole","Ona Ara","Orelope","Ori Ire","Oyo East","Oyo West","Saki East","Saki West","Surulere"];
const LGAS = {"Abia":["Aba North","Aba South","Arochukwu","Bende","Ikwuano","Isiala Ngwa North","Isiala Ngwa South","Isuikwuato","Obi Ngwa","Ohafia","Osisioma","Ugwunagbo","Ukwa East","Ukwa West","Umuahia North","Umuahia South","Umu Nneochi"],"Adamawa":["Demsa","Fufure","Ganye","Gayuk","Gombi","Grie","Hong","Jada","Lamurde","Madagali","Maiha","Mayo Belwa","Michika","Mubi North","Mubi South","Numan","Shelleng","Song","Toungo","Yola North","Yola South"],"Akwa Ibom":["Abak","Eastern Obolo","Eket","Esit Eket","Essien Udim","Etim Ekpo","Etinan","Ibeno","Ibesikpo Asutan","Ibiono-Ibom","Ika","Ikono","Ikot Abasi","Ikot Ekpene","Ini","Itu","Mbo","Mkpat-Enin","Nsit-Atai","Nsit-Ibom","Nsit-Ubium","Obot Akara","Okobo","Onna","Oron","Oruk Anam","Udung-Uko","Ukanafun","Uruan","Urue-Offong/Oruko","Uyo"],"Anambra":["Aguata","Anambra East","Anambra West","Anaocha","Awka North","Awka South","Ayamelum","Dunukofia","Ekwusigo","Idemili North","Idemili South","Ihiala","Njikoka","Nnewi North","Nnewi South","Ogbaru","Onitsha North","Onitsha South","Orumba North","Orumba South","Oyi"],"Bauchi":["Alkaleri","Bauchi","Bogoro","Damban","Darazo","Dass","Gamawa","Ganjuwa","Giade","Itas/Gadau","Jama'are","Katagum","Kirfi","Misau","Ningi","Shira","Tafawa Balewa","Toro","Warji","Zaki"],"Bayelsa":["Brass","Ekeremor","Kolokuma/Opokuma","Nembe","Ogbia","Sagbama","Southern Ijaw","Yenagoa"],"Benue":["Ado","Agatu","Apa","Buruku","Gboko","Guma","Gwer East","Gwer West","Katsina-Ala","Konshisha","Kwande","Logo","Makurdi","Obi","Ogbadibo","Ohimini","Oju","Okpokwu","Otukpo","Tarka","Ukum","Ushongo","Vandeikya"],"Borno":["Abadam","Askira/Uba","Bama","Bayo","Biu","Chibok","Damboa","Dikwa","Gubio","Guzamala","Gwoza","Hawul","Jere","Kaga","Kala/Balge","Konduga","Kukawa","Kwaya Kusar","Mafa","Magumeri","Maiduguri","Marte","Mobbar","Monguno","Ngala","Nganzai","Shani"],"Cross River":["Abi","Akamkpa","Akpabuyo","Bakassi","Bekwarra","Biase","Boki","Calabar Municipal","Calabar South","Etung","Ikom","Obanliku","Obubra","Obudu","Odukpani","Ogoja","Yakuur","Yala"],"Delta":["Aniocha North","Aniocha South","Bomadi","Burutu","Ethiope East","Ethiope West","Ika North East","Ika South","Isoko North","Isoko South","Ndokwa East","Ndokwa West","Okpe","Oshimili North","Oshimili South","Patani","Sapele","Udu","Ughelli North","Ughelli South","Ukwuani","Uvwie","Warri North","Warri South","Warri South West"],"Ebonyi":["Abakaliki","Afikpo North","Afikpo South","Ebonyi","Ezza North","Ezza South","Ikwo","Ishielu","Ivo","Izzi","Ohaozara","Ohaukwu","Onicha"],"Edo":["Akoko-Edo","Egor","Esan Central","Esan North-East","Esan South-East","Esan West","Etsako Central","Etsako East","Etsako West","Igueben","Ikpoba Okha","Oredo","Orhionmwon","Ovia North-East","Ovia South-West","Owan East","Owan West","Uhunmwonde"],"Ekiti":["Ado Ekiti","Efon","Ekiti East","Ekiti South-West","Ekiti West","Emure","Gbonyin","Ido-Osi","Ijero","Ikere","Ikole","Ilejemeje","Irepodun/Ifelodun","Ise/Orun","Moba","Oye"],"Enugu":["Aninri","Awgu","Enugu East","Enugu North","Enugu South","Ezeagu","Igbo Etiti","Igbo Eze North","Igbo Eze South","Isi Uzo","Nkanu East","Nkanu West","Nsukka","Oji River","Udenu","Udi","Uzo Uwani"],"FCT":["Abaji","Bwari","Gwagwalada","Kuje","Kwali","Municipal Area Council"],"Gombe":["Akko","Balanga","Billiri","Dukku","Funakaye","Gombe","Kaltungo","Kwami","Nafada","Shongom","Yamaltu/Deba"],"Imo":["Aboh Mbaise","Ahiazu Mbaise","Ehime Mbano","Ezinihitte Mbaise","Ideato North","Ideato South","Ihitte/Uboma","Ikeduru","Isiala Mbano","Isu","Mbaitoli","Ngor Okpala","Njaba","Nkwerre","Nwangele","Obowo","Oguta","Ohaji/Egbema","Okigwe","Onuimo","Orlu","Orsu","Oru East","Oru West","Owerri Municipal","Owerri North","Owerri West"],"Jigawa":["Auyo","Babura","Biriniwa","Birnin Kudu","Buji","Dutse","Gagarawa","Garki","Gumel","Guri","Gwaram","Gwiwa","Hadejia","Jahun","Kafin Hausa","Kaugama","Kazaure","Kiri Kasama","Kiyawa","Maigatari","Malam Madori","Miga","Ringim","Roni","Sule Tankarkar","Taura","Yankwashi"],"Kaduna":["Birnin Gwari","Chikun","Giwa","Igabi","Ikara","Jaba","Jema'a","Kachia","Kaduna North","Kaduna South","Kagarko","Kajuru","Kaura","Kauru","Kubau","Kudan","Lere","Makarfi","Sabon Gari","Sanga","Soba","Zangon Kataf","Zaria"],"Kano":["Ajingi","Albasu","Bagwai","Bebeji","Bichi","Bunkure","Dala","Dambatta","Dawakin Kudu","Dawakin Tofa","Doguwa","Fagge","Gabasawa","Garko","Garun Mallam","Gaya","Gezawa","Gwale","Gwarzo","Kabo","Kano Municipal","Karaye","Kibiya","Kiru","Kumbotso","Kunchi","Kura","Madobi","Makoda","Minjibir","Nasarawa","Rano","Rimin Gado","Rogo","Shanono","Sumaila","Takai","Tarauni","Tofa","Tsanyawa","Tudun Wada","Ungogo","Warawa","Wudil"],"Katsina":["Bakori","Batagarawa","Batsari","Baure","Bindawa","Charanchi","Dandume","Danja","Dan Musa","Daura","Dutsi","Dutsin Ma","Faskari","Funtua","Ingawa","Jibia","Kafur","Kaita","Kankara","Kankia","Katsina","Kurfi","Kusada","Mai'Adua","Malumfashi","Mani","Mashi","Matazu","Musawa","Rimi","Sabuwa","Safana","Sandamu","Zango"],"Kebbi":["Aleiro","Arewa Dandi","Argungu","Augie","Bagudo","Birnin Kebbi","Bunza","Dandi","Fakai","Gwandu","Jega","Kalgo","Koko/Besse","Maiyama","Ngaski","Sakaba","Shanga","Suru","Wasagu/Danko","Yauri","Zuru"],"Kogi":["Adavi","Ajaokuta","Ankpa","Bassa","Dekina","Ibaji","Idah","Igalamela-Odolu","Ijumu","Kabba/Bunu","Kogi","Lokoja","Mopa-Muro","Ofu","Ogori/Magongo","Okehi","Okene","Olamaboro","Omala","Yagba East","Yagba West"],"Kwara":["Asa","Baruten","Edu","Ekiti","Ifelodun","Ilorin East","Ilorin South","Ilorin West","Irepodun","Isin","Kaiama","Moro","Offa","Oke Ero","Oyun","Pategi"],"Lagos":["Agege","Ajeromi-Ifelodun","Alimosho","Amuwo-Odofin","Apapa","Badagry","Epe","Eti-Osa","Ibeju-Lekki","Ifako-Ijaiye","Ikeja","Ikorodu","Kosofe","Lagos Island","Lagos Mainland","Mushin","Ojo","Oshodi-Isolo","Shomolu","Surulere"],"Nasarawa":["Akwanga","Awe","Doma","Karu","Keana","Keffi","Kokona","Lafia","Nasarawa","Nasarawa Egon","Obi","Toto","Wamba"],"Niger":["Agaie","Agwara","Bida","Borgu","Bosso","Chanchaga","Edati","Gbako","Gurara","Katcha","Kontagora","Lapai","Lavun","Magama","Mariga","Mashegu","Mokwa","Moya","Paikoro","Rafi","Rijau","Shiroro","Suleja","Tafa","Wushishi"],"Ogun":["Abeokuta North","Abeokuta South","Ado-Odo/Ota","Egbado North","Egbado South","Ewekoro","Ifo","Ijebu East","Ijebu North","Ijebu North East","Ijebu Ode","Ikenne","Imeko Afon","Ipokia","Obafemi Owode","Odeda","Odogbolu","Ogun Waterside","Remo North","Shagamu"],"Ondo":["Akoko North-East","Akoko North-West","Akoko South-East","Akoko South-West","Akure North","Akure South","Ese Odo","Idanre","Ifedore","Ilaje","Ile Oluji/Okeigbo","Irele","Odigbo","Okitipupa","Ondo East","Ondo West","Ose","Owo"],"Osun":["Atakunmosa East","Atakunmosa West","Aiyedaade","Aiyedire","Boluwaduro","Boripe","Ede North","Ede South","Egbedore","Ejigbo","Ife Central","Ife East","Ife North","Ife South","Ifedayo","Ifelodun","Ila","Ilesa East","Ilesa West","Irepodun","Irewole","Isokan","Iwo","Obokun","Odo Otin","Ola Oluwa","Olorunda","Oriade","Orolu","Osogbo"],"Oyo":OYO_LGAS,"Plateau":["Barkin Ladi","Bassa","Bokkos","Jos East","Jos North","Jos South","Kanam","Kanke","Langtang North","Langtang South","Mangu","Mikang","Pankshin","Qua'an Pan","Riyom","Shendam","Wase"],"Rivers":["Abua/Odual","Ahoada East","Ahoada West","Akuku-Toru","Andoni","Asari-Toru","Bonny","Degema","Eleme","Emohua","Etche","Gokana","Ikwerre","Khana","Obio/Akpor","Ogba/Egbema/Ndoni","Ogu/Bolo","Okrika","Omuma","Opobo/Nkoro","Oyigbo","Port Harcourt","Tai"],"Sokoto":["Binji","Bodinga","Dange Shuni","Gada","Goronyo","Gudu","Gwadabawa","Illela","Isa","Kebbe","Kware","Rabah","Sabon Birni","Shagari","Silame","Sokoto North","Sokoto South","Tambuwal","Tangaza","Tureta","Wamako","Wurno","Yabo"],"Taraba":["Ardo Kola","Bali","Donga","Gashaka","Gassol","Ibi","Jalingo","Karim Lamido","Kurmi","Lau","Sardauna","Takum","Ussa","Wukari","Yorro","Zing"],"Yobe":["Bade","Bursari","Damaturu","Fika","Fune","Geidam","Gujba","Gulani","Jakusko","Karasuwa","Machina","Nangere","Nguru","Potiskum","Tarmuwa","Yunusari","Yusufari"],"Zamfara":["Anka","Bakura","Birnin Magaji/Kiyaw","Bukkuyum","Bungudu","Gummi","Gusau","Kaura Namoda","Maradun","Maru","Shinkafi","Talata Mafara","Tsafe","Zurmi"]};
const GL = Array.from({length: 17}, (_, i) => String(i + 1));
const R = true;
const SSCE = "SSCE / WAEC / NECO";
const NYSC = "NYSC";
const f = (n, l, t = "text", o = {}) => ({n, l, t, ...o});

const SECTIONS = [
 {id: "personal", title: "Personal Info", hint: "Complete your identity, origin and contact details. Enter your name exactly as it appears on your official records.", fields: [
  f("surname","Surname","text",{req:R,third:R,group:"Name and identity"}), f("firstName","First name","text",{req:R,third:R,group:"Name and identity"}), f("middleName","Second name","text",{third:R,group:"Name and identity"}),
  f("dob","Date of birth","date",{req:R,age:18,group:"Birth and origin"}),
  f("gender","Gender","select",{req:R,opts:["Male","Female"],group:"Birth and origin"}),
  f("stateOrigin","State of origin","select",{req:R,opts:STATES,group:"Birth and origin",rowPair:R}),
  f("lgaOrigin","Local government of origin","select",{req:R,opts:[],group:"Birth and origin",rowPair:R}),
  f("maritalStatus","Marital status","select",{opts:["Single","Married","Divorced","Widowed"],req:R,group:"Birth and origin"}),
  f("nin","NIN (National Identification Number)","text",{pattern:"\\d{11}",ph:"11-digit NIN",group:"Identification"}),
  f("phone","Phone number (WhatsApp)","tel",{req:R,hint:"Use a number that is active on WhatsApp.",pattern:"(\\+?234|0)[789][01]\\d{8}",group:"Contact details"}),
  f("email","Personal email address","email",{req:R,group:"Contact details"}),
  f("address","Residential address","textarea",{req:R,full:R,group:"Contact details"})
 ]},
 {id: "career", title: "Career Info", hint: "Provide your official identifiers, current post and service history. These details are used to produce the headline register.", fields: [
  f("staffId","Staff ID","text",{req:R,group:"Staff identifiers"}), f("fileNo","File number","text",{req:R,group:"Staff identifiers"}),
  f("mda","Current MDA","text",{req:R,ph:"e.g. Ministry of Finance",group:"Current employment and post"}),
  f("department","Department / Unit","text",{group:"Current employment and post"}),
  f("designation","Present post / designation","text",{req:R,ph:"e.g. Systems Analyst II",group:"Current employment and post"}),
  f("gradeLevel","Current grade level","select",{req:R,opts:GL,group:"Current employment and post"}),
  f("employmentType","Employment type","select",{req:R,opts:["Permanent","Contract","Secondment","Temporary"],group:"Current employment and post"}),
  f("firstApptDate","Date of first appointment","date",{req:R,group:"Appointment and service dates"}),
  f("confirmDate","Date of confirmation of appointment","date",{group:"Appointment and service dates"}),
  f("presentApptDate","Date of present post / appointment","date",{req:R,group:"Appointment and service dates"}),
  f("lastConversion","Last conversion / transfer of service (if any)","text",{ph:"Describe the conversion or transfer, if applicable",group:"Conversion and promotion"}),
  f("lastConversionDate","Date of last conversion / transfer","date",{group:"Conversion and promotion"}),
  f("lastPromotion","Last promotion (post / grade level)","text",{ph:"Leave blank if not applicable",group:"Conversion and promotion"}),
  f("lastPromotionDate","Date of last promotion","date",{group:"Conversion and promotion"}),
  f("nextPromotion","Next promotion (post / grade level)","text",{ph:"If known",group:"Conversion and promotion"}),
  f("nextPromotionDate","Expected date of next promotion","date",{hint:"Leave blank if you are not sure.",group:"Conversion and promotion"}),
  f("lastPostingMda","Last posting – MDA / organisation","text",{req:R,group:"Last posting"}),
  f("lastPostingPost","Last posting – post / location","text",{req:R,group:"Last posting"}),
  f("lastPostingDate","Date of last posting","date",{req:R,group:"Last posting"}),
  f("expectedRetirement","Expected date of retirement","date",{req:R,hint:"A suggested date is calculated from date of birth and first appointment. Confirm it against your applicable service rules.",group:"Retirement and official contact"}),
  f("officialEmail","Official email address","email",{hint:"Your government email address, if assigned.",group:"Retirement and official contact"}),
  f("officeAddress","Office address","text",{req:R,group:"Retirement and official contact"}),
  f("supervisor","Supervisor's name and phone","text",{full:R,group:"Retirement and official contact"})
 ], repeat: {key: "postings", title: "Previous posting history (optional)", btn: "Add previous posting", min: 0, fields: [
  f("mda","MDA / organisation","text",{req:R}), f("post","Post held / location","text",{req:R}), f("from","From","month",{req:R}), f("to","To","month",{req:R})
 ]}},
 {id: "qualifications", title: "Qualifications", hint: "Add each academic qualification and professional certification separately. Enter the year/date awarded and attach the supporting documents below.", fields: [],
  repeat: {key: "academic", title: "Academic qualifications", btn: "Add academic qualification", min: 1, fields: [
   f("level","Qualification","select",{req:R,opts:["SSCE / WAEC / NECO","OND","NCE","HND","B.Sc / B.Tech / B.Eng","PGD","M.Sc / M.Tech / M.Eng","MBA / MPA","PhD","NYSC","Other"]}),
   f("course","Course / Discipline","text",{req:R,sscHide:R,nyscHide:R}), f("institution","Institution","text",{req:R,nyscHide:R}),
   f("nyscNo","NYSC certificate number","text",{req:R,nyscOnly:R,ph:"As printed on your NYSC certificate"}),
   f("year","Year obtained","number",{req:R,min:1960,max:2100}),
   f("grade","Grade / Class","text",{ph:"e.g. Second Class Upper",sscHide:R,nyscHide:R})]},
  repeat2: {key: "professional", title: "Professional certifications", btn: "Add professional certification", min: 0, fields: [
   f("cert","Certification","text",{req:R,ph:"e.g. CCNA, CompTIA A+, PMP"}), f("body","Awarding body","text",{req:R}),
   f("year","Year obtained","number",{req:R,min:1960,max:2100}), f("expiry","Expiry year (if any)","number")] }},
 {id: "skills", title: "ICT Skills", hint: "Capture your ICT capabilities, relevant training and work contributions.", fields: [
  f("skills","Areas of ICT competence","checks",{full:R,group:"ICT competencies",opts:["Software development","Web development","Mobile app development","Database management","Networking","Systems administration","Cloud computing","Cyber security","Hardware repair & maintenance","Data analysis","Graphic design / Multimedia","GIS","Technical support / Helpdesk","Project management","Data entry / Records digitisation"]}),
  f("ictYears","Years of ICT experience","number",{req:R,min:0,max:50,group:"ICT competencies"}),
  f("devices","Do you have a personal laptop?","select",{opts:["Yes","No"],req:R,group:"Work resources"}),
  f("willing","Available for redeployment if required?","select",{req:R,opts:["Yes","No","Undecided"],group:"Work resources"}),
  f("trainings","Relevant ICT trainings attended (title, organiser, year)","textarea",{full:R,group:"Training and work contributions"}),
  f("projects","Notable ICT projects you have handled in government","textarea",{full:R,group:"Training and work contributions"}),
  f("remarks","Additional information","textarea",{full:R,group:"Additional information"})
 ]},
 {id: "review", title: "Review & Submit", hint: "Check your details. Use Back or click a tab to correct anything.", review: true, fields: []}
];

let cur = 0, ref = null;
const form = $("#form"), tabs = $("#tabs");
const repsOf = s => [s.repeat, s.repeat2].filter(Boolean);

function fieldHTML(x, pre = "") {
  const id = pre + x.n, req = x.req ? "required" : "";
  const lab = `<label for="${id}">${x.l}${x.req ? " <i>*</i>" : ""}</label>`;
  let el;
  if (x.t === "select") el = `<select id="${id}" name="${x.n}" ${req}><option value="">Select</option>${x.opts.map(o => `<option>${o}</option>`).join("")}</select>`;
  else if (x.t === "textarea") el = `<textarea id="${id}" name="${x.n}" ${req}></textarea>`;
  else if (x.t === "checks") return `<div class="f full"><span class="lbl">${x.l}</span><div class="checks">${x.opts.map(o => `<label><input type="checkbox" name="${x.n}" value="${o}"> ${o}</label>`).join("")}</div></div>`;
  else if (x.t === "date") {
    const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const cy = new Date().getFullYear();
    const dayList = Array.from({length:31}, (_, i) => i + 1);
    // Date of birth only offers years that make the officer at least 18; other dates run from 1950 to 50 years ahead.
    const yearList = x.n === "dob" ? Array.from({length:73}, (_, i) => cy - 18 - i) : Array.from({length: cy + 50 - 1950 + 1}, (_, i) => cy + 50 - i);
    const sel = (k, label, list) => `<select id="${id}${k}" aria-label="${x.l} ${label.toLowerCase()}" ${req}><option value="">${label}</option>${list.map(v => `<option value="${v}">${v}</option>`).join("")}</select>`;
    el = `<div class="date-parts" data-date-for="${id}">${sel("Day", "Day", dayList)}${sel("Month", "Month", months)}${sel("Year", "Year", yearList)}<input type="hidden" id="${id}" name="${x.n}"></div>`;
  } else {
    const at = [x.pattern && `pattern="${x.pattern}"`, x.ph && `placeholder="${x.ph}"`, x.min != null && `min="${x.min}"`, x.max != null && `max="${x.max}"`,
      (x.t === "number" || x.n === "nin") && `inputmode="numeric"`, x.age && `max="${new Date(Date.now() - x.age * 31557600000).toISOString().slice(0, 10)}"`].filter(Boolean).join(" ");
    el = `<input id="${id}" name="${x.n}" type="${x.t}" ${at} ${req}>`;
  }
  return `<div data-f="${x.n}" class="f${x.full ? " full" : ""}${x.third ? " third" : ""}${x.rowPair ? " row-pair" : ""}">${lab}${el}${x.hint ? `<small class="note" style="text-align:left">${x.hint}</small>` : ""}<span class="err"></span></div>`;
}

function groupedFieldsHTML(fields) {
  const groups = [];
  fields.forEach(field => {
    const name = field.group || "Other details";
    let group = groups[groups.length - 1];
    if (!group || group.name !== name) { group = {name, fields: []}; groups.push(group); }
    group.fields.push(field);
  });
  return groups.map(group => `<div class="field-group"><h3>${group.name}</h3><div class="grid">${group.fields.map(x => fieldHTML(x)).join("")}</div></div>`).join("");
}

function repBlock(r) {
  return `<h3 style="margin:24px 0 10px">${r.title}${r.min ? "" : " (optional)"}</h3><div data-rep="${r.key}"></div>
  <button type="button" class="btn ghost sm" data-add="${r.key}">+ ${r.btn}</button>`;
}
/* Per row: SSCE / WAEC / NECO hides Course and Grade. NYSC has no discipline or institution, so it hides Course, Institution and Grade
   and shows the NYSC certificate number instead. Hidden fields are disabled (so they are not validated) and cleared. */
function applyLevel(row) {
  const lvl = row.querySelector('[name="level"]'); if (!lvl) return;
  const ssce = lvl.value === SSCE, nysc = lvl.value === NYSC;
  const rules = {course: ssce || nysc, grade: ssce || nysc, institution: nysc, nyscNo: !nysc};
  Object.entries(rules).forEach(([n, hide]) => {
    const wrap = row.querySelector(`.f[data-f="${n}"]`), el = wrap && wrap.querySelector("[name]"); if (!el) return;
    wrap.hidden = hide; el.disabled = hide;
    if (hide) { el.value = ""; el.classList.remove("ok", "bad"); const e = wrap.querySelector(".err"); if (e) e.textContent = ""; }
  });
}
function addRow(key, vals = {}) {
  const r = SECTIONS.flatMap(repsOf).find(r => r.key === key);
  const box = $(`[data-rep="${key}"]`), n = box.children.length + 1;
  const d = document.createElement("div"); d.className = "rep";
  d.innerHTML = `<div class="rep-h"><span>${n}</span>${n > r.min ? `<button type="button" class="btn ghost sm danger" data-del>Remove</button>` : ""}</div><div class="grid">${r.fields.map(x => fieldHTML(x, `${key}${n}_`)).join("")}</div>`;
  box.appendChild(d);
  Object.entries(vals).forEach(([k, v]) => { const i = d.querySelector(`[name="${k}"]`); if (i) i.value = v; });
  applyLevel(d);
}

function build() {
  tabs.innerHTML = SECTIONS.map((s, i) => `<button type="button" class="tab" role="tab" data-i="${i}"><span class="n">${i + 1}</span><span>${s.title}</span></button>`).join("");
  form.innerHTML = SECTIONS.map((s, i) => `<section class="panel" data-p="${i}" hidden><h2>${s.title}</h2><p class="hint">${s.hint}</p>
   ${s.review ? `<div id="summary"></div><label class="decl"><input type="checkbox" id="decl" required><span>I declare that the information I have given is true and complete. I understand that false information may attract disciplinary action under the Oyo State Public Service rules.</span></label>`
   : `${groupedFieldsHTML(s.fields)}${s.id === "personal" ? `<div id="personalDocumentUpload"></div>` : ""}${repsOf(s).map(repBlock).join("")}${s.id === "career" ? `<div id="careerDocumentUpload"></div>` : ""}${s.id === "qualifications" ? `<div id="qualificationsDocumentUpload"></div>` : ""}`}</section>`).join("");
  SECTIONS.forEach(s => repsOf(s).forEach(r => { for (let i = 0; i < r.min; i++) addRow(r.key); }));
  window.documentUploaders = {};
  ["personal", "career", "qualifications"].forEach(section => {
    const uploadMount = $("#" + section + "DocumentUpload");
    if (uploadMount && window.DocumentUpload) {
      window.documentUploaders[section] = window.DocumentUpload.mount(uploadMount, { mode: section, onChange: () => { if (cur === SECTIONS.length - 1 && !$("#app").hidden) renderSummary(); } });
    }
  });
}

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function parseMonth(v) {
  v = v.trim().toLowerCase(); if (!v) return 0;
  if (/^\d{1,2}$/.test(v)) { const n = +v; return n >= 1 && n <= 12 ? n : 0; }
  const exact = MONTH_NAMES.findIndex(m => m.toLowerCase() === v); if (exact >= 0) return exact + 1;
  const hits = MONTH_NAMES.filter(m => m.toLowerCase().startsWith(v));
  return hits.length === 1 ? MONTH_NAMES.indexOf(hits[0]) + 1 : 0;
}
function syncDate(id) {
  const day = $(`#${id}Day`), month = $(`#${id}Month`), year = $(`#${id}Year`), hidden = $(`#${id}`);
  if (!day || !month || !year || !hidden) return;
  const dRaw = day.value.trim(), mRaw = month.value.trim(), yRaw = year.value.trim();
  const touched = !!(dRaw || mRaw || yRaw), complete = !!(dRaw && mRaw && yRaw);
  const d = /^\d{1,2}$/.test(dRaw) ? +dRaw : 0, m = parseMonth(mRaw), y = /^\d{4}$/.test(yRaw) ? +yRaw : 0;
  const maxYear = new Date().getFullYear() + 50;
  let iso = "", valid = true;
  if (complete) {
    const dt = new Date(Date.UTC(y, m - 1, d));
    valid = d >= 1 && m >= 1 && y >= 1900 && y <= maxYear && dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
    if (valid && id === "dob") {
      const cutoff = new Date(); cutoff.setFullYear(cutoff.getFullYear() - 18); cutoff.setHours(0,0,0,0);
      if (dt > new Date(Date.UTC(cutoff.getFullYear(), cutoff.getMonth(), cutoff.getDate()))) valid = false;
    }
    if (valid) iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  // Tidy what the officer typed: "5" stays 5, "nov" or "11" becomes November.
  if (d) day.value = String(d);
  if (m) month.value = MONTH_NAMES[m - 1];
  hidden.value = iso;
  year.setCustomValidity((touched && !complete) || (complete && !valid) ? "Enter a valid day, month and year" : "");
  return {touched, complete, valid, iso};
}
function setDateParts(id, iso) {
  const hidden = $(`#${id}`); if (!hidden) return;
  hidden.value = iso || "";
  const [y, m, d] = (iso || "").split("-");
  const setSel = (el, v) => { if (!el) return; if (v && ![...el.options].some(o => o.value === v)) el.add(new Option(v, v)); el.value = v || ""; };
  setSel($(`#${id}Day`), d ? String(+d) : "");
  setSel($(`#${id}Month`), m ? MONTH_NAMES[+m - 1] : "");
  setSel($(`#${id}Year`), y || "");
  syncDate(id);
}

function fillLga(keep) {
  const st = $("#stateOrigin"), lg = $("#lgaOrigin"); if (!st || !lg) return;
  const list = LGAS[st.value] || [];
  lg.innerHTML = `<option value="">${st.value ? "Select LGA" : "Select a state first"}</option>` + list.map(o => `<option>${o}</option>`).join("");
  lg.disabled = !list.length;
  if (keep && list.includes(keep)) lg.value = keep;
}

const addYears = (str, y) => { if (!str) return null; const [Y, M, D] = str.split("-").map(Number); return new Date(Date.UTC(Y + y, M - 1, D)); };
function retireDate() {
  const c = [addYears($("#dob").value, 60), addYears($("#firstApptDate").value, 35)].filter(Boolean).sort((a, b) => a - b)[0];
  return c ? c.toISOString().slice(0, 10) : "";
}
function autoRetire() { const r = $("#expectedRetirement"); if (r && r.dataset.manual !== "1") setDateParts("expectedRetirement", retireDate()); }

function collect() {
  const d = {};
  SECTIONS.forEach(s => s.fields.forEach(x => {
    if (x.t === "checks") d[x.n] = [...form.querySelectorAll(`[name="${x.n}"]:checked`)].map(i => i.value);
    else d[x.n] = ($(`#${x.n}`).value || "").trim();
  }));
  ["postings", "academic", "professional"].forEach(k => {
    d[k] = [...$(`[data-rep="${k}"]`).children].map(row => Object.fromEntries([...row.querySelectorAll("[name]")].map(i => [i.name, i.value.trim()])));
  });
  ["personal", "career", "qualifications"].forEach(section => {
    d[section + "Documents"] = window.documentUploaders?.[section]?.getMetadata() || [];
  });
  return d;
}
function restore(d) {
  SECTIONS.forEach(s => s.fields.forEach(x => {
    if (x.t === "checks") (d[x.n] || []).forEach(v => { const i = form.querySelector(`[name="${x.n}"][value="${v}"]`); if (i) i.checked = true; });
    else if (d[x.n] != null) { if (x.t === "date") setDateParts(x.n, d[x.n]); else $(`#${x.n}`).value = d[x.n]; if (x.n === "stateOrigin") fillLga(d.lgaOrigin); }
  }));
  const rr = $("#expectedRetirement");
  if (rr) { rr.dataset.manual = rr.value && rr.value !== retireDate() ? "1" : ""; autoRetire(); }
  ["postings", "academic", "professional"].forEach(k => {
    if (!(d[k] || []).length) return;
    $(`[data-rep="${k}"]`).innerHTML = "";
    d[k].forEach(v => addRow(k, v));
  });
  paintAll();
}
/* Where the officer is (tab, or the confirmation page) survives a refresh. */
const TAB_KEY = C.DRAFT_KEY + ":tab", DONE_KEY = C.DRAFT_KEY + ":done";
const save = () => { try { localStorage.setItem(C.DRAFT_KEY, JSON.stringify({d: collect(), at: Date.now(), cur})); $("#draftNote").textContent = "Draft saved on this device"; } catch (e) {} };

function show(i) {
  cur = Math.max(0, Math.min(SECTIONS.length - 1, i));
  try { localStorage.setItem(TAB_KEY, String(cur)); } catch (e) {}
  form.querySelectorAll(".panel").forEach(p => p.hidden = +p.dataset.p !== cur);
  tabs.querySelectorAll(".tab").forEach((t, j) => t.setAttribute("aria-selected", j === cur));
  $("#prev").style.visibility = cur ? "visible" : "hidden";
  const last = cur === SECTIONS.length - 1;
  $("#navStep").textContent = `Section ${cur + 1} of ${SECTIONS.length}`;
  $("#next").textContent = last ? "Submit record" : "Next";
  if (last) renderSummary();
  tabs.children[cur].scrollIntoView({inline: "center", block: "nearest"});
  window.scrollTo({top: 0, behavior: "smooth"});
}
/* Mark filled, valid fields green so officers can see what is done. */
function paint(el) {
  if (el && el.disabled) { el.classList.remove("ok", "bad"); return; }
  if (!el || el.id === "decl" || el.type === "file" || el.type === "hidden" || el.closest(".document-uploader")) return;
  if (el.type === "checkbox") { const l = el.closest(".checks label"); if (l) l.classList.toggle("ok", el.checked); return; }
  const wrap = el.closest("[data-date-for]");
  let ok;
  if (wrap) {
    const h = $(`#${wrap.dataset.dateFor}`), parts = [...wrap.querySelectorAll("input:not([type=hidden]),select")];
    ok = !!(h && h.value) && parts.every(i => i.value.trim() && i.checkValidity());
    parts.forEach(i => i.classList.toggle("ok", ok));
  } else {
    ok = !!el.value.trim() && el.checkValidity();
    el.classList.toggle("ok", ok);
  }
  if (ok) el.classList.remove("bad");
}
/* Tick a section tab as soon as every field in it is valid, without waiting for Next to be pressed (silent: no error messages). */
function refreshTabs() {
  SECTIONS.forEach((s, i) => {
    if (s.review) return;
    const p = form.querySelector(`[data-p="${i}"]`);
    if (!p) return;
    const done = [...p.querySelectorAll("input,select,textarea")].every(el => el.id === "decl" || el.checkValidity());
    tabs.children[i].classList.toggle("ok", done);
  });
}
const paintAll = () => { form.querySelectorAll("input,select,textarea").forEach(paint); refreshTabs(); };

function validate(i, report = true) {
  const p = form.querySelector(`[data-p="${i}"]`);
  let first = null;
  p.querySelectorAll("input,select,textarea").forEach(el => {
    if (el.id === "decl") return;
    const bad = !el.checkValidity(); el.classList.toggle("bad", bad); paint(el);
    const e = el.closest(".f")?.querySelector(".err");
    if (e) e.textContent = bad ? (el.validity.valueMissing ? "Required" : el.validity.patternMismatch ? "Check the format" : el.validity.typeMismatch ? "Enter a valid value" : "Value not allowed") : "";
    if (bad && !first) first = el;
  });
  if (first && report) { first.focus(); toast("Complete the highlighted fields", 1); }
  tabs.children[i].classList.toggle("ok", !first);
  return !first;
}
function toast(m, bad) { const t = $("#toast"); t.textContent = m; t.className = "toast show" + (bad ? " bad" : ""); clearTimeout(toast.t); toast.t = setTimeout(() => t.className = "toast", 3200); }

function renderSummary() {
  const d = collect(), esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const fmt = (x, v) => {
    if (x.t === "date" && /^\d{4}-\d{2}-\d{2}$/.test(v)) { const n = +v.slice(8), suf = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1: "st", 2: "nd", 3: "rd"}[n % 10] || "th"); return `${n}${suf} ${MONTH_NAMES[+v.slice(5, 7) - 1]}, ${v.slice(0, 4)}`; }
    if (x.t === "month" && /^\d{4}-\d{2}$/.test(v)) return `${MONTH_NAMES[+v.slice(5) - 1]} ${v.slice(0, 4)}`;
    return v;
  };
  const val = (x, v) => (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) ? '<span class="rv-empty">Not provided</span>' : esc(Array.isArray(v) ? v.join(", ") : fmt(x, v));
  const NAME_FIELDS = ["surname", "firstName", "middleName"];
  const fullName = NAME_FIELDS.map(n => d[n]).filter(Boolean).join(" ");

  /* Passport photograph: the uploader hands back the local preview of the file chosen as "Passport photograph". */
  const photo = window.documentUploaders?.personal?.getPreviewUrl?.("passport") || "";

  let h = `<div class="rv-top">
    <figure class="rv-photo">${photo ? `<img src="${esc(photo)}" alt="Passport photograph">` : `<div class="rv-photo-empty"><b>No photo</b><span>Upload your passport photograph on the Personal Info tab</span></div>`}<figcaption>Passport photograph</figcaption></figure>
    <div class="rv-id"><p class="rv-eyebrow">Officer</p><p class="rv-name">${fullName ? esc(fullName) : '<span class="rv-empty">Name not provided</span>'}</p>
      <p class="rv-meta">${[d.designation, d.mda].filter(Boolean).map(esc).join(" &middot; ")}</p>
      ${d.staffId ? `<p class="rv-meta">Staff ID: ${esc(d.staffId)}</p>` : ""}</div></div>`;

  SECTIONS.forEach((s, si) => {
    if (s.review) return;
    const groups = [];
    s.fields.forEach(x => {
      const g = x.group || "Other details";
      let last = groups[groups.length - 1];
      if (!last || last.name !== g) { last = {name: g, fields: []}; groups.push(last); }
      last.fields.push(x);
    });
    h += `<section class="rv-sec"><div class="rv-head"><h3>${s.title}</h3><button type="button" class="btn ghost sm" data-goto="${si}">Edit</button></div>`;
    groups.forEach(g => {
      h += `<div class="rv-tbl"><table class="rv"><caption>${esc(g.name)}</caption><tbody>`;
      let namesDone = false;
      g.fields.forEach(x => {
        if (s.id === "personal" && NAME_FIELDS.includes(x.n)) {
          if (!namesDone) { namesDone = true; h += `<tr><th scope="row">Full name</th><td class="rv-strong">${val({}, fullName)}</td></tr>`; }
          return;
        }
        h += `<tr><th scope="row">${esc(x.l)}</th><td>${val(x, d[x.n])}</td></tr>`;
      });
      h += `</tbody></table></div>`;
    });
    repsOf(s).forEach(r => {
      const rows = (d[r.key] || []).filter(row => Object.values(row).some(Boolean));
      h += `<div class="rv-tbl"><table class="rv rv-grid"><caption>${esc(r.title.replace(/ \(optional\)$/, ""))}</caption>`;
      if (!rows.length) h += `<tbody><tr><td class="rv-none">None added</td></tr></tbody>`;
      else h += `<thead><tr><th scope="col">#</th>${r.fields.map(x => `<th scope="col">${esc(x.l)}</th>`).join("")}</tr></thead><tbody>${rows.map((row, i) => `<tr><td>${i + 1}</td>${r.fields.map(x => `<td>${r.key === "academic" && ((row.level === SSCE && x.sscHide) || (row.level === NYSC && x.nyscHide) || (row.level !== NYSC && x.nyscOnly)) ? '<span class="rv-empty">Not applicable</span>' : val(x, row[x.n])}</td>`).join("")}</tr>`).join("")}</tbody>`;
      h += `</table></div>`;
    });
    h += `</section>`;
  });
  /* All uploaded documents (Personal, Career, Qualifications) in one table at the end of the review. */
  const kb = n => n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  const docs = ["personal", "career", "qualifications"].flatMap(k => window.documentUploaders?.[k]?.getItems?.() || []);
  h += `<section class="rv-sec"><div class="rv-head"><h3>Uploaded documents</h3></div><div class="rv-tbl"><table class="rv rv-grid rv-docs"><caption>Uploaded documents (${docs.length})</caption>`;
  if (!docs.length) h += `<tbody><tr><td class="rv-none">No documents uploaded</td></tr></tbody>`;
  else h += `<thead><tr><th scope="col">Preview</th><th scope="col">Category</th><th scope="col">File name</th><th scope="col">Size</th></tr></thead><tbody>${docs.map(x => `<tr><td>${x.isPdf ? `<span class="rv-pdf">PDF</span>` : `<img class="rv-thumb" src="${esc(x.url)}" alt="${esc(x.documentName)} preview">`}</td><td>${esc(x.documentName)}</td><td>${esc(x.fileName)}</td><td>${kb(x.size)}</td></tr>`).join("")}</tbody>`;
  h += `</table></div></section>`;
  $("#summary").innerHTML = h;
}

/* ---- Supabase submission: files go to the private "officer-documents" bucket, the record goes through the submit_record() function ---- */
const sbOn = () => !!(C.SUPABASE_URL && C.SUPABASE_KEY);
const MIME_BY_EXT = {pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif", bmp: "image/bmp", tif: "image/tiff", tiff: "image/tiff"};
async function supabaseSubmit(payload) {
  const url = C.SUPABASE_URL.replace(/\/+$/, ""), headers = {apikey: C.SUPABASE_KEY};
  const id = crypto.randomUUID(), documents = [];
  let n = 0;
  for (const section of ["personal", "career", "qualifications"]) {
    for (const item of window.documentUploaders?.[section]?.getFiles() || []) {
      const ext = (item.file.name.split(".").pop() || "").toLowerCase();
      const safe = item.file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(-80) || "file";
      const path = `${id}/${section}-${item.type}-${++n}-${safe}`;
      const res = await fetch(`${url}/storage/v1/object/officer-documents/${path}`, {
        method: "POST", body: item.file,
        headers: {...headers, "Content-Type": item.file.type || MIME_BY_EXT[ext] || "application/octet-stream", "x-upsert": "false"}
      });
      if (!res.ok) throw new Error(`Could not upload ${item.file.name}. Check the file and try again.`);
      documents.push({section, type: item.type, documentName: item.documentName, fileName: item.file.name, mimeType: item.file.type || MIME_BY_EXT[ext] || "", size: item.file.size, path});
    }
  }
  const body = {...payload, id, documents};
  ["personalDocuments", "careerDocuments", "qualificationsDocuments"].forEach(k => delete body[k]);
  const res = await fetch(`${url}/rest/v1/rpc/submit_record`, {method: "POST", headers: {...headers, "Content-Type": "application/json"}, body: JSON.stringify({p: body})});
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.ref) throw new Error(j.message || "Submission failed");
  return j.ref;
}

/* ---- Acknowledgement slip: captured at submission (the uploaded files are wiped right after), kept for this browser tab, rendered on the confirmation page and as a PDF ---- */
const SLIP_KEY = C.DRAFT_KEY + ":slip";
const longDate = d => { const n = d.getDate(), suf = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1: "st", 2: "nd", 3: "rd"}[n % 10] || "th"); return `${n}${suf} ${MONTH_NAMES[d.getMonth()]}, ${d.getFullYear()}`; };
const longStamp = iso => { const d = new Date(iso); if (isNaN(d)) return ""; let h = d.getHours(); const ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return `${longDate(d)}, ${h}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`; };
/* Passport photo as a small 7:9 JPEG (centre-cropped) so it fits the slip and browser storage. */
function passportThumb() {
  const p = (window.documentUploaders?.personal?.getItems?.() || []).find(x => x.type === "passport" && !x.isPdf);
  if (!p) return Promise.resolve("");
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      try {
        const W = 350, H = 450, c = document.createElement("canvas"); c.width = W; c.height = H;
        const g = c.getContext("2d"), r = Math.max(W / img.width, H / img.height), w = img.width * r, h = img.height * r;
        g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
        res(c.toDataURL("image/jpeg", 0.85));
      } catch (e) { res(""); }
    };
    img.onerror = () => res("");
    img.src = p.url;
  });
}
async function makeSlip(d, refNo, at) {
  const docs = ["personal", "career", "qualifications"].flatMap(k => window.documentUploaders?.[k]?.getItems?.() || []).map(x => ({section: x.section, category: x.documentName, file: x.fileName}));
  return {ref: refNo, at, name: ["surname", "firstName", "middleName"].map(n => d[n]).filter(Boolean).join(" "), staffId: d.staffId, fileNo: d.fileNo,
    designation: d.designation, mda: d.mda, gradeLevel: d.gradeLevel, photo: await passportThumb(), docs};
}
const readSlip = () => { try { return JSON.parse(sessionStorage.getItem(SLIP_KEY) || "null"); } catch (e) { return null; } };
function showDone(refNo) {
  $("#app").hidden = true; $("#done").hidden = false; $("#refNo").textContent = refNo;
  const s = readSlip(), esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  $("#slip").innerHTML = s && s.ref === refNo ? `${s.photo ? `<img class="slip-photo" src="${s.photo}" alt="Passport photograph">` : `<div class="slip-nophoto">No passport photograph</div>`}
    <dl><dt>Name</dt><dd class="strong">${esc(s.name)}</dd><dt>Staff ID</dt><dd>${esc(s.staffId)}</dd><dt>Post</dt><dd>${esc(s.designation)}</dd><dt>MDA</dt><dd>${esc(s.mda)}</dd><dt>Submitted</dt><dd>${esc(longStamp(s.at))}</dd><dt>Documents</dt><dd>${s.docs.length} attached</dd></dl>` : "";
  $("#pdf").hidden = !(s && s.ref === refNo);
  window.scrollTo(0, 0);
}
/* jsPDF's built-in fonts cannot draw dotted/accented letters (e.g. Yoruba ọ, ṣ), so the PDF writes them as plain letters; the screen and print versions keep them exactly. */
const pdfText = v => String(v == null ? "" : v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[^\x20-\x7E]/g, "?");
/* What the slip's QR code holds: the live page address with the reference number (e.g. https://your-site.vercel.app/?ref=OYSG%2FICT%2F77025).
   Opened from a local file there is no web address, so it holds the plain reference number instead. */
function slipQrText(ref) {
  return /^https?:$/.test(location.protocol) ? `${location.origin}${location.pathname}?ref=${encodeURIComponent(ref)}` : ref;
}
/* Returns {data, w, h} for the crest, or null. Uses the built-in copy when present; otherwise the image is drawn through a canvas so jsPDF always receives a plain PNG,
   whatever the source file's encoding; the fetch route is the fallback (e.g. if the canvas is blocked). */
async function crestData() {
  if (window.CREST && window.CREST.data) return window.CREST; /* built-in copy (js/crest-data.js): works from file:// and http */
  const src = "assets/crest.png";
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const k = Math.min(1, 512 / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(im, 0, 0, w, h);
    return {data: c.toDataURL("image/png"), w, h};
  } catch (e) {}
  try {
    const res = await fetch(src); if (!res.ok) throw new Error("crest not found");
    const b = await res.blob();
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
    return {data, w: 1, h: 1};
  } catch (e) { return null; }
}
async function downloadPdf() {
  const s = readSlip(), J = window.jspdf && window.jspdf.jsPDF;
  if (!s || !J) { window.print(); return; }
  const doc = new J({unit: "mm", format: "a4"}), W = 210, L = 14, R = 196, CW = R - L;
  const WINE = [109, 31, 46], WINE_D = [74, 18, 32], GOLD = [196, 150, 42], GOLD_L = [226, 184, 77], GREY = [92, 74, 78], LINE = [232, 208, 213], TINT = [249, 240, 242], INK = [28, 18, 22];
  const crest = await crestData(), T = pdfText;
  const label = (t, x, y, col = GREY, size = 7.5) => { doc.setFont("helvetica", "bold"); doc.setFontSize(size); doc.setTextColor(...col); doc.text(T(t).toUpperCase(), x, y, {charSpace: 0.35}); };
  const stampAt = longStamp(s.at).replace(/, (\d+:\d+ [ap]m)$/, " at $1");

  // header band
  doc.setFillColor(...WINE); doc.rect(0, 0, W, 40, "F"); doc.setFillColor(...GOLD); doc.rect(0, 40, W, 1.6, "F");
  let tx = L;
  if (crest) {
    doc.setFillColor(255, 255, 255); doc.setDrawColor(...GOLD); doc.setLineWidth(0.5); doc.roundedRect(L, 9, 22, 22, 4, 4, "FD");
    try {
      const box = 17, sc = Math.min(box / crest.w, box / crest.h), iw = crest.w * sc, ih = crest.h * sc;
      doc.addImage(crest.data, "PNG", L + (22 - iw) / 2, 9 + (22 - ih) / 2, iw, ih);
      tx = L + 28;
    } catch (e) { doc.setFillColor(...WINE); doc.rect(L - 1, 8, 24, 24, "F"); }
  }
  doc.setTextColor(255, 255, 255); doc.setFont("times", "bold"); doc.setFontSize(18); doc.text("Oyo State Public Service", tx, 21);
  label("ICT Officers Record", tx, 28, GOLD_L, 8.5);
  doc.setDrawColor(...GOLD_L); doc.setLineWidth(0.3); doc.roundedRect(130, 17, 66, 9, 4.5, 4.5, "S");
  { const bt = "ACKNOWLEDGEMENT OF SUBMISSION"; doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); label(bt, 163 - (doc.getTextWidth(bt) + bt.length * 0.35) / 2, 22.6, GOLD_L, 6.4); }
  // hero: reference card + photo
  doc.setFillColor(...TINT); doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.roundedRect(L, 50, 134, 44, 1.5, 1.5, "FD");
  doc.setFillColor(...GOLD); doc.rect(L, 50, 1.6, 44, "F");
  label("Reference number", L + 9, 63);
  doc.setTextColor(...WINE); doc.setFont("times", "bold"); doc.setFontSize(31); doc.text(T(s.ref), L + 9, 76);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...GREY); doc.text(T("Submitted " + stampAt), L + 9, 85.5);
  doc.setDrawColor(...LINE); doc.roundedRect(162, 50, 34, 44, 1.5, 1.5, "S");
  if (s.photo) { try { doc.addImage(s.photo, "JPEG", 162.4, 50.4, 33.2, 43.2); } catch (e) {} }
  else { doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...GREY); doc.text(["No passport", "photograph"], 179, 71, {align: "center"}); }

  // officer details grid
  const heading = (t, y, right) => {
    doc.setFont("times", "bold"); doc.setFontSize(14); doc.setTextColor(...WINE); doc.text(t, L, y);
    if (right) { doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...GREY); doc.text(right, R, y, {align: "right"}); }
    doc.setDrawColor(...WINE); doc.setLineWidth(0.5); doc.line(L, y + 2.4, R, y + 2.4);
  };
  heading("Officer details", 106);
  const split = L + CW * 4 / 6;
  const cells = [[{k: "Full name", v: s.name, big: true, w: CW}], [{k: "Staff ID", v: s.staffId, w: split - L}, {k: "File number", v: s.fileNo, w: R - split}],
    [{k: "Present post", v: s.designation, w: split - L}, {k: "Grade level", v: s.gradeLevel ? "GL " + s.gradeLevel : "", w: R - split}],
    [{k: "Ministry / Department / Agency", v: s.mda, w: split - L}, {k: "Documents", v: s.docs.length + " received", w: R - split}]];
  let gy = 112; const gTop = gy;
  doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
  const rowH = cells.map(r => Math.max(...r.map(c => { doc.setFont(c.big ? "times" : "helvetica", "bold"); doc.setFontSize(c.big ? 17 : 10.5); return doc.splitTextToSize(T(c.v) || "-", c.w - 9).length * (c.big ? 7 : 4.8) + 9; })));
  const gH = rowH.reduce((a, b) => a + b, 0);
  doc.roundedRect(L, gTop, CW, gH, 1.5, 1.5, "S");
  cells.forEach((r, i) => {
    let x = L;
    r.forEach((c, j) => {
      label(c.k, x + 4.5, gy + 5.6);
      doc.setFont(c.big ? "times" : "helvetica", "bold"); doc.setFontSize(c.big ? 17 : 10.5); doc.setTextColor(...(c.big ? WINE_D : INK));
      doc.text(doc.splitTextToSize(T(c.v) || "-", c.w - 9), x + 4.5, gy + (c.big ? 12.6 : 11.2));
      x += c.w;
    });
    gy += rowH[i];
    if (i < cells.length - 1) doc.line(L, gy, R, gy);
  });
  doc.line(split, gTop + rowH[0], split, gTop + gH);

  // documents received, two columns
  let y = gTop + gH + 10;
  heading("Documents received", y, s.docs.length + (s.docs.length === 1 ? " file" : " files")); y += 9;
  const groups = [["personal", "Personal"], ["career", "Career"], ["qualifications", "Qualifications"]]
    .map(([k, n]) => ({n, items: s.docs.filter(d => d.section === k)}));
  const other = s.docs.filter(d => !["personal", "career", "qualifications"].includes(d.section));
  if (other.length) groups.push({n: "Other", items: other});
  const colW = (CW - 12) / 3, colX = [L, L + colW + 6, L + 2 * (colW + 6)], colY = [y, y, y];
  const newPage = () => { doc.addPage(); colY[0] = colY[1] = colY[2] = 20; };
  groups.filter(g => g.items.length).forEach(g => {
    let c = colY.indexOf(Math.min(...colY));
    if (colY[c] + 16 > 270) { newPage(); c = 0; }
    let cy = colY[c], x = colX[c];
    label(g.n, x, cy + 3); const tw = doc.getTextWidth(T(g.n).toUpperCase()) + T(g.n).length * 0.35;
    doc.setFillColor(...WINE); doc.roundedRect(x + tw + 3, cy - 0.6, 6.5, 4.6, 2.3, 2.3, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(255, 255, 255); doc.text(String(g.items.length), x + tw + 6.25, cy + 2.6, {align: "center"});
    cy += 8; colY[c] = cy;
    g.items.forEach((d, i) => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
      const cl = doc.splitTextToSize(T(d.category), colW - 7);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
      const fl = doc.splitTextToSize(T(d.file), colW - 7), h = 3.7 * cl.length + 3.2 * fl.length + 3.6;
      if (colY[c] + h > 270) newPage();
      const yy = colY[c], xx = colX[c];
      doc.setFillColor(233, 247, 238); doc.circle(xx + 2.1, yy + 1.3, 2, "F");
      doc.setDrawColor(46, 139, 87); doc.setLineWidth(0.4); doc.lines([[0.9, 0.9], [1.8, -2.1]], xx + 1.2, yy + 1.4, [1, 1], "S");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...INK); doc.text(cl, xx + 6, yy + 2);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...GREY); doc.text(fl, xx + 6, yy + 2 + 3.7 * cl.length);
      const bottom = yy + h - 1.3;
      if (i < g.items.length - 1) { doc.setDrawColor(...LINE); doc.setLineWidth(0.25); doc.setLineDashPattern([0.8, 0.8], 0); doc.line(xx, bottom, xx + colW, bottom); doc.setLineDashPattern([], 0); }
      colY[c] = yy + h;
    });
    colY[c] += 3;
  });
  if (!s.docs.length) { doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...GREY); doc.text("No documents were attached.", L, y + 2); colY[0] = y + 8; }

  // note
  y = Math.max(...colY) + 3;
  const NH = 36;
  if (y > 282 - NH - 4) { doc.addPage(); y = 20; }
  doc.setFillColor(251, 243, 220); doc.setDrawColor(...GOLD); doc.setLineWidth(0.4); doc.roundedRect(L, y, CW, NH, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...WINE_D); doc.text("Keep this slip.", L + 6, y + 8);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...INK);
  const PS = NH - 7, PX = R - 4 - PS, PY = y + 3.5;   // white square on the right holding the QR code
  ["It confirms that your record was received.", "Quote the reference number above for any follow-up or verification.", "You do not need to submit again."]   // one sentence per line
    .flatMap(t => doc.splitTextToSize(t, PX - (L + 6) - 6)).forEach((ln, k) => doc.text(ln, L + 6, y + 14 + k * 4.9));
  doc.setFillColor(255, 255, 255); doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.roundedRect(PX, PY, PS, PS, 1.2, 1.2, "FD");
  try {
    const qr = window.qrcode(0, "M"); qr.addData(slipQrText(T(s.ref))); qr.make();
    const n = qr.getModuleCount(), size = PS - 8, m = size / n, qx = PX + 4, qy = PY + 4;   // 4 mm of white all round is the quiet zone
    doc.setFillColor(0, 0, 0);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!qr.isDark(r, c)) continue;
        let e = c; while (e + 1 < n && qr.isDark(r, e + 1)) e++;   // join a run of dark modules into one bar
        doc.rect(qx + c * m, qy + r * m, (e - c + 1) * m, m + 0.03, "F"); c = e;
      }
    }
  } catch (e) { doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...GREY); doc.text(T(s.ref), PX + PS / 2, PY + PS / 2, {align: "center"}); }

  // footer on every page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p); doc.setFillColor(...GOLD); doc.rect(0, 282, W, 1.2, "F"); doc.setFillColor(...WINE_D); doc.rect(0, 283.2, W, 14, "F");
    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(233, 211, 216);
    doc.text("Oyo State Government - ICT Officers Record", L, 291); doc.text(`Generated ${longDate(new Date())} - Page ${p} of ${pages}`, R, 291, {align: "right"});
  }
  doc.save(`${T(s.ref).replace(/[^A-Za-z0-9-]+/g, "-")}-acknowledgement.pdf`);
}

async function submit() {
  for (let i = 0; i < SECTIONS.length - 1; i++) if (!validate(i, false)) { show(i); validate(i); return; }
  if (!$("#decl").checked) { toast("Tick the declaration to submit", 1); return; }
  const btn = $("#next"); btn.disabled = true; btn.textContent = "Submitting...";
  const payload = {...collect(), submittedAt: new Date().toISOString()};
  // Convert each section's selected documents to base64 only at submission time.
  try {
    if (!sbOn()) for (const section of ["personal", "career", "qualifications"]) {
      const uploader = window.documentUploaders?.[section];
      payload[section + "Files"] = uploader ? await uploader.getFilesAsBase64() : [];
    }
  } catch (err) {
    toast(err.message || "Could not prepare the selected documents.", 1);
    btn.disabled = false; btn.textContent = "Submit record"; return;
  }
  try {
    if (sbOn()) {
      ref = await supabaseSubmit(payload);
    } else if (C.ENDPOINT) {
      const res = await fetch(C.ENDPOINT, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(payload)});
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || "Submission failed");
      ref = j.ref;
    } else {
      // Demo mode stores document details only; it has no file-storage service.
      delete payload.personalFiles; delete payload.careerFiles; delete payload.qualificationsFiles;
      ref = "DEMO-" + Date.now().toString(36).toUpperCase();
      const all = JSON.parse(localStorage.getItem("oyo_ict_demo") || "[]"); all.push({ref, ...payload});
      localStorage.setItem("oyo_ict_demo", JSON.stringify(all));
    }
    let slip = null; try { slip = await makeSlip(payload, ref, payload.submittedAt); } catch (e) {}
    localStorage.removeItem(C.DRAFT_KEY);
    try { localStorage.removeItem(TAB_KEY); sessionStorage.setItem(DONE_KEY, ref); if (slip) sessionStorage.setItem(SLIP_KEY, JSON.stringify(slip)); } catch (e) {}
    Object.values(window.documentUploaders || {}).forEach(u => u.clear());
    showDone(ref);
  } catch (e) {
    toast(/already|Could not upload/.test(String(e.message)) ? e.message : "Could not submit. Check your connection and try again. Your draft is safe.", 1);
    btn.disabled = false; btn.textContent = "Submit record";
  }
}

const navLinks = [...document.querySelectorAll(".navlink")], guide = $("#guide");
const spy = () => {
  if (guide.offsetParent === null) return navLinks.forEach(l => l.classList.remove("on"));
  const atEnd = window.scrollY > 0 && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const g = guide.getBoundingClientRect().top < innerHeight * 0.4 || atEnd;
  navLinks[0].classList.toggle("on", !g); navLinks[1].classList.toggle("on", g);
};
addEventListener("scroll", spy, {passive: true}); addEventListener("resize", spy);
tabs.addEventListener("click", e => { const t = e.target.closest(".tab"); if (t) show(+t.dataset.i); });
$("#prev").onclick = () => show(cur - 1);
$("#next").onclick = () => { if (cur === SECTIONS.length - 1) return submit(); if (validate(cur)) show(cur + 1); };
/* "Start a new record" leaves the confirmation page: it forgets the finished submission and reloads to a blank form at section 1. */
let pdfSaved = false;
$("#pdf").onclick = async () => { await downloadPdf(); pdfSaved = true; };
const newDlg = $("#newDlg");
function startNew() {
  try {
    sessionStorage.removeItem(DONE_KEY); sessionStorage.removeItem(SLIP_KEY);
    localStorage.removeItem(C.DRAFT_KEY); localStorage.removeItem(TAB_KEY);
  } catch (e) {}
  location.replace(location.pathname + location.search);
}
$("#newRecord").onclick = () => {
  if (pdfSaved) return startNew();
  if (newDlg && newDlg.showModal) newDlg.showModal();
  else if (confirm("Start a new record? Your reference number and acknowledgement will not be shown here again, so download the PDF or note the number first.")) startNew();
};
$("#newCancel").onclick = () => newDlg.close();
$("#newConfirm").onclick = startNew;
/* Clicking the dimmed area outside the card closes the dialog (Esc does too); a drag that starts inside the card does not. */
let dlgDown = null;
newDlg.addEventListener("mousedown", e => { dlgDown = e.target; });
newDlg.addEventListener("click", e => { if (e.target === newDlg && dlgDown === newDlg) newDlg.close(); dlgDown = null; });
form.addEventListener("click", e => {
  const g = e.target.closest("[data-goto]"); if (g) { show(+g.dataset.goto); return; }
  const a = e.target.closest("[data-add]"); if (a) { addRow(a.dataset.add); refreshTabs(); save(); }
  if (e.target.matches("[data-del]")) { e.target.closest(".rep").remove(); refreshTabs(); save(); }
});
form.addEventListener("input", e => {
  if (e.target.id === "expectedRetirement") { e.target.dataset.manual = e.target.value ? "1" : ""; autoRetire(); }
  e.target.classList.remove("bad"); paintAll(); clearTimeout(save.t); save.t = setTimeout(save, 600); });
form.addEventListener("change", e => {
  const dateWrap = e.target.closest("[data-date-for]");
  if (dateWrap) {
    const id = dateWrap.dataset.dateFor, result = syncDate(id);
    if (id === "expectedRetirement" && result?.complete) $("#expectedRetirement").dataset.manual = "1";
    if (id === "dob" || id === "firstApptDate") autoRetire();
    e.target.classList.remove("bad"); save();
  }
  if (e.target.id === "stateOrigin") { fillLga(); save(); }
  if (e.target.name === "level" && e.target.closest(".rep")) { applyLevel(e.target.closest(".rep")); save(); }
  paintAll();
});
// Number fields (and NIN / phone) accept digits only; letters are blocked as they are typed or pasted.
form.addEventListener("keydown", e => {
  const el = e.target;
  if (el.tagName === "INPUT" && el.type === "number" && /^[eE+\-.,]$/.test(e.key)) e.preventDefault();
});
form.addEventListener("beforeinput", e => {
  const el = e.target;
  if (el.tagName !== "INPUT" || e.inputType !== "insertText" || !e.data || e.data.length !== 1) return; // multi-character input (autofill, paste) is cleaned afterwards
  if ((el.type === "number" || el.name === "nin") && /\D/.test(e.data)) e.preventDefault();
  else if (el.name === "phone" && /[^\d+]/.test(e.data)) e.preventDefault();
});
function digitsOnly(el) {
  if (el.tagName !== "INPUT") return;
  const re = el.type === "number" || el.name === "nin" ? /\D/g : el.name === "phone" ? /[^\d+]/g : null;
  if (!re) return;
  let v = el.value.replace(re, "");
  if (el.name === "nin") v = v.slice(0, 11);
  if (v !== el.value) el.value = v;
}
form.addEventListener("input", e => digitsOnly(e.target), true);
form.addEventListener("submit", e => e.preventDefault());

build(); fillLga(); spy();
Promise.all(Object.values(window.documentUploaders || {}).map(u => u.ready)).then(() => { if (cur === SECTIONS.length - 1 && !$("#app").hidden) renderSummary(); });
try {
  const doneRef = sessionStorage.getItem(DONE_KEY);
  if (doneRef) { ref = doneRef; showDone(doneRef); }
  else {
    const s = JSON.parse(localStorage.getItem(C.DRAFT_KEY) || "null"), t = parseInt(localStorage.getItem(TAB_KEY), 10);
    if (s) restore(s.d);
    show(Number.isInteger(t) ? t : (s && s.cur) || 0);
    if (s) toast("Your saved draft was restored");
  }
} catch (e) { show(0); }
})();
