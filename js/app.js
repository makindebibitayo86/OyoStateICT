(() => {
const C = window.CONFIG;
const $ = (s, r = document) => r.querySelector(s);
/* Career supporting documents uploader: switched off on purpose. Set to true to show it again (nothing else needs changing). */
const CAREER_UPLOAD = true;
/* Qualification documents uploader: one required merged PDF (academic and professional certificates), like Career Info. Set to false to hide it. */
const QUALIFICATION_UPLOAD = true;
/* Grade / Class choices follow the qualification level. Not applicable is always last. */
const NA_GRADE = "Not applicable";
const GRADES_DEGREE = ["First Class", "Second Class Upper (2:1)", "Second Class Lower (2:2)", "Third Class", "Pass"];
const GRADES_DIPLOMA = ["Distinction", "Upper Credit", "Lower Credit", "Pass"];
const GRADES_NCE = ["Distinction", "Credit", "Merit", "Pass"];
const GRADES_POST = ["Distinction", "Merit / Credit", "Pass"];
const GRADES_BY_LEVEL = {"OND": GRADES_DIPLOMA, "HND": GRADES_DIPLOMA, "PGD": GRADES_DIPLOMA, "NCE": GRADES_NCE, "B.Sc / B.Tech / B.Eng": GRADES_DEGREE,
  "M.Sc / M.Tech / M.Eng / MCS": GRADES_POST, "PhD": []};
const GRADES_ALL = [...new Set([...GRADES_DEGREE, ...GRADES_DIPLOMA, ...GRADES_NCE, ...GRADES_POST])];
const gradeOptions = level => [...(GRADES_BY_LEVEL[level] || GRADES_ALL), NA_GRADE];
/* Older drafts held a typed grade ("2nd class upper", "Distinction"): map it to the nearest choice, or leave it blank. */
function normGrade(v) {
  const t = String(v || "").toLowerCase();
  if (!t.trim()) return "";
  if (/not applicable|^n\/?a$/.test(t)) return NA_GRADE;
  if (/first|1st|\b1:1\b/.test(t)) return "First Class";
  if (/upper|2:1|2\.1|2i\b|\b2-1/.test(t)) return /credit/.test(t) ? "Upper Credit" : "Second Class Upper (2:1)";
  if (/lower|2:2|2\.2|2ii|\b2-2/.test(t)) return /credit/.test(t) ? "Lower Credit" : "Second Class Lower (2:2)";
  if (/third|3rd/.test(t)) return "Third Class";
  if (/distinction/.test(t)) return "Distinction";
  if (/merit/.test(t)) return /credit/.test(t) ? "Merit / Credit" : "Merit";
  if (/credit/.test(t)) return "Credit";
  if (/pass/.test(t)) return "Pass";
  return "";
}
const STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];
const OYO_LGAS = ["Afijio","Akinyele","Atiba","Atisbo","Egbeda","Ibadan North","Ibadan North-East","Ibadan North-West","Ibadan South-East","Ibadan South-West","Ibarapa Central","Ibarapa East","Ibarapa North","Ido","Irepo","Iseyin","Itesiwaju","Iwajowa","Kajola","Lagelu","Ogbomosho North","Ogbomosho South","Ogo Oluwa","Olorunsogo","Oluyole","Ona Ara","Orelope","Ori Ire","Oyo East","Oyo West","Saki East","Saki West","Surulere"];
const LGAS = {"Abia":["Aba North","Aba South","Arochukwu","Bende","Ikwuano","Isiala Ngwa North","Isiala Ngwa South","Isuikwuato","Obi Ngwa","Ohafia","Osisioma","Ugwunagbo","Ukwa East","Ukwa West","Umuahia North","Umuahia South","Umu Nneochi"],"Adamawa":["Demsa","Fufure","Ganye","Gayuk","Gombi","Grie","Hong","Jada","Lamurde","Madagali","Maiha","Mayo Belwa","Michika","Mubi North","Mubi South","Numan","Shelleng","Song","Toungo","Yola North","Yola South"],"Akwa Ibom":["Abak","Eastern Obolo","Eket","Esit Eket","Essien Udim","Etim Ekpo","Etinan","Ibeno","Ibesikpo Asutan","Ibiono-Ibom","Ika","Ikono","Ikot Abasi","Ikot Ekpene","Ini","Itu","Mbo","Mkpat-Enin","Nsit-Atai","Nsit-Ibom","Nsit-Ubium","Obot Akara","Okobo","Onna","Oron","Oruk Anam","Udung-Uko","Ukanafun","Uruan","Urue-Offong/Oruko","Uyo"],"Anambra":["Aguata","Anambra East","Anambra West","Anaocha","Awka North","Awka South","Ayamelum","Dunukofia","Ekwusigo","Idemili North","Idemili South","Ihiala","Njikoka","Nnewi North","Nnewi South","Ogbaru","Onitsha North","Onitsha South","Orumba North","Orumba South","Oyi"],"Bauchi":["Alkaleri","Bauchi","Bogoro","Damban","Darazo","Dass","Gamawa","Ganjuwa","Giade","Itas/Gadau","Jama'are","Katagum","Kirfi","Misau","Ningi","Shira","Tafawa Balewa","Toro","Warji","Zaki"],"Bayelsa":["Brass","Ekeremor","Kolokuma/Opokuma","Nembe","Ogbia","Sagbama","Southern Ijaw","Yenagoa"],"Benue":["Ado","Agatu","Apa","Buruku","Gboko","Guma","Gwer East","Gwer West","Katsina-Ala","Konshisha","Kwande","Logo","Makurdi","Obi","Ogbadibo","Ohimini","Oju","Okpokwu","Otukpo","Tarka","Ukum","Ushongo","Vandeikya"],"Borno":["Abadam","Askira/Uba","Bama","Bayo","Biu","Chibok","Damboa","Dikwa","Gubio","Guzamala","Gwoza","Hawul","Jere","Kaga","Kala/Balge","Konduga","Kukawa","Kwaya Kusar","Mafa","Magumeri","Maiduguri","Marte","Mobbar","Monguno","Ngala","Nganzai","Shani"],"Cross River":["Abi","Akamkpa","Akpabuyo","Bakassi","Bekwarra","Biase","Boki","Calabar Municipal","Calabar South","Etung","Ikom","Obanliku","Obubra","Obudu","Odukpani","Ogoja","Yakuur","Yala"],"Delta":["Aniocha North","Aniocha South","Bomadi","Burutu","Ethiope East","Ethiope West","Ika North East","Ika South","Isoko North","Isoko South","Ndokwa East","Ndokwa West","Okpe","Oshimili North","Oshimili South","Patani","Sapele","Udu","Ughelli North","Ughelli South","Ukwuani","Uvwie","Warri North","Warri South","Warri South West"],"Ebonyi":["Abakaliki","Afikpo North","Afikpo South","Ebonyi","Ezza North","Ezza South","Ikwo","Ishielu","Ivo","Izzi","Ohaozara","Ohaukwu","Onicha"],"Edo":["Akoko-Edo","Egor","Esan Central","Esan North-East","Esan South-East","Esan West","Etsako Central","Etsako East","Etsako West","Igueben","Ikpoba Okha","Oredo","Orhionmwon","Ovia North-East","Ovia South-West","Owan East","Owan West","Uhunmwonde"],"Ekiti":["Ado Ekiti","Efon","Ekiti East","Ekiti South-West","Ekiti West","Emure","Gbonyin","Ido-Osi","Ijero","Ikere","Ikole","Ilejemeje","Irepodun/Ifelodun","Ise/Orun","Moba","Oye"],"Enugu":["Aninri","Awgu","Enugu East","Enugu North","Enugu South","Ezeagu","Igbo Etiti","Igbo Eze North","Igbo Eze South","Isi Uzo","Nkanu East","Nkanu West","Nsukka","Oji River","Udenu","Udi","Uzo Uwani"],"FCT":["Abaji","Bwari","Gwagwalada","Kuje","Kwali","Municipal Area Council"],"Gombe":["Akko","Balanga","Billiri","Dukku","Funakaye","Gombe","Kaltungo","Kwami","Nafada","Shongom","Yamaltu/Deba"],"Imo":["Aboh Mbaise","Ahiazu Mbaise","Ehime Mbano","Ezinihitte Mbaise","Ideato North","Ideato South","Ihitte/Uboma","Ikeduru","Isiala Mbano","Isu","Mbaitoli","Ngor Okpala","Njaba","Nkwerre","Nwangele","Obowo","Oguta","Ohaji/Egbema","Okigwe","Onuimo","Orlu","Orsu","Oru East","Oru West","Owerri Municipal","Owerri North","Owerri West"],"Jigawa":["Auyo","Babura","Biriniwa","Birnin Kudu","Buji","Dutse","Gagarawa","Garki","Gumel","Guri","Gwaram","Gwiwa","Hadejia","Jahun","Kafin Hausa","Kaugama","Kazaure","Kiri Kasama","Kiyawa","Maigatari","Malam Madori","Miga","Ringim","Roni","Sule Tankarkar","Taura","Yankwashi"],"Kaduna":["Birnin Gwari","Chikun","Giwa","Igabi","Ikara","Jaba","Jema'a","Kachia","Kaduna North","Kaduna South","Kagarko","Kajuru","Kaura","Kauru","Kubau","Kudan","Lere","Makarfi","Sabon Gari","Sanga","Soba","Zangon Kataf","Zaria"],"Kano":["Ajingi","Albasu","Bagwai","Bebeji","Bichi","Bunkure","Dala","Dambatta","Dawakin Kudu","Dawakin Tofa","Doguwa","Fagge","Gabasawa","Garko","Garun Mallam","Gaya","Gezawa","Gwale","Gwarzo","Kabo","Kano Municipal","Karaye","Kibiya","Kiru","Kumbotso","Kunchi","Kura","Madobi","Makoda","Minjibir","Nasarawa","Rano","Rimin Gado","Rogo","Shanono","Sumaila","Takai","Tarauni","Tofa","Tsanyawa","Tudun Wada","Ungogo","Warawa","Wudil"],"Katsina":["Bakori","Batagarawa","Batsari","Baure","Bindawa","Charanchi","Dandume","Danja","Dan Musa","Daura","Dutsi","Dutsin Ma","Faskari","Funtua","Ingawa","Jibia","Kafur","Kaita","Kankara","Kankia","Katsina","Kurfi","Kusada","Mai'Adua","Malumfashi","Mani","Mashi","Matazu","Musawa","Rimi","Sabuwa","Safana","Sandamu","Zango"],"Kebbi":["Aleiro","Arewa Dandi","Argungu","Augie","Bagudo","Birnin Kebbi","Bunza","Dandi","Fakai","Gwandu","Jega","Kalgo","Koko/Besse","Maiyama","Ngaski","Sakaba","Shanga","Suru","Wasagu/Danko","Yauri","Zuru"],"Kogi":["Adavi","Ajaokuta","Ankpa","Bassa","Dekina","Ibaji","Idah","Igalamela-Odolu","Ijumu","Kabba/Bunu","Kogi","Lokoja","Mopa-Muro","Ofu","Ogori/Magongo","Okehi","Okene","Olamaboro","Omala","Yagba East","Yagba West"],"Kwara":["Asa","Baruten","Edu","Ekiti","Ifelodun","Ilorin East","Ilorin South","Ilorin West","Irepodun","Isin","Kaiama","Moro","Offa","Oke Ero","Oyun","Pategi"],"Lagos":["Agege","Ajeromi-Ifelodun","Alimosho","Amuwo-Odofin","Apapa","Badagry","Epe","Eti-Osa","Ibeju-Lekki","Ifako-Ijaiye","Ikeja","Ikorodu","Kosofe","Lagos Island","Lagos Mainland","Mushin","Ojo","Oshodi-Isolo","Shomolu","Surulere"],"Nasarawa":["Akwanga","Awe","Doma","Karu","Keana","Keffi","Kokona","Lafia","Nasarawa","Nasarawa Egon","Obi","Toto","Wamba"],"Niger":["Agaie","Agwara","Bida","Borgu","Bosso","Chanchaga","Edati","Gbako","Gurara","Katcha","Kontagora","Lapai","Lavun","Magama","Mariga","Mashegu","Mokwa","Moya","Paikoro","Rafi","Rijau","Shiroro","Suleja","Tafa","Wushishi"],"Ogun":["Abeokuta North","Abeokuta South","Ado-Odo/Ota","Egbado North","Egbado South","Ewekoro","Ifo","Ijebu East","Ijebu North","Ijebu North East","Ijebu Ode","Ikenne","Imeko Afon","Ipokia","Obafemi Owode","Odeda","Odogbolu","Ogun Waterside","Remo North","Shagamu"],"Ondo":["Akoko North-East","Akoko North-West","Akoko South-East","Akoko South-West","Akure North","Akure South","Ese Odo","Idanre","Ifedore","Ilaje","Ile Oluji/Okeigbo","Irele","Odigbo","Okitipupa","Ondo East","Ondo West","Ose","Owo"],"Osun":["Atakunmosa East","Atakunmosa West","Aiyedaade","Aiyedire","Boluwaduro","Boripe","Ede North","Ede South","Egbedore","Ejigbo","Ife Central","Ife East","Ife North","Ife South","Ifedayo","Ifelodun","Ila","Ilesa East","Ilesa West","Irepodun","Irewole","Isokan","Iwo","Obokun","Odo Otin","Ola Oluwa","Olorunda","Oriade","Orolu","Osogbo"],"Oyo":OYO_LGAS,"Plateau":["Barkin Ladi","Bassa","Bokkos","Jos East","Jos North","Jos South","Kanam","Kanke","Langtang North","Langtang South","Mangu","Mikang","Pankshin","Qua'an Pan","Riyom","Shendam","Wase"],"Rivers":["Abua/Odual","Ahoada East","Ahoada West","Akuku-Toru","Andoni","Asari-Toru","Bonny","Degema","Eleme","Emohua","Etche","Gokana","Ikwerre","Khana","Obio/Akpor","Ogba/Egbema/Ndoni","Ogu/Bolo","Okrika","Omuma","Opobo/Nkoro","Oyigbo","Port Harcourt","Tai"],"Sokoto":["Binji","Bodinga","Dange Shuni","Gada","Goronyo","Gudu","Gwadabawa","Illela","Isa","Kebbe","Kware","Rabah","Sabon Birni","Shagari","Silame","Sokoto North","Sokoto South","Tambuwal","Tangaza","Tureta","Wamako","Wurno","Yabo"],"Taraba":["Ardo Kola","Bali","Donga","Gashaka","Gassol","Ibi","Jalingo","Karim Lamido","Kurmi","Lau","Sardauna","Takum","Ussa","Wukari","Yorro","Zing"],"Yobe":["Bade","Bursari","Damaturu","Fika","Fune","Geidam","Gujba","Gulani","Jakusko","Karasuwa","Machina","Nangere","Nguru","Potiskum","Tarmuwa","Yunusari","Yusufari"],"Zamfara":["Anka","Bakura","Birnin Magaji/Kiyaw","Bukkuyum","Bungudu","Gummi","Gusau","Kaura Namoda","Maradun","Maru","Shinkafi","Talata Mafara","Tsafe","Zurmi"]};
/* GL 01 to GL 17. There is no GL 11. */
const GL = Array.from({length: 17}, (_, i) => i + 1).filter(n => n !== 11).map(n => "GL " + String(n).padStart(2, "0"));
const R = true;
const SSCE = "SSCE / WAEC / NECO";
const NYSC = "NYSC";
const NYSC_TYPES = ["NYSC Certificate", "NYSC Exemption"], NYSC_EXEMPT = "NYSC Exemption";
const PRIMARY = "Primary / FSLC";
const HIGHER_LEVELS = ["OND","NCE","HND","B.Sc / B.Tech / B.Eng","PGD","M.Sc / M.Tech / M.Eng / MCS","PhD"];
/* The first four academic panels are always open on load and cannot be closed: 1 primary school (level fixed, required),
   2 secondary school (level fixed, required), 3 higher institution / tertiary (officer picks the level, required), 4 National Service / NYSC (level fixed, required: the officer picks NYSC Certificate or NYSC Exemption, then gives its number and year).
   Later panels are additional, at the officer's discretion, and can be closed. */
const ACAD_ROLES = ["primary", "secondary", "higher", "nysc"];
const ACAD_ROLE_NAME = {primary: "Primary School Certificate (FSLC)", secondary: "Secondary School Certificate", higher: "Higher Institution Qualification", nysc: "National Service (NYSC)", extra: "Additional qualification"};
const f = (n, l, t = "text", o = {}) => ({n, l, t, ...o});

/* Residential address is switched off (not needed for now). Set to true to ask for it again. */
const ADDRESS_ON = false;
/* Grade / Class on qualifications is switched off. Set to true to ask for it again. */
const GRADE_ON = false;
const SECTIONS = [
 {id: "personal", title: "Personal Info", hint: "Complete your identity, origin and contact details. Enter your name exactly as it appears on your official records.", fields: [
  f("surname","Surname","text",{req:R,third:R,group:"Name and Identity"}), f("middleName","Middle name","text",{third:R,group:"Name and Identity"}), f("firstName","Other name","text",{req:R,third:R,group:"Name and Identity"}),
  f("dob","Date of birth","date",{req:R,age:18,group:"Birth and Origin"}),
  f("gender","Gender","select",{req:R,opts:["Male","Female"],group:"Birth and Origin"}),
  f("stateOrigin","State of Origin","select",{req:R,opts:STATES,group:"Birth and Origin",rowPair:R}),
  f("lgaOrigin","Local Government of Origin","select",{req:R,opts:[],group:"Birth and Origin",rowPair:R}),
  f("maritalStatus","Marital status","select",{opts:["Single","Married","Divorced","Widow / Widower"],req:R,group:"Birth and Origin"}),
  f("phone","Phone number (WhatsApp)","tel",{req:R,hint:"Use a number that is active on WhatsApp.",pattern:"0[789][01]\\d{8}",group:"Contact details"}),
  ...(ADDRESS_ON ? [f("address","Residential address","textarea",{req:R,full:R,group:"Contact details"})] : [])
 ]},
 {id: "career", title: "Career Info", hint: "Provide your official identifiers, current post and service history. These details are used to produce the headline register.", fields: [
  f("staffId","Staff ID","text",{req:R,group:"Staff identifiers"}),
  f("mda","Current MDA","text",{req:R,ph:"Start typing, e.g. Ministry of Finance",combo:1,group:"Current Employment and Post"}),
  f("department","Department / Unit","text",{group:"Current Employment and Post"}),
  f("designation","Present Post / Designation","text",{req:R,ph:"e.g. Systems Analyst II",group:"Current Employment and Post"}),
  f("gradeLevel","Current Grade Level","select",{req:R,opts:GL,group:"Current Employment and Post"}),
  f("firstApptDate","Date of First Appointment","date",{req:R,group:"Appointment and service dates"}),
  f("confirmDate","Date of Confirmation of Appointment","date",{req:R,group:"Appointment and service dates"}),
  f("presentApptDate","Date of Present Post / Appointment","date",{req:R,group:"Appointment and service dates"}),
  f("lastConversion","Last Conversion / Transfer of service","text",{ph:"Describe it, or leave blank",hint:"Optional. Leave blank if you have never had a conversion or transfer.",group:"Conversion and Promotion"}),
  f("lastConversionDate","Date of Last Conversion / Transfer","date",{hint:"Optional. Leave blank if you have never had a conversion or transfer.",group:"Conversion and Promotion"}),
  f("lastPromotion","Last Promotion (Post / Grade Level)","text",{ph:"Post and grade level, or leave blank",hint:"Optional. Leave blank if you have never been promoted.",group:"Conversion and Promotion"}),
  f("lastPromotionDate","Date of Last Promotion","date",{hint:"Optional. Leave blank if you have never been promoted.",group:"Conversion and Promotion"}),
  f("lastPostingMda","Last posting – MDA / Organisation","text",{req:R,group:"Last Posting"}),
  f("lastPostingPost","Last Posting – Post / Location","text",{req:R,group:"Last Posting"}),
  f("lastPostingDate","Date of Last Posting","date",{req:R,group:"Last Posting"}),
  f("expectedRetirement","Expected Date of Retirement","date",{req:R,hint:"A suggested date is calculated from date of birth and first appointment. Confirm it against your applicable service rules.",group:"Retirement and Official Contact"}),
  f("officialEmail","Official Email Address","email",{req:R,hint:"Your government email address.",group:"Retirement and Official Contact"})
 ]},
 {id: "qualifications", title: "Qualifications", hint: "Complete the four required panels. Extra qualifications are optional.", fields: [],
  repeat: {key: "academic", title: "Academic qualifications", btn: "Add another qualification (optional)", min: 4, fields: [
   f("level","Qualification","select",{req:R,opts:["Primary / FSLC","SSCE / WAEC / NECO","OND","NCE","HND","B.Sc / B.Tech / B.Eng","PGD","M.Sc / M.Tech / M.Eng / MCS","PhD","NYSC","Other"]}),
   f("course","Course / Discipline","text",{req:R,sscHide:R,nyscHide:R}), f("institution","Institution","text",{req:R,nyscHide:R}),
   f("nyscType","Certificate type","select",{req:R,nyscOnly:R,opts:NYSC_TYPES}),
   f("nyscNo","Certificate / exemption number","text",{req:R,nyscOnly:R,ph:"As printed on your certificate"}),
   f("year","Year obtained","number",{req:R,min:1960,max:2100}), ...(GRADE_ON ? [f("grade","Grade / Class","select",{opts:[...GRADES_ALL, NA_GRADE],sscHide:R,nyscHide:R})] : [])]},
  repeat2: {key: "professional", title: "Professional memberships", btn: "Add professional membership", min: 0, openExtra: 1, fields: [
   f("cert","Professional membership","text",{req:R,ph:"e.g. CPN, NCS, NITPCS"}), f("body","Professional body","text",{req:R}),
   f("year","Year obtained","number",{req:R,min:1960,max:2100}), f("expiry","Expiry year (if any)","number")] }},
 {id: "skills", title: "ICT Skills", hint: "Capture your ICT capabilities, relevant training and work contributions.", fields: [
  f("skills","Areas of ICT competence","checks",{full:R,group:"ICT competencies",opts:["Software development","Web development","Artificial Intelligence","Database management","Networking","Systems administration","Cloud computing","Cyber security","Hardware repair & maintenance","Data analysis","Graphic design / Multimedia","GIS","Technical support / Helpdesk","Project management","Data entry / Digitisation"]}),
  f("ictYears","Years of ICT experience","number",{req:R,min:0,max:50,group:"ICT competencies"}),
  f("trainings","Relevant ICT trainings attended (title, organiser, year)","textarea",{full:R,group:"Training and work contributions"}),
  f("projects","Notable ICT projects you have handled in government","textarea",{full:R,group:"Training and work contributions"}),
  f("remarks","Additional information","textarea",{full:R,group:"Additional information"})
 ]},
 {id: "review", title: "Review & Submit", hint: "Check every detail carefully. A submitted record cannot be edited here, and duplicate registrations are not accepted.", review: true, fields: []}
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
    const rule = dateRule(x.n);
    const yearList = x.n === "dob" ? Array.from({length:73}, (_, i) => cy - 18 - i)
      : rule ? Array.from({length: rule.max - rule.min + 1}, (_, i) => rule.max - i)
      : Array.from({length: cy + 50 - 1950 + 1}, (_, i) => cy + 50 - i);
    const sel = (k, label, list) => `<select id="${id}${k}" aria-label="${x.l} ${label.toLowerCase()}" ${req}><option value="">${label}</option>${list.map(v => `<option value="${v}">${v}</option>`).join("")}</select>`;
    el = `<div class="date-parts" data-date-for="${id}">${sel("Day", "Day", dayList)}${sel("Month", "Month", months)}${sel("Year", "Year", yearList)}<input type="hidden" id="${id}" name="${x.n}"></div>`;
  } else {
    const at = [x.pattern && `pattern="${x.pattern}"`, x.ph && `placeholder="${x.ph}"`, x.min != null && `min="${x.min}"`, x.max != null && `max="${x.max}"`,
      (x.t === "number" || x.t === "tel") && `inputmode="numeric"`, x.age && `max="${new Date(Date.now() - x.age * 31557600000).toISOString().slice(0, 10)}"`].filter(Boolean).join(" ");
    el = `<input id="${id}" name="${x.n}" type="${x.t}" ${at} ${req}>`;
    /* Type-ahead box (Current MDA): the input sits in a relative wrapper with its list of matches. */
    if (x.combo) el = `<div class="cb">${el.replace("<input ", `<input role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}List" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" `)}<ul class="cb-list" id="${id}List" role="listbox" aria-label="Matching MDAs" hidden></ul></div>`;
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
  /* Academic qualifications: the heading, the panels and the Add button share a flow wrapper so CSS can show extra qualifications and the button right under Higher Institution, with National Service last. */
  const flow = r.key === "academic";
  return `${flow ? '<div class="rep-flow">' : ""}${r.min ? "" : '<div role="separator" style="height:4px;margin:44px 0 28px;border-radius:2px;background:#c4962a"></div>'}<h3 ${r.min ? 'class="rep-title" style="margin:24px 0 10px"' : 'style="margin:0 0 12px"'}>${r.title}${r.min ? "" : " (optional)"}${r.key === "academic" ? '<span class="prog" id="acadProg" aria-live="polite"></span>' : ""}</h3><div data-rep="${r.key}"></div>
  ${flow ? '<div class="rep-add">' : ""}<button type="button" class="btn ghost sm" data-add="${r.key}">+ ${r.btn}</button>${flow ? "</div></div>" : ""}`;
}
/* Per row: SSCE / WAEC / NECO hides Course and Grade. NYSC has no discipline or institution, so it hides Course, Institution and Grade
   and shows the NYSC certificate number instead. Hidden fields are disabled (so they are not validated) and cleared. */
