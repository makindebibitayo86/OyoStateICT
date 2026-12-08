(() => {
const C = window.CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];
const OYO_LGAS = ["Afijio","Akinyele","Atiba","Atisbo","Egbeda","Ibadan North","Ibadan North-East","Ibadan North-West","Ibadan South-East","Ibadan South-West","Ibarapa Central","Ibarapa East","Ibarapa North","Ido","Irepo","Iseyin","Itesiwaju","Iwajowa","Kajola","Lagelu","Ogbomosho North","Ogbomosho South","Ogo Oluwa","Olorunsogo","Oluyole","Ona Ara","Orelope","Ori Ire","Oyo East","Oyo West","Saki East","Saki West","Surulere"];
const LGAS = {"Abia":["Aba North","Aba South","Arochukwu","Bende","Ikwuano","Isiala Ngwa North","Isiala Ngwa South","Isuikwuato","Obi Ngwa","Ohafia","Osisioma","Ugwunagbo","Ukwa East","Ukwa West","Umuahia North","Umuahia South","Umu Nneochi"],"Adamawa":["Demsa","Fufure","Ganye","Gayuk","Gombi","Grie","Hong","Jada","Lamurde","Madagali","Maiha","Mayo Belwa","Michika","Mubi North","Mubi South","Numan","Shelleng","Song","Toungo","Yola North","Yola South"],"Akwa Ibom":["Abak","Eastern Obolo","Eket","Esit Eket","Essien Udim","Etim Ekpo","Etinan","Ibeno","Ibesikpo Asutan","Ibiono-Ibom","Ika","Ikono","Ikot Abasi","Ikot Ekpene","Ini","Itu","Mbo","Mkpat-Enin","Nsit-Atai","Nsit-Ibom","Nsit-Ubium","Obot Akara","Okobo","Onna","Oron","Oruk Anam","Udung-Uko","Ukanafun","Uruan","Urue-Offong/Oruko","Uyo"],"Anambra":["Aguata","Anambra East","Anambra West","Anaocha","Awka North","Awka South","Ayamelum","Dunukofia","Ekwusigo","Idemili North","Idemili South","Ihiala","Njikoka","Nnewi North","Nnewi South","Ogbaru","Onitsha North","Onitsha South","Orumba North","Orumba South","Oyi"],"Bauchi":["Alkaleri","Bauchi","Bogoro","Damban","Darazo","Dass","Gamawa","Ganjuwa","Giade","Itas/Gadau","Jama'are","Katagum","Kirfi","Misau","Ningi","Shira","Tafawa Balewa","Toro","Warji","Zaki"],"Bayelsa":["Brass","Ekeremor","Kolokuma/Opokuma","Nembe","Ogbia","Sagbama","Southern Ijaw","Yenagoa"],"Benue":["Ado","Agatu","Apa","Buruku","Gboko","Guma","Gwer East","Gwer West","Katsina-Ala","Konshisha","Kwande","Logo","Makurdi","Obi","Ogbadibo","Ohimini","Oju","Okpokwu","Otukpo","Tarka","Ukum","Ushongo","Vandeikya"],"Borno":["Abadam","Askira/Uba","Bama","Bayo","Biu","Chibok","Damboa","Dikwa","Gubio","Guzamala","Gwoza","Hawul","Jere","Kaga","Kala/Balge","Konduga","Kukawa","Kwaya Kusar","Mafa","Magumeri","Maiduguri","Marte","Mobbar","Monguno","Ngala","Nganzai","Shani"],"Cross River":["Abi","Akamkpa","Akpabuyo","Bakassi","Bekwarra","Biase","Boki","Calabar Municipal","Calabar South","Etung","Ikom","Obanliku","Obubra","Obudu","Odukpani","Ogoja","Yakuur","Yala"],"Delta":["Aniocha North","Aniocha South","Bomadi","Burutu","Ethiope East","Ethiope West","Ika North East","Ika South","Isoko North","Isoko South","Ndokwa East","Ndokwa West","Okpe","Oshimili North","Oshimili South","Patani","Sapele","Udu","Ughelli North","Ughelli South","Ukwuani","Uvwie","Warri North","Warri South","Warri South West"],"Ebonyi":["Abakaliki","Afikpo North","Afikpo South","Ebonyi","Ezza North","Ezza South","Ikwo","Ishielu","Ivo","Izzi","Ohaozara","Ohaukwu","Onicha"],"Edo":["Akoko-Edo","Egor","Esan Central","Esan North-East","Esan South-East","Esan West","Etsako Central","Etsako East","Etsako West","Igueben","Ikpoba Okha","Oredo","Orhionmwon","Ovia North-East","Ovia South-West","Owan East","Owan West","Uhunmwonde"],"Ekiti":["Ado Ekiti","Efon","Ekiti East","Ekiti South-West","Ekiti West","Emure","Gbonyin","Ido-Osi","Ijero","Ikere","Ikole","Ilejemeje","Irepodun/Ifelodun","Ise/Orun","Moba","Oye"],"Enugu":["Aninri","Awgu","Enugu East","Enugu North","Enugu South","Ezeagu","Igbo Etiti","Igbo Eze North","Igbo Eze South","Isi Uzo","Nkanu East","Nkanu West","Nsukka","Oji River","Udenu","Udi","Uzo Uwani"],"FCT":["Abaji","Bwari","Gwagwalada","Kuje","Kwali","Municipal Area Council"],"Gombe":["Akko","Balanga","Billiri","Dukku","Funakaye","Gombe","Kaltungo","Kwami","Nafada","Shongom","Yamaltu/Deba"],"Imo":["Aboh Mbaise","Ahiazu Mbaise","Ehime Mbano","Ezinihitte Mbaise","Ideato North","Ideato South","Ihitte/Uboma","Ikeduru","Isiala Mbano","Isu","Mbaitoli","Ngor Okpala","Njaba","Nkwerre","Nwangele","Obowo","Oguta","Ohaji/Egbema","Okigwe","Onuimo","Orlu","Orsu","Oru East","Oru West","Owerri Municipal","Owerri North","Owerri West"],"Jigawa":["Auyo","Babura","Biriniwa","Birnin Kudu","Buji","Dutse","Gagarawa","Garki","Gumel","Guri","Gwaram","Gwiwa","Hadejia","Jahun","Kafin Hausa","Kaugama","Kazaure","Kiri Kasama","Kiyawa","Maigatari","Malam Madori","Miga","Ringim","Roni","Sule Tankarkar","Taura","Yankwashi"],"Kaduna":["Birnin Gwari","Chikun","Giwa","Igabi","Ikara","Jaba","Jema'a","Kachia","Kaduna North","Kaduna South","Kagarko","Kajuru","Kaura","Kauru","Kubau","Kudan","Lere","Makarfi","Sabon Gari","Sanga","Soba","Zangon Kataf","Zaria"],"Kano":["Ajingi","Albasu","Bagwai","Bebeji","Bichi","Bunkure","Dala","Dambatta","Dawakin Kudu","Dawakin Tofa","Doguwa","Fagge","Gabasawa","Garko","Garun Mallam","Gaya","Gezawa","Gwale","Gwarzo","Kabo","Kano Municipal","Karaye","Kibiya","Kiru","Kumbotso","Kunchi","Kura","Madobi","Makoda","Minjibir","Nasarawa","Rano","Rimin Gado","Rogo","Shanono","Sumaila","Takai","Tarauni","Tofa","Tsanyawa","Tudun Wada","Ungogo","Warawa","Wudil"],"Katsina":["Bakori","Batagarawa","Batsari","Baure","Bindawa","Charanchi","Dandume","Danja","Dan Musa","Daura","Dutsi","Dutsin Ma","Faskari","Funtua","Ingawa","Jibia","Kafur","Kaita","Kankara","Kankia","Katsina","Kurfi","Kusada","Mai'Adua","Malumfashi","Mani","Mashi","Matazu","Musawa","Rimi","Sabuwa","Safana","Sandamu","Zango"],"Kebbi":["Aleiro","Arewa Dandi","Argungu","Augie","Bagudo","Birnin Kebbi","Bunza","Dandi","Fakai","Gwandu","Jega","Kalgo","Koko/Besse","Maiyama","Ngaski","Sakaba","Shanga","Suru","Wasagu/Danko","Yauri","Zuru"],"Kogi":["Adavi","Ajaokuta","Ankpa","Bassa","Dekina","Ibaji","Idah","Igalamela-Odolu","Ijumu","Kabba/Bunu","Kogi","Lokoja","Mopa-Muro","Ofu","Ogori/Magongo","Okehi","Okene","Olamaboro","Omala","Yagba East","Yagba West"],"Kwara":["Asa","Baruten","Edu","Ekiti","Ifelodun","Ilorin East","Ilorin South","Ilorin West","Irepodun","Isin","Kaiama","Moro","Offa","Oke Ero","Oyun","Pategi"],"Lagos":["Agege","Ajeromi-Ifelodun","Alimosho","Amuwo-Odofin","Apapa","Badagry","Epe","Eti-Osa","Ibeju-Lekki","Ifako-Ijaiye","Ikeja","Ikorodu","Kosofe","Lagos Island","Lagos Mainland","Mushin","Ojo","Oshodi-Isolo","Shomolu","Surulere"],"Nasarawa":["Akwanga","Awe","Doma","Karu","Keana","Keffi","Kokona","Lafia","Nasarawa","Nasarawa Egon","Obi","Toto","Wamba"],"Niger":["Agaie","Agwara","Bida","Borgu","Bosso","Chanchaga","Edati","Gbako","Gurara","Katcha","Kontagora","Lapai","Lavun","Magama","Mariga","Mashegu","Mokwa","Moya","Paikoro","Rafi","Rijau","Shiroro","Suleja","Tafa","Wushishi"],"Ogun":["Abeokuta North","Abeokuta South","Ado-Odo/Ota","Egbado North","Egbado South","Ewekoro","Ifo","Ijebu East","Ijebu North","Ijebu North East","Ijebu Ode","Ikenne","Imeko Afon","Ipokia","Obafemi Owode","Odeda","Odogbolu","Ogun Waterside","Remo North","Shagamu"],"Ondo":["Akoko North-East","Akoko North-West","Akoko South-East","Akoko South-West","Akure North","Akure South","Ese Odo","Idanre","Ifedore","Ilaje","Ile Oluji/Okeigbo","Irele","Odigbo","Okitipupa","Ondo East","Ondo West","Ose","Owo"],"Osun":["Atakunmosa East","Atakunmosa West","Aiyedaade","Aiyedire","Boluwaduro","Boripe","Ede North","Ede South","Egbedore","Ejigbo","Ife Central","Ife East","Ife North","Ife South","Ifedayo","Ifelodun","Ila","Ilesa East","Ilesa West","Irepodun","Irewole","Isokan","Iwo","Obokun","Odo Otin","Ola Oluwa","Olorunda","Oriade","Orolu","Osogbo"],"Oyo":OYO_LGAS,"Plateau":["Barkin Ladi","Bassa","Bokkos","Jos East","Jos North","Jos South","Kanam","Kanke","Langtang North","Langtang South","Mangu","Mikang","Pankshin","Qua'an Pan","Riyom","Shendam","Wase"],"Rivers":["Abua/Odual","Ahoada East","Ahoada West","Akuku-Toru","Andoni","Asari-Toru","Bonny","Degema","Eleme","Emohua","Etche","Gokana","Ikwerre","Khana","Obio/Akpor","Ogba/Egbema/Ndoni","Ogu/Bolo","Okrika","Omuma","Opobo/Nkoro","Oyigbo","Port Harcourt","Tai"],"Sokoto":["Binji","Bodinga","Dange Shuni","Gada","Goronyo","Gudu","Gwadabawa","Illela","Isa","Kebbe","Kware","Rabah","Sabon Birni","Shagari","Silame","Sokoto North","Sokoto South","Tambuwal","Tangaza","Tureta","Wamako","Wurno","Yabo"],"Taraba":["Ardo Kola","Bali","Donga","Gashaka","Gassol","Ibi","Jalingo","Karim Lamido","Kurmi","Lau","Sardauna","Takum","Ussa","Wukari","Yorro","Zing"],"Yobe":["Bade","Bursari","Damaturu","Fika","Fune","Geidam","Gujba","Gulani","Jakusko","Karasuwa","Machina","Nangere","Nguru","Potiskum","Tarmuwa","Yunusari","Yusufari"],"Zamfara":["Anka","Bakura","Birnin Magaji/Kiyaw","Bukkuyum","Bungudu","Gummi","Gusau","Kaura Namoda","Maradun","Maru","Shinkafi","Talata Mafara","Tsafe","Zurmi"]};
const GL = Array.from({length: 17}, (_, i) => String(i + 1));
const R = true;
const f = (n, l, t = "text", o = {}) => ({n, l, t, ...o});

const SECTIONS = [
 {id: "personal", title: "Personal Info", hint: "Complete your identity, origin and contact details. Enter your name exactly as it appears on your official records.", fields: [
  f("surname","Surname","text",{req:R,third:R,group:"Name and identity"}), f("firstName","First name","text",{req:R,third:R,group:"Name and identity"}), f("middleName","Middle name","text",{third:R,group:"Name and identity"}),
  f("gender","Gender","select",{req:R,opts:["Male","Female"],group:"Birth and origin"}),
  f("dob","Date of birth","date",{req:R,age:18,group:"Birth and origin"}),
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
  f("presentApptDate","Date of present post / appointment","date",{req:R,group:"Appointment and service dates"}),
  f("confirmDate","Date of confirmation of appointment","date",{group:"Appointment and service dates"}),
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
   f("level","Qualification","select",{req:R,opts:["SSCE / WAEC / NECO","OND","NCE","HND","B.Sc / B.Tech / B.Eng","PGD","M.Sc / M.Tech / M.Eng","MBA / MPA","PhD","Other"]}),
   f("course","Course / Discipline","text",{req:R}), f("institution","Institution","text",{req:R}),
   f("year","Year obtained","number",{req:R,min:1960,max:2100}),
   f("grade","Grade / Class","text",{ph:"e.g. Second Class Upper"})]},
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
    const year = new Date().getFullYear();
    const days = Array.from({length:31},(_,i)=>`<option value="${String(i+1).padStart(2,"0")}">${i+1}</option>`).join("");
    const monthOpts = months.map((m,i)=>`<option value="${String(i+1).padStart(2,"0")}">${m}</option>`).join("");
    const years = Array.from({length:year+50-(year-100)+1},(_,i)=>year+50-i).map(y=>`<option value="${y}">${y}</option>`).join("");
    el = `<div class="date-parts" data-date-for="${id}"><select id="${id}Day" aria-label="${x.l} day" ${req}><option value="">Day</option>${days}</select><select id="${id}Month" aria-label="${x.l} month" ${req}><option value="">Month</option>${monthOpts}</select><select id="${id}Year" aria-label="${x.l} year" ${req}><option value="">Year</option>${years}</select><input type="hidden" id="${id}" name="${x.n}"></div>`;
  } else {
    const at = [x.pattern && `pattern="${x.pattern}"`, x.ph && `placeholder="${x.ph}"`, x.min != null && `min="${x.min}"`, x.max != null && `max="${x.max}"`,
      x.age && `max="${new Date(Date.now() - x.age * 31557600000).toISOString().slice(0, 10)}"`].filter(Boolean).join(" ");
    el = `<input id="${id}" name="${x.n}" type="${x.t}" ${at} ${req}>`;
  }
  return `<div class="f${x.full ? " full" : ""}${x.third ? " third" : ""}${x.rowPair ? " row-pair" : ""}">${lab}${el}${x.hint ? `<small class="note" style="text-align:left">${x.hint}</small>` : ""}<span class="err"></span></div>`;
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
function addRow(key, vals = {}) {
  const r = SECTIONS.flatMap(repsOf).find(r => r.key === key);
  const box = $(`[data-rep="${key}"]`), n = box.children.length + 1;
  const d = document.createElement("div"); d.className = "rep";
  d.innerHTML = `<div class="rep-h"><span>${n}</span>${n > r.min ? `<button type="button" class="btn ghost sm danger" data-del>Remove</button>` : ""}</div><div class="grid">${r.fields.map(x => fieldHTML(x, `${key}${n}_`)).join("")}</div>`;
  box.appendChild(d);
  Object.entries(vals).forEach(([k, v]) => { const i = d.querySelector(`[name="${k}"]`); if (i) i.value = v; });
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
      window.documentUploaders[section] = window.DocumentUpload.mount(uploadMount, { mode: section });
    }
  });
}

