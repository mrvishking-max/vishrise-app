const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
// Fallback for Android browsers opening the app over local HTTP.
const uid=()=> (globalThis.crypto && typeof crypto.randomUUID==="function")
  ? crypto.randomUUID()
  : "vr-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,11);
const defaults=[
["Aptitude","Number System, Percentage, Profit and Loss, Time and Work, Time Speed and Distance, Ratio and Proportion, Average, Probability"],
["Logical Reasoning","Number Series, Coding and Decoding, Blood Relations, Direction Sense, Seating Arrangement, Puzzles, Syllogism"],
["Coding Preparation","Java Programming, Arrays, Strings, Loops, Patterns, Searching and Sorting, Recursion, Data Structures, Algorithms"],
["Full Stack Development","HTML, CSS, JavaScript, Core Java, OOP, Spring Boot, Spring MVC, REST APIs, JDBC, Hibernate, MySQL, Git and GitHub"],
["Core Computer Science","DBMS, Operating Systems, Computer Networks, DSA, OOP Concepts"],
["Interview Preparation","Technical Questions, HR Questions, Self Introduction, Resume, Project Explanation, Mock Interviews"]];
let data=JSON.parse(localStorage.getItem("prepmate")||"null")||{categories:defaults.map(([name,topics])=>({id:uid(),name,topics:topics.split(", ").map(t=>({name:t,done:false,priority:"Medium",minutes:30,note:""}))})),sessions:[],tasks:[],notes:[],target:6};
let mode="",editing=null,taskFilter="pending";
const save=()=>{localStorage.setItem("prepmate",JSON.stringify(data));render()};
const today=()=>new Date().toISOString().slice(0,10);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const catNames=()=>data.categories.map(c=>c.name);
function toast(t){let e=$("#toast");e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2200)}
function go(id){$$(".page").forEach(p=>p.classList.toggle("active",p.id===id));$$(".nav").forEach(n=>n.classList.toggle("active",n.dataset.go===id));if(id==="schedule")$("#scheduleDate").value ||= today();render()}
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
function card(title,sub,actions="",done=false){return `<div class="item ${done?"done":""}"><div class="item-main"><strong>${esc(title)}</strong><small>${esc(sub)}</small></div><div class="item-actions">${actions}</div></div>`}
function render(){
$("#today").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
$("#targetText").textContent=data.target+" hours";$("#dailyTarget").value=data.target;
let completed=data.sessions.filter(s=>s.status==="completed").length,pending=data.sessions.filter(s=>s.status!=="completed").length;
let mins=data.sessions.filter(s=>s.status==="completed").reduce((a,s)=>a+Math.max(0,(+s.end.split(":")[0]*60 + +s.end.split(":")[1])-(+s.start.split(":")[0]*60 + +s.start.split(":")[1])),0);
$("#hours").textContent=(mins/60).toFixed(1)+"h";$("#done").textContent=completed;$("#pending").textContent=pending;$("#streak").textContent=completed?"1 day":"0 days";let hours=mins/60,percent=Math.min(100,Math.round(hours/(data.target||6)*100));$("#dailyProgress").style.width=percent+"%";$("#targetDone").textContent=hours.toFixed(1)+"h completed";$("#targetPercent").textContent=percent+"%";
let upcoming=data.sessions.filter(s=>s.date>=today()&&s.status!=="completed").sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).slice(0,3);
$("#nextSessions").innerHTML=upcoming.length?upcoming.map(s=>card(s.topic,`${s.date} · ${s.start}–${s.end} · ${s.category}`,`<button class="mini" onclick="completeSession('${s.id}')">Done</button>`)).join(""):`<div class="empty">No upcoming sessions. Add your first study session!</div>`;
let date=$("#scheduleDate").value||today(),sessions=data.sessions.filter(s=>s.date===date).sort((a,b)=>a.start.localeCompare(b.start));
$("#sessions").innerHTML=sessions.length?sessions.map(s=>card(s.topic,`${s.start}–${s.end} · ${s.category} · ${s.priority}`,`<button class="mini" onclick="editSession('${s.id}')">Edit</button><button class="mini" onclick="deleteItem('sessions','${s.id}')">×</button><button class="mini" onclick="completeSession('${s.id}')">${s.status==="completed"?"✓":"Done"}</button>`,s.status==="completed")).join(""):`<div class="empty">Nothing planned for this date yet.</div>`;
const categoryIcons={"Aptitude":"🧮","Logical Reasoning":"🧠","Coding Preparation":"💻","Full Stack Development":"⚡","Core Computer Science":"🖥️","Interview Preparation":"🎯"};
$("#categoryList").innerHTML=data.categories.map(c=>{let done=c.topics.filter(t=>t.done).length,p=c.topics.length?Math.round(done/c.topics.length*100):0;return `<article class="category-card"><div class="category-top"><span class="category-emoji">${categoryIcons[c.name]||"📚"}</span><button class="mini" onclick="renameCategory('${c.id}')">Edit</button></div><h3>${esc(c.name)}</h3><p>${c.topics.length} learning topics · ${done} completed</p><div class="bar"><i style="width:${p}%"></i></div><div class="category-meta"><span>${p}% complete</span><span>${done}/${c.topics.length}</span></div><div class="item-actions"><button class="mini" onclick="manageTopics('${c.id}')">Manage topics →</button></div></article>`}).join("");
let tasks=data.tasks.filter(t=>taskFilter==="completed"?t.done:!t.done);$("#taskList").innerHTML=tasks.length?tasks.map(t=>card(t.title,`${t.deadline||"No deadline"} · ${t.priority}`,`<button class="mini" onclick="toggleTask('${t.id}')">${t.done?"Undo":"Done"}</button><button class="mini" onclick="editTask('${t.id}')">Edit</button><button class="mini" onclick="deleteItem('tasks','${t.id}')">×</button>`,t.done)).join(""):`<div class="empty">No ${taskFilter} tasks.</div>`;
$("#progressCount").textContent=completed;let total=data.sessions.length,pct=total?Math.round(completed/total*100):0;$("#progressBar").style.width=pct+"%";$("#progressCaption").textContent=`${pct}% of planned sessions completed`;$("#progressRingText").textContent=pct+"%";document.querySelector(".big-ring").style.background=`conic-gradient(var(--purple) ${pct}%,#e9e0fb ${pct}%)`;
$("#categoryProgress").innerHTML=data.categories.map(c=>{let p=c.topics.length?Math.round(c.topics.filter(t=>t.done).length/c.topics.length*100):0;return `<div class="item"><div class="item-main"><strong>${esc(c.name)}</strong><div class="bar"><i style="width:${p}%"></i></div><small>${p}% complete</small></div></div>`}).join("");
let q=($("#noteSearch").value||"").toLowerCase();let notes=data.notes.filter(n=>(n.title+n.body).toLowerCase().includes(q));$("#noteList").innerHTML=notes.length?notes.map(n=>card(n.title,n.body.slice(0,90),`<button class="mini" onclick="editNote('${n.id}')">Edit</button><button class="mini" onclick="deleteItem('notes','${n.id}')">×</button>`)).join(""):`<div class="empty">No notes yet. Save a concept or interview answer.</div>`;
}
function field(label,name,type="text",value="",extra=""){return `<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra} required></label>`}
function selectField(label,name,opts,value){return `<label class="field">${label}<select name="${name}">${opts.map(o=>`<option ${o===value?"selected":""}>${esc(o)}</option>`).join("")}</select></label>`}
function openModal(title,fields,kind,item=null){mode=kind;editing=item;$("#modalTitle").textContent=title;$("#modalFields").innerHTML=fields;$("#modal").showModal()}
function sessionFields(s={}){return field("Topic","topic","text",s.topic||"")+selectField("Category","category",catNames(),s.category||catNames()[0])+field("Date","date","date",s.date||today())+field("Start time","start","time",s.start||"18:00")+field("End time","end","time",s.end||"19:00")+field("Reminder (minutes before)","reminder","number",s.reminder??5,'min="0" max="120"')+selectField("Priority","priority",["High","Medium","Low"],s.priority||"Medium")+field("Description","description","text",s.description||"")}
function addSession(){openModal("Study session",sessionFields(),"session")}
function editSession(id){let s=data.sessions.find(x=>x.id===id);openModal("Edit session",sessionFields(s),"session",s)}
function completeSession(id){let s=data.sessions.find(x=>x.id===id);s.status=s.status==="completed"?"pending":"completed";save();toast(s.status==="completed"?"Nice work! Session completed.":"Session reopened.")}
function deleteItem(key,id){if(confirm("Delete this item?")){data[key]=data[key].filter(x=>x.id!==id);save()}}
function addTask(){openModal("New task",field("Task","title")+field("Deadline","deadline","date",today())+selectField("Priority","priority",["High","Medium","Low"],"Medium"),"task")}
function editTask(id){let t=data.tasks.find(x=>x.id===id);openModal("Edit task",field("Task","title","text",t.title)+field("Deadline","deadline","date",t.deadline)+selectField("Priority","priority",["High","Medium","Low"],t.priority),"task",t)}
function toggleTask(id){let t=data.tasks.find(x=>x.id===id);t.done=!t.done;save()}
function addNote(){openModal("New note",field("Title","title")+`<label class="field">Note<textarea name="body" rows="5" required></textarea></label>`,"note")}
function editNote(id){let n=data.notes.find(x=>x.id===id);openModal("Edit note",field("Title","title","text",n.title)+`<label class="field">Note<textarea name="body" rows="5" required>${esc(n.body)}</textarea></label>`,"note",n)}
function renameCategory(id){let c=data.categories.find(x=>x.id===id);openModal("Edit category",field("Category name","name","text",c.name),"rename",c)}
function manageTopics(id){let c=data.categories.find(x=>x.id===id);let topic=prompt(`Topics in ${c.name}:\n${c.topics.map((t,i)=>`${i+1}. ${t.name}${t.done?" ✓":""}`).join("\n")}\n\nEnter a new topic name to add, or leave blank to cancel:`);if(topic?.trim()){c.topics.push({name:topic.trim(),done:false,priority:"Medium",minutes:30,note:""});save()}}
function addCategory(){openModal("New category",field("Category name","name"),"category")}
$("#editor").addEventListener("submit",e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));if(mode==="session"){let obj={...f,id:editing?.id||uid(),status:editing?.status||"pending"};if(editing)Object.assign(editing,obj);else data.sessions.push(obj)}if(mode==="task"){let obj={...f,id:editing?.id||uid(),done:editing?.done||false};if(editing)Object.assign(editing,obj);else data.tasks.push(obj)}if(mode==="note"){let obj={...f,id:editing?.id||uid()};if(editing)Object.assign(editing,obj);else data.notes.push(obj)}if(mode==="category")data.categories.push({id:uid(),name:f.name,topics:[]});if(mode==="rename")editing.name=f.name;$("#modal").close();save();toast("Saved successfully")});
$("#addSession").onclick=addSession;$("#addTask").onclick=addTask;$("#addNote").onclick=addNote;$("#addCategory").onclick=addCategory;
$("#scheduleDate").onchange=render;$("#noteSearch").oninput=render;$$(".tab").forEach(b=>b.onclick=()=>{taskFilter=b.dataset.filter;$$(".tab").forEach(x=>x.classList.toggle("active",x===b));render()});
$("#dailyTarget").onchange=e=>{data.target=Math.max(1,+e.target.value||6);save()};
$("#askNotify").onclick=async()=>{if(!("Notification"in window)){toast("Notifications are not supported in this browser");return}let p=await Notification.requestPermission();$("#notifications").checked=p==="granted";toast("Notification permission: "+p)};
$("#notifications").onchange=e=>{if(e.target.checked)$("#askNotify").click()};
$("#resetData").onclick=()=>{if(confirm("Clear all VishRise data on this device?")){localStorage.removeItem("prepmate");location.reload()}};
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false});$("#installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null}else toast("Use browser menu → Add to Home screen")};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
render();