function applyLevel(row) {
  const lvl = row.querySelector('[name="level"]'); if (!lvl) return;
  const ssce = lvl.value === SSCE || lvl.value === PRIMARY, nysc = lvl.value === NYSC;
  const rules = {course: ssce || nysc, grade: ssce || nysc, institution: nysc, nyscType: !nysc, nyscNo: !nysc};
  Object.entries(rules).forEach(([n, hide]) => {
    const wrap = row.querySelector(`.f[data-f="${n}"]`), el = wrap && wrap.querySelector("[name]"); if (!el) return;
    wrap.hidden = hide; el.disabled = hide;
    if (hide) { el.value = ""; el.classList.remove("ok", "bad"); const e = wrap.querySelector(".err"); if (e) e.textContent = ""; }
  });
  const g = row.querySelector('[name="grade"]');
  if (g && !g.disabled) {
    const keep = g.value, opts = gradeOptions(lvl.value);
    g.innerHTML = `<option value="">Select</option>` + opts.map(o => `<option>${o}</option>`).join("");
    g.value = opts.includes(keep) ? keep : "";
  }
  nyscLabels(row);
}
/* The number box follows the National Service dropdown: a certificate number or an exemption certificate number. */
function nyscLabels(row) {
  const t = row.querySelector('[name="nyscType"]'), no = row.querySelector('[name="nyscNo"]'); if (!t || !no) return;
  const lab = row.querySelector('label[for$="_nyscNo"]'), ex = t.value === NYSC_EXEMPT, cert = t.value === NYSC_TYPES[0];
  if (lab && lab.firstChild) lab.firstChild.nodeValue = ex ? "NYSC exemption certificate number" : cert ? "NYSC certificate number" : "Certificate / exemption number";
  no.placeholder = ex ? "As printed on your exemption certificate" : cert ? "As printed on your NYSC certificate" : "As printed on your certificate";
}
/* The last promotion line is compulsory, but an officer may truly have none: typing "None" in the text box
   lifts the date requirement for that line (its date is cleared and switched off). Conversion / transfer is optional (both boxes may stay blank). */