function syncDate(id) {
  const day = $(`#${id}Day`), month = $(`#${id}Month`), year = $(`#${id}Year`), hidden = $(`#${id}`);
  if (!day || !month || !year || !hidden) return;
  const touched = !!(day.value || month.value || year.value);
  const complete = !!(day.value && month.value && year.value);
  let iso = "", valid = true;
  if (complete) {
    const y = Number(year.value), m = Number(month.value), d = Number(day.value);
    const dt = new Date(Date.UTC(y, m - 1, d));
    valid = dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
    if (valid && id === "dob") {
      const cutoff = new Date(); cutoff.setFullYear(cutoff.getFullYear() - 18); cutoff.setHours(0,0,0,0);
      if (dt > new Date(Date.UTC(cutoff.getFullYear(), cutoff.getMonth(), cutoff.getDate()))) valid = false;
    }
    if (valid) iso = `${year.value}-${month.value}-${day.value}`;
  }
  hidden.value = iso;
  const yearControl = year;
  yearControl.setCustomValidity((touched && !complete) || (complete && !valid) ? "Enter a valid day, month and year" : "");
  return {touched, complete, valid, iso};
}
function setDateParts(id, iso) {
  const hidden = $(`#${id}`); if (!hidden) return;
  hidden.value = iso || "";
  const [y,m,d] = (iso || "").split("-");
  if ($(`#${id}Day`)) $(`#${id}Day`).value = d || "";
  if ($(`#${id}Month`)) $(`#${id}Month`).value = m || "";
  if ($(`#${id}Year`)) $(`#${id}Year`).value = y || "";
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
}
const save = () => { try { localStorage.setItem(C.DRAFT_KEY, JSON.stringify({d: collect(), at: Date.now(), cur})); $("#draftNote").textContent = "Draft saved on this device"; } catch (e) {} };