const NONE_RE = /^\s*(none|nil|n\/?a|not applicable|not yet due)\s*\.?\s*$/i;
/* Sensible years for service dates. Past events (appointments, confirmation, conversion, last promotion, last posting) run from 1975 up to this year and may not be in the future.
*/
const FIRST_SERVICE_YEAR = 1975;
const PAST_DATES = ["firstApptDate", "confirmDate", "presentApptDate", "lastConversionDate", "lastPromotionDate", "lastPostingDate"];
function dateRule(id) {
  const cy = new Date().getFullYear();
  if (PAST_DATES.includes(id)) return {min: FIRST_SERVICE_YEAR, max: cy, noFuture: true};
  return null;
}
const NONE_PAIRS = {};
function applyNone() {
  Object.entries(NONE_PAIRS).forEach(([t, d]) => {
    const txt = $("#" + t), wrap = $(`[data-date-for="${d}"]`); if (!txt || !wrap) return;
    const none = NONE_RE.test(txt.value);
    wrap.querySelectorAll("select").forEach(s => { s.disabled = none; s.required = !none; if (none) { s.value = ""; s.setCustomValidity(""); s.classList.remove("ok", "bad"); } });
    if (none) { $("#" + d).value = ""; const e = wrap.closest(".f")?.querySelector(".err"); if (e) e.textContent = ""; }
  });
}
/* Heading of each repeated entry: a badge with its position, then what the entry is
   (for example "Secondary School Certificate" or "Bachelor's Degree"), taken from what the officer picked or typed. */
const LEVEL_NAMES = window.Slip.LEVEL_NAMES;
const REP_TITLE = {
  academic: d => d.dataset.role === "higher" ? ACAD_ROLE_NAME.higher : LEVEL_NAMES[d.querySelector('[name="level"]')?.value] || ACAD_ROLE_NAME[d.dataset.role] || "Academic qualification",
  professional: d => d.querySelector('[name="cert"]')?.value.trim() || "Professional membership"
};
function labelRows(box) {
  const key = box.dataset.rep, rows = [...box.children];
  /* Extra academic qualifications sit between Higher Institution and National Service on screen (see .rep-flow in the CSS), so the badges count in that order. */
  const shown = key === "academic" && rows.length > 4 ? [...rows.slice(0, 3), ...rows.slice(4), rows[3]] : rows;
  rows.forEach(d => {
    const i = shown.indexOf(d);
    const h = d.querySelector(".rep-t"); if (!h) return;
    h.querySelector(".badge").textContent = i + 1;
    h.querySelector(".rep-name").textContent = REP_TITLE[key](d);
  });
}
/* A "soft" row is the optional panel that is open from the start (professional membership): its boxes are not compulsory while the whole panel is empty,
   but once the officer types anything in it, the usual required boxes apply so the entry is complete. */
/* rowFilled: has the officer typed anything in this entry? The fixed level of the NYSC panel does not count. */
const rowFilled = row => Object.entries(row).some(([k, v]) => v && !(k === "level" && row.level === NYSC));
function applySoft(row) {
  const any = [...row.querySelectorAll("input,select,textarea")].some(el => el.value.trim() && !(el.name === "level" && el.value === NYSC));
  row.querySelectorAll("[data-soft-req]").forEach(el => { el.required = any; });
  row.querySelectorAll("label i").forEach(i => { i.hidden = !any; });
}
function addRow(key, vals = {}, soft = false) {
  const r = SECTIONS.flatMap(repsOf).find(r => r.key === key);
  const box = $(`[data-rep="${key}"]`), n = box.children.length + 1;
  const d = document.createElement("div"); d.className = "rep";
  const closable = n > r.min, acad = key === "academic", role = acad ? (ACAD_ROLES[n - 1] || "extra") : "";
  if (acad) d.dataset.role = role;
  d.innerHTML = `<div class="rep-h"><div class="rep-t"><span class="badge"></span><span class="rep-name"></span>${acad && !closable ? `<span class="req-tag">Required</span>` : ""}</div>${closable ? `<button type="button" class="btn ghost sm danger" data-del>${acad || key === "professional" ? "Close" : "Remove"}</button>` : ""}</div>${role === "nysc" ? `<p class="rep-help">Choose NYSC Certificate or NYSC Exemption, then type the number printed on it.</p>` : role === "primary" ? `<p class="rep-help">Enter the primary school you attended and the year you obtained your First School Leaving Certificate.</p>` : role === "secondary" ? `<p class="rep-help">Enter the secondary school you attended and the year you obtained your SSCE, WAEC or NECO certificate.</p>` : role === "higher" ? `<p class="rep-help">Enter your qualifications in order of hierarchy. Start with your highest, such as PhD or M.Sc, then use the button below to add each lower one, ending with your lowest.</p>` : ""}<div class="grid">${r.fields.map(x => fieldHTML(x, `${key}${n}_`)).join("")}</div>`;
  box.appendChild(d);
  if (acad) {
    /* Level choices follow the panel: secondary and NYSC are fixed, higher institution and extra panels offer the higher levels (extras also "Other"). */
    const lvl = d.querySelector('[name="level"]');
    const opts = role === "primary" ? [PRIMARY] : role === "secondary" ? [SSCE] : role === "nysc" ? [NYSC] : role === "higher" ? HIGHER_LEVELS : [...HIGHER_LEVELS, "Other"];
    lvl.innerHTML = (opts.length > 1 ? `<option value="">Select</option>` : "") + opts.map(o => `<option value="${o}">${o}</option>`).join("");
    if (opts.length === 1) { lvl.value = opts[0]; lvl.disabled = true; vals = {...vals, level: opts[0]}; const lw = lvl.closest("[data-f]"); if (lw) lw.hidden = true; }
  }
  if (acad && vals.level === "M.Sc / M.Tech / M.Eng") vals = {...vals, level: "M.Sc / M.Tech / M.Eng / MCS"};   /* drafts saved before MCS was added to this level */
  if (acad && "grade" in vals) vals = {...vals, grade: normGrade(vals.grade)};
  if (role === "nysc" && !vals.nyscType && vals.nyscNo) vals = {...vals, nyscType: NYSC_TYPES[0]};   /* drafts saved before the dropdown held only a certificate number */
  Object.entries(vals).forEach(([k, v]) => { const i = d.querySelector(`[name="${k}"]`); if (i) i.value = v; });
  if (soft) { d.dataset.soft = "1"; d.querySelectorAll("[required]").forEach(el => { el.dataset.softReq = "1"; }); }
  applyLevel(d); if (soft) applySoft(d); labelRows(box);
  if (acad) acadProgress();
}
/* Progress pill beside "Academic qualifications": how many of the four required panels have every required box filled and valid.
   Red until all four are complete, then green. Hidden (disabled) boxes are skipped, as the form's own validation skips them. */
function acadProgress() {
  const pill = $("#acadProg"); if (!pill) return;
  const total = ACAD_ROLES.length, rows = [...document.querySelectorAll('[data-rep="academic"] .rep')].slice(0, total);
  const n = rows.filter(row => [...row.querySelectorAll("input,select,textarea")].every(el => el.disabled || !el.required || (el.value.trim() !== "" && el.checkValidity()))).length;
  const text = `${n}/${total}`, label = `${n} of ${total} required panels complete`;
  if (pill.textContent !== text) pill.textContent = text;
  pill.setAttribute("aria-label", label); pill.title = label; pill.classList.toggle("is-full", n === total);
}

function build() {
  tabs.innerHTML = SECTIONS.map((s, i) => `<button type="button" class="tab" role="tab" data-i="${i}"><span class="n">${i + 1}</span><span>${s.title}</span></button>`).join("");
  form.innerHTML = SECTIONS.map((s, i) => `<section class="panel" data-p="${i}" hidden><h2>${s.title}</h2><p class="hint">${s.hint}</p>
   ${s.review ? `<div id="summary"></div><label class="decl"><input type="checkbox" id="decl" required><span>I declare that the information I have given is true and complete. I understand that I may register only once, that duplicate registrations are not accepted, and that correcting a submitted record is slow and difficult. I also understand that false information may attract disciplinary action under the Oyo State Public Service rules.</span></label>`
   : `${groupedFieldsHTML(s.fields)}${s.id === "personal" ? `<div id="personalDocumentUpload"></div>` : ""}${repsOf(s).map(repBlock).join("")}${s.id === "career" && CAREER_UPLOAD ? `<div id="careerDocumentUpload"></div>` : ""}${s.id === "qualifications" && QUALIFICATION_UPLOAD ? `<div id="qualificationsDocumentUpload"></div>` : ""}`}</section>`).join("");
  SECTIONS.forEach(s => repsOf(s).forEach(r => { for (let i = 0; i < r.min + (r.openExtra || 0); i++) addRow(r.key, {}, i >= r.min); }));
  window.documentUploaders = {};
  ["personal", ...(CAREER_UPLOAD ? ["career"] : []), ...(QUALIFICATION_UPLOAD ? ["qualifications"] : [])].forEach(section => {
    const uploadMount = $("#" + section + "DocumentUpload");
    if (uploadMount && window.DocumentUpload) {
      window.documentUploaders[section] = window.DocumentUpload.mount(uploadMount, { mode: section, onChange: () => { refreshTabs(); bgSync(); if (cur === SECTIONS.length - 1 && !$("#app").hidden) renderSummary(); } });
    }
  });
}

const MONTH_NAMES = window.Slip.MONTH_NAMES;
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
    const rule = dateRule(id);
    valid = d >= 1 && m >= 1 && y >= (rule ? rule.min : 1900) && y <= (rule ? rule.max : maxYear) && dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
    if (valid && id === "dob") {
      const cutoff = new Date(); cutoff.setFullYear(cutoff.getFullYear() - 18); cutoff.setHours(0,0,0,0);
      if (dt > new Date(Date.UTC(cutoff.getFullYear(), cutoff.getMonth(), cutoff.getDate()))) valid = false;
    }
    if (valid && rule && rule.noFuture) { const t = new Date(); if (dt > new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()))) valid = false; }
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
/* Last posting follows the current post until the officer types in it themselves: MDA <- Current MDA, post / location <- Department / Unit.
   Typing in a last-posting box stops the copying; clearing the box lets it follow again. */
const FOLLOW = {mda: "lastPostingMda", department: "lastPostingPost"};
function followCurrent(srcId) {
  const dst = $("#" + FOLLOW[srcId]), src = $("#" + srcId);
  if (!dst || !src || dst.dataset.manual === "1") return;
  dst.value = src.value; dst.classList.remove("bad");
  const e = dst.closest(".f")?.querySelector(".err"); if (e && dst.value) e.textContent = "";
}
function followAll() { Object.keys(FOLLOW).forEach(followCurrent); followDate(); }
/* Date of Last Posting follows Date of Present Post / Appointment the same way, until the officer picks its date themselves. */
function followDate() {
  const dst = $("#lastPostingDate"), src = $("#presentApptDate");
  if (!dst || !src || dst.dataset.manual === "1") return;
  setDateParts("lastPostingDate", src.value);
}
function autoRetire() { const r = $("#expectedRetirement"); if (r && r.dataset.manual !== "1") setDateParts("expectedRetirement", retireDate()); }

function collect() {
  const d = {};
  SECTIONS.forEach(s => s.fields.forEach(x => {
    if (x.t === "checks") d[x.n] = [...form.querySelectorAll(`[name="${x.n}"]:checked`)].map(i => i.value);
    else d[x.n] = ($(`#${x.n}`).value || "").trim();
  }));
  ["academic", "professional"].forEach(k => {
    d[k] = [...$(`[data-rep="${k}"]`).children].map(row => Object.fromEntries([...row.querySelectorAll("[name]")].map(i => [i.name, i.value.trim()])));
  });
  ["personal", "career", "qualifications"].forEach(section => {
    d[section + "Documents"] = window.documentUploaders?.[section]?.getMetadata() || [];
  });
  return d;
}
function restore(d) {
  if (d.maritalStatus === "Widowed") d.maritalStatus = "Widow / Widower"; /* drafts saved before the rename */
  SECTIONS.forEach(s => s.fields.forEach(x => {
    if (x.t === "checks") (d[x.n] || []).forEach(v => { const i = form.querySelector(`[name="${x.n}"][value="${v}"]`); if (i) i.checked = true; });
    else if (d[x.n] != null) { if (x.t === "date") setDateParts(x.n, d[x.n]); else $(`#${x.n}`).value = d[x.n]; if (x.n === "stateOrigin") fillLga(d.lgaOrigin); }
  }));
  const rr = $("#expectedRetirement");
  if (rr) { rr.dataset.manual = rr.value && rr.value !== retireDate() ? "1" : ""; autoRetire(); }
  ["academic", "professional"].forEach(k => {
    if (!(d[k] || []).length) return;
    /* Drafts saved before the Primary panel existed start at secondary: put a blank primary row in front so every row lands in its own panel. */
    if (k === "academic" && !d.academic.some(v => v.level === PRIMARY)) d.academic = [{level: PRIMARY}, ...d.academic];
    $(`[data-rep="${k}"]`).innerHTML = "";
    d[k].forEach(v => addRow(k, v, k === "professional" && !Object.values(v).some(Boolean)));
    /* The fixed panels always come back: a draft saved with fewer rows than the form requires is topped up with empty ones. */
    const need = SECTIONS.flatMap(repsOf).find(r => r.key === k).min || 0, box = $(`[data-rep="${k}"]`);
    while (box.children.length < need) addRow(k);
  });
  Object.entries(FOLLOW).forEach(([src, dst]) => { const el = $("#" + dst), sv = $("#" + src); if (el) el.dataset.manual = el.value && sv && el.value !== sv.value ? "1" : ""; });
  { const el = $("#lastPostingDate"), sv = $("#presentApptDate"); if (el) el.dataset.manual = el.value && sv && el.value !== sv.value ? "1" : ""; }
  followAll();
  applyNone();
  paintAll();
}
/* Where the officer is (tab, or the confirmation page) survives a refresh. */
const TAB_KEY = C.DRAFT_KEY + ":tab", DONE_KEY = C.DRAFT_KEY + ":done";
const save = () => { try { localStorage.setItem(C.DRAFT_KEY, JSON.stringify({d: collect(), at: Date.now(), cur})); } catch (e) {} };