function show(i) {
  cur = Math.max(0, Math.min(SECTIONS.length - 1, i));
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
function validate(i, report = true) {
  const p = form.querySelector(`[data-p="${i}"]`);
  let first = null;
  p.querySelectorAll("input,select,textarea").forEach(el => {
    if (el.id === "decl") return;
    const bad = !el.checkValidity(); el.classList.toggle("bad", bad);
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
  const d = collect(), esc = s => String(s).replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[c]));
  let h = '<dl class="sum">';
  SECTIONS.filter(s => !s.review).forEach(s => {
    h += `<h3>${s.title}</h3>`;
    s.fields.forEach(x => { const v = Array.isArray(d[x.n]) ? d[x.n].join(", ") : d[x.n]; if (v) h += `<dt>${x.l}</dt><dd>${esc(v)}</dd>`; });
    repsOf(s).forEach(r => (d[r.key] || []).forEach((row, i) => {
      const v = Object.values(row).filter(Boolean).join(" | "); if (v) h += `<dt>${r.title} ${i + 1}</dt><dd>${esc(v)}</dd>`;
    }));
    const docs = d[s.id + "Documents"] || [];
    docs.forEach(doc => {
      h += `<dt>${s.title} document</dt><dd>${esc(doc.documentName)} — ${esc(doc.fileName)}</dd>`;
    });
  });
  $("#summary").innerHTML = h + "</dl>";
}

async function submit() {
  for (let i = 0; i < SECTIONS.length - 1; i++) if (!validate(i, false)) { show(i); validate(i); return; }
  if (!$("#decl").checked) { toast("Tick the declaration to submit", 1); return; }
  const btn = $("#next"); btn.disabled = true; btn.textContent = "Submitting...";
  const payload = {...collect(), submittedAt: new Date().toISOString()};
  // Convert each section's selected documents to base64 only at submission time.
  try {
    for (const section of ["personal", "career", "qualifications"]) {
      const uploader = window.documentUploaders?.[section];
      payload[section + "Files"] = uploader ? await uploader.getFilesAsBase64() : [];
    }
  } catch (err) {
    toast(err.message || "Could not prepare the selected documents.", 1);
    btn.disabled = false; btn.textContent = "Submit record"; return;
  }
  try {
    if (C.ENDPOINT) {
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
    localStorage.removeItem(C.DRAFT_KEY);
    $("#app").hidden = true; $("#done").hidden = false; $("#refNo").textContent = ref; window.scrollTo(0, 0);
  } catch (e) {
    toast(String(e.message).includes("already") ? e.message : "Could not submit. Check your connection and try again. Your draft is safe.", 1);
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
$("#print").onclick = () => window.print();
form.addEventListener("click", e => {
  const a = e.target.closest("[data-add]"); if (a) { addRow(a.dataset.add); save(); }
  if (e.target.matches("[data-del]")) { e.target.closest(".rep").remove(); save(); }
});
form.addEventListener("input", e => {
  if (e.target.id === "expectedRetirement") { e.target.dataset.manual = e.target.value ? "1" : ""; autoRetire(); }
  e.target.classList.remove("bad"); clearTimeout(save.t); save.t = setTimeout(save, 600); });
form.addEventListener("change", e => {
  const dateWrap = e.target.closest("[data-date-for]");
  if (dateWrap) {
    const id = dateWrap.dataset.dateFor, result = syncDate(id);
    if (id === "expectedRetirement" && result?.complete) $("#expectedRetirement").dataset.manual = "1";
    if (id === "dob" || id === "firstApptDate") autoRetire();
    e.target.classList.remove("bad"); save();
  }
  if (e.target.id === "stateOrigin") { fillLga(); save(); }
});
form.addEventListener("submit", e => e.preventDefault());

build(); fillLga(); spy();
try { const s = JSON.parse(localStorage.getItem(C.DRAFT_KEY) || "null"); if (s) { restore(s.d); show(s.cur || 0); toast("Your saved draft was restored"); } else show(0); } catch (e) { show(0); }
})();