function show(i) {
  cur = Math.max(0, Math.min(SECTIONS.length - 1, i));
  try { localStorage.setItem(TAB_KEY, String(cur)); } catch (e) {}
  form.querySelectorAll(".panel").forEach(p => p.hidden = +p.dataset.p !== cur);
  tabs.querySelectorAll(".tab").forEach((t, j) => t.setAttribute("aria-selected", j === cur));
  updateLocks();
  $("#prev").style.visibility = cur ? "visible" : "hidden";
  const last = cur === SECTIONS.length - 1;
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
/* Dim tabs that cannot be reached yet (an earlier section is incomplete). Reads the ticks already on the tabs. */
function updateLocks() {
  let blocked = false;
  [...tabs.children].forEach((t, i) => {
    t.classList.toggle("locked", blocked);
    if (i < SECTIONS.length - 1 && !t.classList.contains("ok")) blocked = true;
  });
}
/* Tick a section tab as soon as every field in it is valid, without waiting for Next to be pressed (silent: no error messages). */
function refreshTabs() {
  SECTIONS.forEach((s, i) => {
    if (s.review) return;
    const p = form.querySelector(`[data-p="${i}"]`);
    if (!p) return;
    const done = [...p.querySelectorAll("input,select,textarea")].every(el => el.id === "decl" || el.checkValidity()) && (s.id !== "personal" || hasPhoto()) && !docMissing(s.id);
    tabs.children[i].classList.toggle("ok", done);
  });
  updateLocks();
}
const hasPhoto = () => !!window.documentUploaders?.personal?.hasPassport?.();
/* The merged promotion letters (Career Info) are compulsory while the uploader is on. */
const hasCareerDoc = () => !CAREER_UPLOAD || window.documentUploaders?.career?.missingRequired?.().length === 0;
/* The merged academic and professional certificates (Qualifications) are compulsory while the uploader is on. */
const hasQualDoc = () => !QUALIFICATION_UPLOAD || window.documentUploaders?.qualifications?.missingRequired?.().length === 0;
/* Is this section's required merged PDF missing? */
const docMissing = id => (id === "career" && !hasCareerDoc()) || (id === "qualifications" && !hasQualDoc());
/* ---- Current MDA: type part of a name, then choose it from the matches (official list in js/mdas.js) ----
   The box accepts only a name from the list (checked through setCustomValidity, so the normal validation and ticks apply).
   Set ALLOW_OTHER_MDA to true to let an officer keep an MDA that is not on the list. If the list file fails to load, the box falls back to free text. */
const ALLOW_OTHER_MDA = false;
const MDAS = window.MDA_LIST || [];
const mdaNorm = s => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const MDA_IDX = MDAS.map(n => ({n, k: " " + mdaNorm(n)}));
let mdaActive = 0, mdaOpts = [], mdaPicking = false;
function mdaSearch(q) {
  const nq = mdaNorm(q), toks = nq.split(" ").filter(Boolean);
  if (!toks.length) return MDAS.slice();
  const out = [];
  for (const x of MDA_IDX) {
    let sc = 0, ok = true;
    for (const t of toks) { if (x.k.includes(" " + t)) sc += 2; else if (x.k.includes(t)) sc += 1; else { ok = false; break; } }
    if (!ok) continue;
    if (x.k.trim().startsWith(nq)) sc += 3;
    out.push([x.n, sc]);
  }
  return out.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(r => r[0]);
}
function mdaMark(name, q) {
  const e = s => s.replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const toks = [...new Set(q.trim().split(/\s+/).filter(Boolean))].map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!toks.length) return e(name);
  return name.split(new RegExp("(" + toks.join("|") + ")", "gi")).map((p, i) => i % 2 ? "<mark>" + e(p) + "</mark>" : e(p)).join("");
}
/* Keeps the box's validity in step with its text: a name that is not on the list is "not allowed". Called from paintAll() so restored drafts are checked too. */
function mdaSync() {
  const el = $("#mda"); if (!el || !MDAS.length) return;
  const v = el.value.trim();
  el.setCustomValidity(!v || ALLOW_OTHER_MDA || MDAS.some(n => mdaNorm(n) === mdaNorm(v)) ? "" : "Pick your MDA from the list");
}
function mdaOpen(on) { const l = $("#mdaList"), el = $("#mda"); if (l) l.hidden = !on; if (el) el.setAttribute("aria-expanded", String(on)); }
function mdaRender() {
  const el = $("#mda"), list = $("#mdaList"); if (!el || !list || !MDAS.length) return;
  const q = el.value, res = mdaSearch(q);
  mdaOpts = res;
  if (mdaActive >= mdaOpts.length) mdaActive = 0;
  let h = `<li class="meta" role="presentation">${q.trim() ? res.length + " of " + MDAS.length + " MDAs match" : MDAS.length + " MDAs. Type to narrow the list."}</li>`;
  if (!res.length) h += `<li class="none" role="presentation">No MDA matches this. Check the spelling or try another word.</li>`;
  res.forEach((n, i) => { h += `<li role="option" id="mdaO${i}" data-i="${i}" class="${i === mdaActive ? "act" : ""}" aria-selected="${i === mdaActive}">${mdaMark(n, q)}</li>`; });
  list.innerHTML = h; mdaOpen(true);
  el.setAttribute("aria-activedescendant", res.length ? "mdaO" + mdaActive : "");
}
function mdaMove(d) { if (!mdaOpts.length) return; mdaActive = (mdaActive + d + mdaOpts.length) % mdaOpts.length; mdaRender(); $("#mdaO" + mdaActive)?.scrollIntoView({block: "nearest"}); }
function mdaSet(name) {
  const el = $("#mda"); mdaPicking = true; el.value = name; el.dispatchEvent(new Event("input", {bubbles: true})); mdaPicking = false;
  const e = el.closest(".f")?.querySelector(".err"); if (e) e.textContent = "";
}
form.addEventListener("focusin", e => { if (e.target.id === "mda" && MDAS.length) { mdaActive = 0; mdaRender(); } });
form.addEventListener("input", e => { if (e.target.id === "mda" && !mdaPicking && MDAS.length) { mdaActive = 0; mdaRender(); } });
form.addEventListener("keydown", e => {
  if (e.target.id !== "mda" || !MDAS.length) return;
  const l = $("#mdaList");
  if (e.key === "ArrowDown") { e.preventDefault(); l.hidden ? mdaRender() : mdaMove(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); mdaMove(-1); }
  else if (e.key === "Enter") { if (!l.hidden && mdaOpts.length) { e.preventDefault(); mdaSet(mdaOpts[mdaActive]); mdaOpen(false); } }
  else if (e.key === "Escape") mdaOpen(false);
});
form.addEventListener("focusout", e => {
  if (e.target.id !== "mda" || !MDAS.length) return;
  mdaOpen(false);
  const el = e.target, v = el.value.trim(), hit = MDAS.find(n => mdaNorm(n) === mdaNorm(v));
  if (hit && el.value !== hit) mdaSet(hit);   /* typed in full, in other capitals: use the official spelling */
  else if (v && !hit && !ALLOW_OTHER_MDA) { el.classList.add("bad"); const er = el.closest(".f")?.querySelector(".err"); if (er) er.textContent = "Pick your MDA from the list"; }
});
/* Delegated on the form: the list is drawn after this code runs, so a listener put on the list itself would never be attached. mousedown (not click) keeps the box focused, so it does not lose focus before the choice is made. */
form.addEventListener("mousedown", e => {
  if (!e.target.closest?.("#mdaList")) return;
  e.preventDefault();
  const li = e.target.closest("[data-i]"); if (li) { mdaSet(mdaOpts[+li.dataset.i]); mdaOpen(false); }
});

const paintAll = () => { mdaSync(); form.querySelectorAll("input,select,textarea").forEach(paint); refreshTabs(); acadProgress(); };

function validate(i, report = true) {
  const p = form.querySelector(`[data-p="${i}"]`);
  let first = null;
  p.querySelectorAll("input,select,textarea").forEach(el => {
    if (el.id === "decl") return;
    const bad = !el.checkValidity(); el.classList.toggle("bad", bad); paint(el);
    const e = el.closest(".f")?.querySelector(".err");
    if (e) e.textContent = bad ? (el.validity.valueMissing ? "Required" : el.id === "mda" && el.validity.customError ? "Pick your MDA from the list" : el.validity.patternMismatch ? "Check the format" : el.validity.typeMismatch ? "Enter a valid value" : "Value not allowed") : "";
    if (bad && !first) first = el;
  });
  /* The passport photograph (Personal Info) is compulsory. */
  const photoBad = i === 0 && !hasPhoto();
  if (report && i === 0) window.documentUploaders?.personal?.setRequiredError?.(photoBad, photoBad && !first);
  const docBad = docMissing(SECTIONS[i].id);
  if (report && (SECTIONS[i].id === "career" || SECTIONS[i].id === "qualifications")) window.documentUploaders?.[SECTIONS[i].id]?.setRequiredError?.(docBad, docBad && !first);
  if (report && (first || photoBad || docBad)) {
    if (first) first.focus();
    const need = photoBad ? "your passport photograph" : docBad ? (SECTIONS[i].id === "qualifications" ? "your merged academic and professional documents (PDF)" : "your merged career documents (PDF)") : "";
    toast(first && need ? `Complete the highlighted fields and upload ${need}.` : first ? "Complete the highlighted fields." : `Please upload ${need} before you continue.`, 1);
  }
  tabs.children[i].classList.toggle("ok", !first && !photoBad && !docBad);
  updateLocks();
  return !first && !photoBad && !docBad;
}
/* Our own notice: a centred card over a dimmed page. Problems wait for OK; good news closes itself after a moment. */
function toast(m, bad, title) {
  const d = $("#msgDlg"); if (!d) return;
  $("#msgTitle").textContent = title || (bad ? "Please check" : "Done");
  $("#msgText").textContent = m;
  $("#msgCard").classList.toggle("bad", !!bad); $("#msgCard").classList.toggle("good", !bad);
  const tm = $("#msgTime"); tm.style.animation = "none"; void tm.offsetWidth; tm.style.animation = "";   /* restart the closing line */
  clearTimeout(toast.t);
  if (!d.open) d.showModal();
  if (!bad) toast.t = setTimeout(() => { if (d.open) d.close(); }, 2800);
}

function renderSummary() {
  const d = collect(), esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const fmt = (x, v) => {
    if (x.t === "date" && /^\d{4}-\d{2}-\d{2}$/.test(v)) { const n = +v.slice(8), suf = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1: "st", 2: "nd", 3: "rd"}[n % 10] || "th"); return `${n}${suf} ${MONTH_NAMES[+v.slice(5, 7) - 1]}, ${v.slice(0, 4)}`; }
    if (x.t === "month" && /^\d{4}-\d{2}$/.test(v)) return `${MONTH_NAMES[+v.slice(5) - 1]} ${v.slice(0, 4)}`;
    return v;
  };
  const val = (x, v) => (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) ? '<span class="rv-empty">Not provided</span>' : x.t === "textarea" ? `<span class="rv-text">${esc(fmt(x, v))}</span>` : esc(Array.isArray(v) ? v.join(", ") : fmt(x, v));
  const NAME_FIELDS = ["surname", "middleName", "firstName"];
  const fullName = NAME_FIELDS.map(n => d[n]).filter(Boolean).join(" ");

  /* Passport photograph: the uploader hands back the local preview of the file chosen as "Passport photograph". */
  const photo = window.documentUploaders?.personal?.getPreviewUrl?.("passport") || "";

  let h = `<p class="warnbox"><b>Check everything before you submit.</b> You can register only once, duplicate registrations are not accepted, and correcting a submitted record is slow. Use Edit beside any section to fix it now.</p><div class="rv-top">
    <figure class="rv-photo">${photo ? `<img src="${esc(photo)}" alt="Passport photograph">` : `<div class="rv-photo-empty"><b>No photo</b><span>Upload your passport photograph on the Personal Info tab</span></div>`}</figure>
    <div class="rv-id"><p class="rv-eyebrow">Officer</p><p class="rv-name">${fullName ? esc(fullName) : '<span class="rv-empty">Name not provided</span>'}</p>
      ${d.designation ? `<p class="rv-role">${esc(d.designation)}</p>` : ""}${d.mda ? `<p class="rv-mda">${esc(d.mda)}</p>` : ""}
      ${d.staffId ? `<p class="rv-sid">${esc(d.staffId)}</p>` : ""}</div></div>`;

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
      const rows = (d[r.key] || []).filter(rowFilled);
      const cap = esc(r.title.replace(/ \(optional\)$/, ""));
      if (!rows.length) { h += `<div class="rv-tbl"><table class="rv rv-grid"><caption>${cap}</caption><tbody><tr><td class="rv-none">None added</td></tr></tbody></table></div>`; return; }
      if (r.key === "academic") {
        /* One equal-sized card per qualification, stacked in order. Each card has three field slots; unused slots are invisible placeholders so every card is the same size. */
        const F = n => r.fields.find(x => x.n === n);
        const na = (row, x) => ((row.level === SSCE || row.level === PRIMARY) && x.sscHide) || (row.level === NYSC && x.nyscHide) || (row.level !== NYSC && x.nyscOnly);
        const ph = '<div class="qd qd-ph" aria-hidden="true"><span class="k">&nbsp;</span>&nbsp;</div>';
        /* Card titles follow the four fixed panels of the form; the higher institution card also shows the level the officer picked. Anything after the fourth is an extra qualification and is named by its own level. */
        const CARD_TITLE = ["Primary School Certificate (FSLC)", "Secondary School Certificate", "Higher Institution Qualification", "National Service (NYSC)"];
        /* Same order and numbers as the form: extra qualifications come right after Higher Institution, National Service last. */
        const nAcad = (d[r.key] || []).length, vis = idx => idx === 3 ? nAcad : idx > 3 ? idx : idx + 1;
        const items = (d[r.key] || []).map((row, idx) => ({row, idx, num: vis(idx)})).filter(({row}) => rowFilled(row)).sort((a, b) => a.num - b.num);
        h += `<div class="qcards"><div class="qc-cap">${cap}</div><div class="qc-list">${items.map(({row, idx, num}) => {
          const title = CARD_TITLE[idx] || LEVEL_NAMES[row.level] || row.level || "Additional qualification";
          const tag = idx === 2 && row.level ? `<span class="qc-tag">${esc(row.level)}</span>` : "";
          const slots = [["institution", "Institution"], ["course", "Course"], ["grade", "Grade"], ["nyscType", "Status"], ["nyscNo", "Certificate number"]].map(([n, l]) => { const x = F(n); if (!x) return ""; if (n === "nyscNo" && row.nyscType === NYSC_EXEMPT) l = "Exemption certificate number"; return na(row, x) || (n === "grade" && row.grade === NA_GRADE) ? "" : `<div class="qd"><span class="k">${l}</span>${val(x, row[n])}</div>`; }).filter(Boolean);
          slots.splice(1, 0, `<div class="qd qd-yr"><span class="k">Year</span>${val(F("year"), row.year)}</div>`);
          while (slots.length < 3) slots.push(ph);
          return `<article class="qcard"><header class="qc-h"><span class="qnum">${num}</span><span class="qc-level">${esc(title)}</span>${tag}</header><div class="qc-b">${slots.join("")}</div></article>`;
        }).join("")}</div></div>`;
        return;
      }
      h += `<div class="rv-tbl"><table class="rv rv-grid rv-cards"><caption>${cap}</caption><thead><tr><th scope="col">#</th>${r.fields.map(x => `<th scope="col">${esc(x.l)}</th>`).join("")}</tr></thead><tbody>${rows.map((row, i) => `<tr><td class="c-num"><span class="qnum">${i + 1}</span></td>${r.fields.map(x => `<td data-label="${esc(x.l)}"${x.req || (row[x.n] !== undefined && row[x.n] !== "" && row[x.n] !== null) ? "" : ' class="c-blank"'}>${val(x, row[x.n])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    });
    h += `</section>`;
  });
  /* All uploaded documents (Personal, Career, Qualifications) in one table at the end of the review. */
  const kb = n => n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  const docs = ["personal", "career", "qualifications"].flatMap(k => window.documentUploaders?.[k]?.getItems?.() || []);
  h += `<section class="rv-sec"><div class="rv-head"><h3>Uploaded documents</h3></div><div class="rv-tbl"><table class="rv rv-grid rv-docs"><caption>Uploaded documents (${docs.length})</caption>`;
  if (!docs.length) h += `<tbody><tr><td class="rv-none">No documents uploaded</td></tr></tbody>`;
  else h += `<thead><tr><th scope="col">Preview</th><th scope="col">Category</th><th scope="col">File name</th><th scope="col">Size</th></tr></thead><tbody>${docs.map(x => `<tr><td class="d-thumb">${x.isPdf ? `${window.DocumentUpload.pdfIcon}` : `<img class="rv-thumb" src="${esc(x.url)}" alt="${esc(x.documentName)} preview">`}</td><td class="d-cat">${esc(x.documentName)}</td><td class="d-file">${esc(x.fileName)}</td><td class="d-size">${kb(x.size)}</td></tr>`).join("")}</tbody>`;
  h += `</table></div></section>`;
  $("#summary").innerHTML = h;
}

/* ---- Supabase submission: files go to the private "officer-documents" bucket, the record goes through the submit_record() function ---- */
const sbOn = () => !!(C.SUPABASE_URL && C.SUPABASE_KEY);
const MIME_BY_EXT = {pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif", bmp: "image/bmp", tif: "image/tiff", tiff: "image/tiff"};
const sbUrl = () => C.SUPABASE_URL.replace(/\/+$/, "");
const sbJson = {apikey: C.SUPABASE_KEY, "Content-Type": "application/json"};
/* Traffic queue: when many officers submit at once the service can answer "busy" (429, 5xx) or drop the connection.
   Instead of failing, the request waits its turn and tries again, with growing, randomised pauses so everyone does not return at the same second.
   Safe to repeat: file uploads treat "already exists" as done, and submit_record returns the same reference for the same submission id. */
const RETRY_STATUS = [408, 425, 429, 500, 502, 503, 504], MAX_TRIES = 6;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function sbFetch(url, init) {
  for (let attempt = 1; ; attempt++) {
    let res = null;
    const outer = init && init.signal;
    if (outer && outer.aborted) throw new DOMException("Upload cancelled", "AbortError");
    const ac = new AbortController(), timer = setTimeout(() => ac.abort(), init && init.method === "POST" && init.body instanceof Blob ? 300000 : 25000);
    const onOuter = () => ac.abort(); if (outer) outer.addEventListener("abort", onOuter);
    try { res = await fetch(url, {...init, signal: ac.signal}); } catch (e) { res = null; } finally { clearTimeout(timer); if (outer) outer.removeEventListener("abort", onOuter); }
    if (outer && outer.aborted) throw new DOMException("Upload cancelled", "AbortError");
    if (res && !RETRY_STATUS.includes(res.status)) { setBusyNote(""); return res; }
    if (attempt >= MAX_TRIES) {
      setBusyNote("");
      if (res) return res;
      const err = new Error("The system is very busy or your connection dropped. Your draft is safe; please try again in a few minutes."); err.busy = true; throw err;
    }
    const ra = res ? Number(res.headers.get("Retry-After")) : 0;
    const end = Date.now() + Math.min(30000, ra > 0 ? ra * 1000 : 1000 * 2 ** (attempt - 1)) + Math.random() * 800;
    while (Date.now() < end) {
      setBusyNote(`Many officers are submitting right now, so you are in the queue. Trying again in ${Math.ceil((end - Date.now()) / 1000)}s (attempt ${attempt + 1} of ${MAX_TRIES}). Please keep this page open.`);
      await sleep(Math.min(1000, end - Date.now()));
    }
    setBusyNote("Trying again...");
  }
}
/* One registration per officer: asks the database whether this Staff ID, phone or email is already registered.
   Called once, at submission, before any file is uploaded. Returns a message, or "" when clear.
   A network failure does not block the officer here; the database still enforces the rule on submit. */
async function duplicateMessage(d) {
  if (!sbOn()) return "";
  try {
    const res = await sbFetch(`${sbUrl()}/rest/v1/rpc/check_duplicate`, {method: "POST", headers: sbJson, body: JSON.stringify({p: {id: subId(), ...d}})});
    if (!res.ok) return "";
    const m = await res.json();
    return typeof m === "string" ? m : "";
  } catch (e) { setBusyNote(""); return ""; }
}
/* The submission id is kept until the submit succeeds, so a retry after a dropped connection is recognised as the same record, never a second one. */
const SUBID_KEY = C.DRAFT_KEY + ":sid";
function subId() {
  try { let v = localStorage.getItem(SUBID_KEY); if (!v) { v = crypto.randomUUID(); localStorage.setItem(SUBID_KEY, v); } return v; }
  catch (e) { return subId.m || (subId.m = crypto.randomUUID()); }
}
/* Files already stored for this submission id, so a retry (after a dropped connection) does not send the photo again.
   The key includes size and modified time, so choosing a different photo with the same name is still uploaded. */
const UPLOADED_KEY = C.DRAFT_KEY + ":up";
/* The server deletes unsubmitted files after 1 hour (see "Unsubmitted files" in the README), so an upload only counts as done for 30 minutes. */
const FRESH_MS = 30 * 60 * 1000;
const upKey = item => `${item.id}|${item.file.size}|${item.file.lastModified || 0}`;
const upList = () => { try { const a = JSON.parse(localStorage.getItem(UPLOADED_KEY) || "[]"); return Array.isArray(a) ? a.filter(x => x && x.t > Date.now() - FRESH_MS) : []; } catch (e) { return []; } };
const upFind = k => upList().find(x => x.k === k);
const upMark = (k, path) => { try { const a = upList().filter(x => x.k !== k); a.push({k, path, t: Date.now()}); localStorage.setItem(UPLOADED_KEY, JSON.stringify(a)); } catch (e) {} };
/* Background upload: a file starts uploading about 1.5s after it is chosen (so a quick replace or remove costs nothing),
   while the officer keeps filling the form. At submit, finished uploads are reused and only missing ones are sent, all at once.
   The storage path uses the file's own id, so a replaced file can never be mistaken for the old one. */
const BG_DELAY = 1500, bg = new Map();
const DOC_SECTIONS = ["personal", "career", "qualifications"];
const allUploadItems = () => DOC_SECTIONS.flatMap(k => window.documentUploaders?.[k]?.getFiles() || []);
async function uploadFile(item, signal) {
  const url = sbUrl(), ext = (item.file.name.split(".").pop() || "").toLowerCase();
  const safe = item.file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(-60) || "file";
  const hit = upFind(upKey(item));
  const path = hit ? hit.path : `${subId()}/${item.section}-${item.type}-${item.id}-${Date.now().toString(36)}-${safe}`;   /* a fresh path each time, so an upload can never land on a file the cleanup is about to remove */
  const mime = item.file.type || MIME_BY_EXT[ext] || "";
  const doc = {section: item.section, type: item.type, documentName: item.documentName, fileName: item.file.name, mimeType: mime, size: item.file.size, path};
  if (hit) return doc;
  const res = await sbFetch(`${url}/storage/v1/object/officer-documents/${path}`, {
    method: "POST", body: item.file, signal,
    headers: {apikey: C.SUPABASE_KEY, "Content-Type": mime || "application/octet-stream", "x-upsert": "false"}
  });
  if (!res.ok && res.status !== 409 && !(await res.clone().text()).includes("already exists")) throw new Error(`Could not upload ${item.file.name}. Check the file and try again.`);
  upMark(upKey(item), path);
  return doc;
}
function bgStart(item) {
  if (bg.has(item.id)) return;
  const ac = new AbortController(), e = {ac, promise: null};
  e.promise = sleep(BG_DELAY).then(() => ac.signal.aborted ? null : uploadFile(item, ac.signal))
    .catch(() => { if (bg.get(item.id) === e) bg.delete(item.id); return null; });   /* failed quietly: submit sends it again */
  bg.set(item.id, e);
}
function bgSync() {
  if (!sbOn()) return;
  const items = allUploadItems(), ids = new Set(items.map(i => i.id));
  for (const [id, e] of bg) if (!ids.has(id)) { e.ac.abort(); bg.delete(id); }   /* removed or replaced */
  items.forEach(bgStart);
}
const DUPOK_KEY = C.DRAFT_KEY + ":dup";
async function supabaseSubmit(payload) {
  const url = sbUrl(), headers = {apikey: C.SUPABASE_KEY};
  busyStep(0);
  let dupOk = false; try { dupOk = localStorage.getItem(DUPOK_KEY) === "1"; } catch (e) {}
  if (!dupOk) { const dup = await duplicateMessage(payload); if (dup) throw new Error(dup); try { localStorage.setItem(DUPOK_KEY, "1"); } catch (e) {} }
  busyStep(1);
  const id = subId();
  const documents = await Promise.all(allUploadItems().map(async item => {
    const e = bg.get(item.id); if (e) await e.promise;   /* let a running background upload finish */
    return uploadFile(item);   /* reuses it if it is still fresh, otherwise sends it again */
  }));
  busyStep(2);
  const body = {...payload, id, documents};
  ["personalDocuments", "careerDocuments", "qualificationsDocuments"].forEach(k => delete body[k]);
  const res = await sbFetch(`${url}/rest/v1/rpc/submit_record`, {method: "POST", headers: {...headers, "Content-Type": "application/json"}, body: JSON.stringify({p: body})});
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.ref) throw new Error(/duplicate key|unique/i.test(j.message || "") ? "A record for this officer has already been submitted." : (j.message || "Submission failed"));
  return j.ref;
}

async function attachSlipPhoto(id, photo) {
  const res = await fetch(`${sbUrl()}/rest/v1/rpc/attach_slip_photo`, {method: "POST", headers: sbJson, body: JSON.stringify({p: {id, photo}})});
  return res.ok;
}
/* ---- Acknowledgement slip: captured at submission (the uploaded files are wiped right after), kept for this browser tab, rendered on the confirmation page and as a PDF ---- */
const SLIP_KEY = C.DRAFT_KEY + ":slip";
const {longDate, longStamp, slipDocName} = window.Slip;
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
  const docs = ["personal", "career", "qualifications"].flatMap(k => window.documentUploaders?.[k]?.getItems?.() || []).map(x => ({section: x.section, category: slipDocName(x.documentName), file: x.fileName}));
  return {ref: refNo, at, name: ["surname", "middleName", "firstName"].map(n => d[n]).filter(Boolean).join(" "), staffId: d.staffId,
    designation: d.designation, mda: d.mda, gradeLevel: d.gradeLevel, photo: await passportThumb(), docs};
}
const readSlip = () => { try { return JSON.parse(sessionStorage.getItem(SLIP_KEY) || "null"); } catch (e) { return null; } };
function showDone(refNo) {
  finished = true; $("#refNo").textContent = refNo;
  const s = readSlip(), esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  $("#slip").innerHTML = s && s.ref === refNo ? `${s.photo ? `<img class="slip-photo" src="${s.photo}" alt="Passport photograph">` : `<div class="slip-nophoto">No passport photograph</div>`}
    <dl><dt>Name</dt><dd class="strong">${esc(s.name)}</dd><dt>Staff ID</dt><dd>${esc(s.staffId)}</dd><dt>Post</dt><dd>${esc(s.designation)}</dd><dt>MDA</dt><dd>${esc(s.mda)}</dd><dt>Submitted</dt><dd>${esc(longStamp(s.at))}</dd><dt>Documents</dt><dd>${s.docs.length} attached</dd></dl>` : "";
  $("#pdf").hidden = !(s && s.ref === refNo);
  const first = s && s.ref === refNo && s.name ? s.name.split(" ")[0] : "";
  $("#doneLead").textContent = (first ? `Thank you, ${first}. ` : "") + "Your record has been received by the Oyo State IT Officers Records Collation committee.";
  showSlipPdf(refNo);
  route(true); window.scrollTo(0, 0);
}
const {pdfText, slipQrText, crestData, buildPdf, pdfLibReady, PDF_DENSITY} = window.Slip;
const makePdf = () => window.Slip.makePdf(readSlip());
/* After submission the finished slip is shown on the page itself, as an A4 sheet, with the download button under it. Browsers that cannot show a PDF in a page
   (navigator.pdfViewerEnabled === false, many phones) keep the simple on-screen card and download the PDF when asked. */
let slipPdf = null, slipUrl = "";
async function showSlipPdf(refNo) {
  const s = readSlip();
  if (!s || s.ref !== refNo || navigator.pdfViewerEnabled === false) return;
  const wait = $("#slipWait"); $("#slipFallback").hidden = true; wait.hidden = false;
  try {
    const made = await makePdf(); if (!made) throw new Error("no pdf");
    slipPdf = made; if (slipUrl) URL.revokeObjectURL(slipUrl);
    slipUrl = URL.createObjectURL(made.doc.output("blob"));
    $("#slipPdf").src = slipUrl + "#toolbar=0&navpanes=0&scrollbar=0&view=FitH";
    $("#slipPdfWrap").hidden = false; wait.hidden = true;
  } catch (e) { wait.hidden = true; $("#slipFallback").hidden = false; /* keep the on-screen card */ }
}
async function downloadPdf() {
  const made = slipPdf || await makePdf();
  if (!made) { window.print(); return false; }
  made.doc.save(made.name); return true;
}

/* Last chance before sending: a centred confirmation, because a record can be registered only once.
   On "Yes" the same dialog stays open and turns into the progress loader (showBusy); it closes in hideBusy. */
let running = false;
function askSubmit() {
  const d = $("#subDlg");
  $("#subAsk").hidden = false; $("#subRun").hidden = true;
  return new Promise(resolve => {
    const done = () => { d.removeEventListener("close", onClose); d.removeEventListener("click", onBackdrop); $("#subConfirm").onclick = $("#subCancel").onclick = null; };
    const onClose = () => { done(); resolve(false); };
    const onBackdrop = e => { if (e.target === d) d.close(); };
    $("#subConfirm").onclick = () => { done(); resolve(true); };
    $("#subCancel").onclick = () => d.close();
    d.addEventListener("close", onClose); d.addEventListener("click", onBackdrop);
    d.showModal();
  });
}
/* While the loader is showing, Esc must not close the dialog. */
$("#subDlg").addEventListener("cancel", e => { if (running) e.preventDefault(); });
/* Submission progress: the confirmation dialog becomes a loader that says what is being sent and which step it is on.
   The page warns before closing or refreshing while it is shown. */
let stepLabels = [];
const keepOpen = e => { e.preventDefault(); e.returnValue = ""; };
const fmtSize = n => n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
function submissionSummary(d) {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const files = ["personal", "career", "qualifications"].flatMap(k => window.documentUploaders?.[k]?.getItems?.() || []);
  const name = ["surname", "middleName", "firstName"].map(n => d[n]).filter(Boolean).join(" ");
  const cnt = (a, one, many) => Array.isArray(a) && a.length ? `${a.length} ${a.length === 1 ? one : many}` : "";
  const parts = ["Personal details", "Career details", [cnt((d.academic || []).filter(rowFilled), "academic qualification", "academic qualifications"), cnt((d.professional || []).filter(r => Object.values(r).some(Boolean)), "professional membership", "professional memberships")].filter(Boolean).join(", ") || "Qualifications", "ICT skills"];
  const rows = [["Officer", name], ["Staff ID", d.staffId], ["Post", d.designation], ["MDA", d.mda], ["Record", parts.join(" · ")],
    ["Files", files.length ? files.map(f => (f.type === "passport" ? "Passport photograph" : f.documentName || f.fileName) + ` (${fmtSize(f.size)})`).join(", ") : "None"]];
  return {html: rows.filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join(""), files: files.length};
}
function showBusy(d) {
  const sum = submissionSummary(d);
  stepLabels = ["Checking your details", sum.files > 1 ? `Uploading your documents (${sum.files} files)` : "Uploading your passport photograph", "Saving your record", "Preparing your confirmation slip"];
  $("#subWhat").innerHTML = sum.html;
  $("#subSteps").innerHTML = stepLabels.map(t => `<li>${t}</li>`).join("");
  setBusyNote("");
  const dlg = $("#subDlg");
  $("#subAsk").hidden = true; $("#subRun").hidden = false;
  if (!dlg.open) dlg.showModal();
  running = true; busyStep(0);
  window.addEventListener("beforeunload", keepOpen);
}
function busyStep(n) {
  const ol = $("#subSteps"); if (!ol) return;
  [...ol.querySelectorAll("li")].forEach((li, i) => { li.className = i < n ? "step-done" : i === n ? "step-now" : ""; });
}
/* Shown under the steps when the service is busy and the request is waiting its turn. */
function setBusyNote(t) { const el = $("#subNote"); if (!el) return; el.textContent = t; el.hidden = !t; }
function hideBusy() {
  window.removeEventListener("beforeunload", keepOpen);
  running = false; setBusyNote("");
  const dlg = $("#subDlg"); if (dlg.open) dlg.close();
  $("#subAsk").hidden = false; $("#subRun").hidden = true;
}
let submitting = false;
/* One submission at a time per browser: a double click or a second tab press cannot start two. */
async function submit() {
  if (submitting) return;
  submitting = true;
  try { await runSubmit(); } finally { submitting = false; }
}
async function runSubmit() {
  for (let i = 0; i < SECTIONS.length - 1; i++) if (!validate(i, false)) { show(i); validate(i); return; }
  if (!$("#decl").checked) { toast("Tick the declaration to submit", 1); return; }
  if (!await askSubmit()) return;
  const btn = $("#next"); btn.disabled = true; btn.textContent = "Submit record";
  const payload = {...collect(), submittedAt: new Date().toISOString()};
  payload.professional = payload.professional.filter(rowFilled);
  payload.academic = payload.academic.filter(rowFilled);   /* an unused extra panel is left out */
  showBusy(payload);
  // Convert each section's selected documents to base64 only at submission time.
  try {
    if (!sbOn()) for (const section of ["personal", "career", "qualifications"]) {
      const uploader = window.documentUploaders?.[section];
      payload[section + "Files"] = uploader ? await uploader.getFilesAsBase64() : [];
    }
  } catch (err) {
    hideBusy(); toast(err.message || "Could not prepare the selected documents.", 1);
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
    busyStep(3);
    let slip = null; try { slip = await makeSlip(payload, ref, payload.submittedAt); } catch (e) {}
    /* Keep the small slip photo with the record so the Recover page can rebuild an identical slip later. Best effort: a failure never blocks the confirmation. */
    if (sbOn() && slip && slip.photo) { const sid = subId(); attachSlipPhoto(sid, slip.photo).catch(() => {}); }
    localStorage.removeItem(C.DRAFT_KEY);
    try { localStorage.removeItem(SUBID_KEY); localStorage.removeItem(UPLOADED_KEY); localStorage.removeItem(DUPOK_KEY); } catch (e) {}
    try { localStorage.removeItem(TAB_KEY); sessionStorage.setItem(DONE_KEY, ref); if (slip) sessionStorage.setItem(SLIP_KEY, JSON.stringify(slip)); } catch (e) {}
    Object.values(window.documentUploaders || {}).forEach(u => u.clear());
    hideBusy(); showDone(ref);
  } catch (e) {
    hideBusy();
    toast(e.busy || /already|Could not upload/.test(String(e.message)) ? e.message : "Could not submit. Check your connection and try again. Your draft is safe.", 1);
    btn.disabled = false; btn.textContent = "Submit record";
  }
}

/* The record form is the home page. After a finished submission the confirmation page is shown instead. */
let finished = false;
function route() {
  $("#app").hidden = finished;
  $("#done").hidden = !finished;
}
/* No skipping ahead: a section can only be reached once every section before it is complete. Going back is always allowed. */
const sectionOk = j => { const p = form.querySelector(`[data-p="${j}"]`); return !!p && [...p.querySelectorAll("input,select,textarea")].every(el => el.id === "decl" || el.checkValidity()) && (j !== 0 || hasPhoto()) && !docMissing(SECTIONS[j].id); };
const firstIncomplete = upTo => { for (let j = 0; j < Math.min(upTo, SECTIONS.length - 1); j++) if (!sectionOk(j)) return j; return -1; };
/* Moving between tabs never touches the database: the duplicate check runs once, when the officer submits. */
function goTo(i) {
  if (i === cur) return;
  if (i < cur) return show(i);
  const b = firstIncomplete(i);
  if (b >= 0) { show(b); validate(b); return; }
  show(i);
}
tabs.addEventListener("click", e => { const t = e.target.closest(".tab"); if (t) goTo(+t.dataset.i); });
$("#prev").onclick = () => show(cur - 1);
$("#next").onclick = () => {
  if (cur === SECTIONS.length - 1) return submit();
  if (!validate(cur)) return;
  show(cur + 1);
};
/* "Start a new record" leaves the confirmation page: it forgets the finished submission and reloads to a blank form at section 1. */
let pdfSaved = false;
$("#pdf").onclick = async () => { if (await downloadPdf()) pdfSaved = true; };
const newDlg = $("#newDlg");
function startNew() {
  try {
    sessionStorage.removeItem(DONE_KEY); sessionStorage.removeItem(SLIP_KEY);
    localStorage.removeItem(C.DRAFT_KEY); localStorage.removeItem(TAB_KEY); localStorage.removeItem(SUBID_KEY); localStorage.removeItem(UPLOADED_KEY); localStorage.removeItem(DUPOK_KEY);
  } catch (e) {}
  location.replace(location.pathname + location.search);
}
$("#newRecord").onclick = () => {
  if (pdfSaved) return startNew();
  newDlg.showModal();
};
const msgDlg = $("#msgDlg");
$("#msgOk").onclick = () => msgDlg.close();
msgDlg.addEventListener("click", e => { if (e.target === msgDlg) msgDlg.close(); });
msgDlg.addEventListener("close", () => clearTimeout(toast.t));
$("#newCancel").onclick = () => newDlg.close();
$("#newConfirm").onclick = startNew;
/* Clicking the dimmed area outside the card closes the dialog (Esc does too); a drag that starts inside the card does not. */
let dlgDown = null;
newDlg.addEventListener("mousedown", e => { dlgDown = e.target; });
newDlg.addEventListener("click", e => { if (e.target === newDlg && dlgDown === newDlg) newDlg.close(); dlgDown = null; });
form.addEventListener("click", e => {
  const g = e.target.closest("[data-goto]"); if (g) { show(+g.dataset.goto); return; }
  const a = e.target.closest("[data-add]"); if (a) { addRow(a.dataset.add); refreshTabs(); save(); }
  if (e.target.matches("[data-del]")) { const rep = e.target.closest(".rep"), box = rep.parentElement; rep.remove(); labelRows(box); refreshTabs(); save(); }
});
form.addEventListener("input", e => {
  { const sr = e.target.closest?.(".rep[data-soft]"); if (sr) applySoft(sr); }
  if (NONE_PAIRS[e.target.id]) applyNone();
  if (e.target.id === "expectedRetirement") { e.target.dataset.manual = e.target.value ? "1" : ""; autoRetire(); }
  if (FOLLOW[e.target.id]) followCurrent(e.target.id);
  { const rb = e.target.closest?.("[data-rep]"); if (rb) labelRows(rb); }
  if (Object.values(FOLLOW).includes(e.target.id)) e.target.dataset.manual = e.target.value ? "1" : "";
  e.target.classList.remove("bad"); paintAll(); clearTimeout(save.t); save.t = setTimeout(save, 600); });
form.addEventListener("change", e => {
  const dateWrap = e.target.closest("[data-date-for]");
  if (dateWrap) {
    const id = dateWrap.dataset.dateFor, result = syncDate(id);
    if (id === "expectedRetirement" && result?.complete) $("#expectedRetirement").dataset.manual = "1";
    if (id === "dob" || id === "firstApptDate") autoRetire();
    if (id === "presentApptDate") followDate();
    if (id === "lastPostingDate") { $("#lastPostingDate").dataset.manual = result?.touched ? "1" : ""; if (!result?.touched) followDate(); }
    e.target.classList.remove("bad"); save();
  }
  if (Object.values(FOLLOW).includes(e.target.id) && !e.target.value) { e.target.dataset.manual = ""; followAll(); save(); }  /* left empty: follow the current post again */
  if (e.target.id === "stateOrigin") { fillLga(); save(); }
  if (e.target.name === "nyscType" && e.target.closest(".rep")) { nyscLabels(e.target.closest(".rep")); save(); }
  if (e.target.name === "level" && e.target.closest(".rep")) { applyLevel(e.target.closest(".rep")); labelRows(e.target.closest("[data-rep]")); save(); }
  paintAll();
});
// Number fields (and phone) accept digits only; letters are blocked as they are typed or pasted.
form.addEventListener("keydown", e => {
  const el = e.target;
  if (el.tagName === "INPUT" && el.type === "number" && /^[eE+\-.,]$/.test(e.key)) e.preventDefault();
});
form.addEventListener("beforeinput", e => {
  const el = e.target;
  if (el.tagName !== "INPUT" || e.inputType !== "insertText" || !e.data || e.data.length !== 1) return; // multi-character input (autofill, paste) is cleaned afterwards
  if ((el.type === "number") && /\D/.test(e.data)) e.preventDefault();
  else if (el.name === "phone" && (/\D/.test(e.data) || (el.value.length >= 11 && el.selectionStart === el.selectionEnd))) e.preventDefault();
});
function digitsOnly(el) {
  if (el.tagName !== "INPUT") return;
  if (el.type !== "number" && el.name !== "phone") return;
  let v = el.value.replace(/\D/g, "");
  /* Phone: 11 digits. A pasted or auto-filled +234 number is turned into the 0 form before cutting. */
  if (el.name === "phone") v = v.replace(/^234(?=\d{10}$)/, "0").slice(0, 11);
  if (v !== el.value) el.value = v;
}
form.addEventListener("input", e => digitsOnly(e.target), true);
form.addEventListener("submit", e => e.preventDefault());

/* Mobile menu: the hamburger opens/closes it; a link tap, a tap elsewhere, Esc or a wider screen closes it. */
const siteNav = $("#siteNav"), burger = $("#burger");
const setMenu = open => { siteNav.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
burger.addEventListener("click", () => setMenu(!siteNav.classList.contains("open")));
$("#menu").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("click", e => { if (!siteNav.contains(e.target)) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
matchMedia("(min-width:761px)").addEventListener("change", e => { if (e.matches) setMenu(false); });

build(); fillLga();
Promise.all(Object.values(window.documentUploaders || {}).map(u => u.ready)).then(() => {
  refreshTabs();
  /* Saved files are back now (they live in IndexedDB), so it is safe to check the restored tab: never sit beyond the first incomplete section. */
  const stop = finished ? -1 : firstIncomplete(cur);
  if (stop >= 0) { show(stop); return; }
  if (cur === SECTIONS.length - 1 && !$("#app").hidden) renderSummary();
});
try {
  const doneRef = sessionStorage.getItem(DONE_KEY);
  if (doneRef) { ref = doneRef; showDone(doneRef); }
  else {
    const s = JSON.parse(localStorage.getItem(C.DRAFT_KEY) || "null"), t = parseInt(localStorage.getItem(TAB_KEY), 10);
    if (s) restore(s.d);
    show(Number.isInteger(t) ? t : (s && s.cur) || 0);
    if (s) toast("Your saved draft was restored. You can continue where you stopped.", 0, "Welcome back");
  }
} catch (e) { show(0); }
route();
})();
