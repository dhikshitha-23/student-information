// ---------- Data (JS arrays, no database) ----------
const load=(k,d)=>JSON.parse(localStorage.getItem(k)||'null')||d;
let students=load('si_students',[
 {id:'S001',name:'Aarav Kumar',dob:'2004-05-12',gender:'Male',nationality:'Indian',blood:'O+',phone:'9876543210',permAddr:'12 Anna Nagar',curAddr:'12 Anna Nagar',city:'Chennai, TN',pin:'600040',country:'India',dept:'CSE',year:'3',enroll:'2022-07-01',status:'Active',gpa:8.6,father:'Ravi Kumar',mother:'Meena Kumar',gContact:'9876500000',gEmail:'ravi@mail.com',relation:'Father'},
 {id:'S002',name:'Priya Sharma',dob:'2005-02-20',gender:'Female',nationality:'Indian',blood:'A+',phone:'9123456780',permAddr:'5 MG Road',curAddr:'Hostel B',city:'Bengaluru, KA',pin:'560001',country:'India',dept:'ECE',year:'2',enroll:'2023-07-01',status:'Active',gpa:9.1,father:'Anil Sharma',mother:'Sunita Sharma',gContact:'9123400000',gEmail:'anil@mail.com',relation:'Father'},
 {id:'S003',name:'Rahul Verma',dob:'2003-11-02',gender:'Male',nationality:'Indian',blood:'B+',phone:'9000011111',permAddr:'8 Park St',curAddr:'8 Park St',city:'Kolkata, WB',pin:'700016',country:'India',dept:'MECH',year:'4',enroll:'2021-07-01',status:'Graduated',gpa:7.4,father:'Suresh Verma',mother:'Rekha Verma',gContact:'9000022222',gEmail:'suresh@mail.com',relation:'Father'}]);
let grades=load('si_grades',[{sid:'S001',subject:'Data Structures',marks:88,grade:'A'},{sid:'S002',subject:'Signals',marks:92,grade:'O'}]);
let attendance=load('si_att',[{sid:'S001',date:'2026-12-01',present:true},{sid:'S002',date:'2026-12-01',present:true},{sid:'S003',date:'2026-12-01',present:false}]);
let fees=load('si_fees',[{sid:'S001',total:50000,paid:30000},{sid:'S002',total:50000,paid:50000},{sid:'S003',total:50000,paid:20000}]);
let users=load('si_users',[{u:'admin',p:'admin123'}]);
let cur=localStorage.getItem('si_cur'),sel=students[0]?.id,regStep=1,regData={};
const save=()=>{['students','grades','att','fees','users'].forEach(k=>0);
 localStorage.setItem('si_students',JSON.stringify(students));localStorage.setItem('si_grades',JSON.stringify(grades));
 localStorage.setItem('si_att',JSON.stringify(attendance));localStorage.setItem('si_fees',JSON.stringify(fees));localStorage.setItem('si_users',JSON.stringify(users));};
const $=s=>document.querySelector(s);
const nameOf=id=>students.find(s=>s.id===id)?.name||id;
const opts=(arr,v)=>arr.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('');
const stuOpts=()=>students.map(s=>`<option value="${s.id}" ${s.id===sel?'selected':''}>${s.id} - ${s.name}</option>`).join('');
const gradeOf=m=>m>=90?'O':m>=80?'A':m>=70?'B':m>=60?'C':m>=50?'D':'F';
const attPct=id=>{const a=attendance.filter(x=>x.sid===id);return a.length?Math.round(a.filter(x=>x.present).length/a.length*100):0};

// ---------- Auth ----------
let regMode=false;
$('#authToggle').onclick=e=>{e.preventDefault();regMode=!regMode;$('#authBtn').textContent=regMode?'Register':'Login';$('#authMsg').textContent=regMode?'Create an account':'Login to continue';$('#authToggle').textContent=regMode?'Have an account? Login':'New user? Register'};
$('#authForm').onsubmit=e=>{e.preventDefault();const u=$('#aUser').value.trim(),p=$('#aPass').value;
 if(regMode){if(users.some(x=>x.u===u))return alert('Username taken');users.push({u,p});save();alert('Registered! Please login.');$('#authToggle').click();return}
 if(!users.some(x=>x.u===u&&x.p===p))return alert('Invalid credentials');
 cur=u;localStorage.setItem('si_cur',u);start()};
$('#logout').onclick=()=>{localStorage.removeItem('si_cur');location.reload()};
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
$('#darkBtn').onclick=()=>document.body.classList.toggle('dark');
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>{go(a.dataset.page);$('#sidebar').classList.remove('open')});
function start(){$('#auth').classList.add('hidden');$('#app').classList.remove('hidden');$('#welcome').textContent='Welcome, '+cur;go('dashboard')}

// ---------- Router ----------
function go(p){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.dataset.page===p));$('#view').innerHTML='';pages[p]()}
const V=h=>$('#view').innerHTML=h;
const pages={
dashboard(){
 const act=students.filter(s=>s.status==='Active').length,avg=(students.reduce((a,s)=>a+ +s.gpa,0)/(students.length||1)).toFixed(2);
 const depts={};students.forEach(s=>depts[s.dept]=(depts[s.dept]||0)+1);
 V(`<h2>Dashboard</h2><div class="stats">
 <div class="stat"><b>${students.length}</b>Total Students</div><div class="stat"><b>${act}</b>Active</div>
 <div class="stat"><b>${avg}</b>Avg CGPA</div><div class="stat"><b>₹${fees.reduce((a,f)=>a+f.total-f.paid,0)}</b>Fees Due</div></div>
 <div class="card" style="margin-top:16px"><h3>Enrollment by Department</h3>${Object.entries(depts).map(([d,n])=>`<p>${d} (${n})<div class="bar"><i style="width:${n/students.length*100}%"></i></div></p>`).join('')}</div>`)},
listing(){
 V(`<h2>Students</h2><div class="card"><div class="toolbar"><input id="q" placeholder="Search name / ID"><select id="fd"><option value="">All Depts</option>${opts(['CSE','ECE','MECH','CIVIL','EEE'])}</select>
 <select id="fy"><option value="">All Years</option>${opts(['1','2','3','4'])}</select><select id="fs"><option value="">All Status</option>${opts(['Active','Inactive','Graduated'])}</select></div>
 <div class="tw"><table><thead><tr><th>ID</th><th>Name</th><th>Dept</th><th>Year</th><th>Status</th><th>CGPA</th><th>Actions</th></tr></thead><tbody id="tb"></tbody></table></div></div>`);
 const draw=()=>{const q=$('#q').value.toLowerCase();
  $('#tb').innerHTML=students.filter(s=>(s.name+s.id).toLowerCase().includes(q)&&(!$('#fd').value||s.dept===$('#fd').value)&&(!$('#fy').value||s.year===$('#fy').value)&&(!$('#fs').value||s.status===$('#fs').value))
  .map(s=>`<tr><td>${s.id}</td><td>${s.name}</td><td>${s.dept}</td><td>${s.year}</td><td><span class="badge">${s.status}</span></td><td>${s.gpa}</td>
  <td><button class="btn small" onclick="sel='${s.id}';go('profile')">View</button> <button class="btn small red" onclick="del('${s.id}')">Delete</button></td></tr>`).join('')||'<tr><td colspan=7>No students found</td></tr>'};
 ['q','fd','fy','fs'].forEach(i=>$('#'+i).oninput=draw);draw()},
register(){
 const f={1:[['name','Full Name'],['dob','Date of Birth','date'],['gender','Gender','sel',['Male','Female','Other']],['nationality','Nationality'],['blood','Blood Group','sel',['A+','A-','B+','B-','O+','O-','AB+','AB-']],['phone','Contact Number']],
 2:[['permAddr','Permanent Address'],['curAddr','Current Address'],['city','City & State'],['pin','Pin Code'],['country','Country']],
 3:[['dept','Department','sel',['CSE','ECE','MECH','CIVIL','EEE']],['year','Year','sel',['1','2','3','4']],['enroll','Enrollment Date','date'],['status','Status','sel',['Active','Inactive','Graduated']],['gpa','GPA/CGPA','number']],
 4:[['father',"Father's Name"],['mother',"Mother's Name"],['gContact','Guardian Contact'],['gEmail','Guardian Email','email'],['relation','Relation']]}[regStep];
 V(`<h2>Student Registration</h2><div class="card"><div class="steps">${['Personal','Address','Academic','Guardian'].map((t,i)=>`<span class="${i+1===regStep?'on':''}">${i+1}. ${t}</span>`).join('')}</div>
 <form id="rf" class="grid">${f.map(([k,l,t,o])=>`<label>${l}${t==='sel'?`<select name="${k}" required>${opts(o,regData[k])}</select>`:`<input name="${k}" type="${t||'text'}" ${t==='number'?'step=0.01 max=10':''} value="${regData[k]||''}" required>`}</label>`).join('')}
 <div style="grid-column:1/-1">${regStep>1?'<button type="button" class="btn red" id="bk">Back</button> ':''}<button class="btn">${regStep<4?'Next':'Submit'}</button></div></form></div>`);
 if($('#bk'))$('#bk').onclick=()=>{Object.assign(regData,Object.fromEntries(new FormData($('#rf'))));regStep--;go('register')};
 $('#rf').onsubmit=e=>{e.preventDefault();Object.assign(regData,Object.fromEntries(new FormData(e.target)));
  if(regStep<4){regStep++;return go('register')}
  const id='S'+String(students.length+1).padStart(3,'0');students.push({id,...regData});fees.push({sid:id,total:50000,paid:0});save();regData={};regStep=1;sel=id;alert('Student '+id+' registered!');go('listing')}},
profile(){
 const s=students.find(x=>x.id===sel);if(!s)return V('<h2>No student selected</h2>');
 const rows=Object.entries(s).map(([k,v])=>`<label>${k}<input name="${k}" value="${v}" ${k==='id'?'readonly':''}></label>`).join('');
 V(`<h2>Student Profile</h2><div class="card"><select id="ps">${stuOpts()}</select></div><form id="pf" class="card grid">${rows}<div style="grid-column:1/-1"><button class="btn">Save Changes</button></div></form>`);
 $('#ps').onchange=e=>{sel=e.target.value;go('profile')};
 $('#pf').onsubmit=e=>{e.preventDefault();Object.assign(s,Object.fromEntries(new FormData(e.target)));save();alert('Profile updated')}},
academic(){
 V(`<h2>Academic Records</h2><div class="card"><div class="toolbar"><select id="as">${stuOpts()}</select><input id="sub" placeholder="Subject"><input id="mk" type="number" max="100" placeholder="Marks"><button class="btn" id="add">Add</button></div>
 <div class="tw"><table><thead><tr><th>Subject</th><th>Marks</th><th>Grade</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`);
 const draw=()=>{sel=$('#as').value;$('#tb').innerHTML=grades.map((g,i)=>g.sid===sel?`<tr><td>${g.subject}</td><td>${g.marks}</td><td>${g.grade}</td><td><button class="btn small red" onclick="grades.splice(${i},1);save();go('academic')">X</button></td></tr>`:'').join('')};
 $('#as').onchange=draw;draw();
 $('#add').onclick=()=>{const m=+$('#mk').value;if(!$('#sub').value||isNaN(m)||$('#mk').value==='')return alert('Enter subject and marks');grades.push({sid:sel,subject:$('#sub').value,marks:m,grade:gradeOf(m)});save();go('academic')}},
attendance(){
 V(`<h2>Attendance</h2><div class="card"><div class="toolbar"><input type="date" id="ad" value="${new Date().toISOString().slice(0,10)}"><button class="btn" id="mark">Save Attendance</button></div>
 <div class="tw"><table><thead><tr><th>Student</th><th>Present</th><th>Overall %</th></tr></thead><tbody>${students.map(s=>`<tr><td>${s.name}</td><td><input type="checkbox" data-id="${s.id}" checked style="width:auto"></td><td>${attPct(s.id)}%</td></tr>`).join('')}</tbody></table></div></div>`);
 $('#mark').onclick=()=>{const d=$('#ad').value;attendance=attendance.filter(a=>a.date!==d);document.querySelectorAll('[data-id]').forEach(c=>attendance.push({sid:c.dataset.id,date:d,present:c.checked}));save();alert('Attendance saved');go('attendance')}},
fees(){
 V(`<h2>Fee Management</h2><div class="card"><div class="tw"><table><thead><tr><th>Student</th><th>Total</th><th>Paid</th><th>Due</th><th>Pay</th></tr></thead><tbody>${fees.map((f,i)=>`<tr><td>${nameOf(f.sid)}</td><td>₹${f.total}</td><td>₹${f.paid}</td><td>₹${f.total-f.paid}</td>
 <td><input id="p${i}" type="number" placeholder="Amount" style="width:110px"> <button class="btn small" onclick="pay(${i})">Pay</button></td></tr>`).join('')}</tbody></table></div></div>`)},
reports(){
 V(`<h2>Reports</h2><div class="card"><button class="btn" id="csv">⬇ Export Students CSV</button></div>
 <div class="card"><h3>Student Report</h3><div class="tw"><table><thead><tr><th>Name</th><th>Dept</th><th>CGPA</th><th>Attendance</th><th>Fee Due</th></tr></thead><tbody>${students.map(s=>`<tr><td>${s.name}</td><td>${s.dept}</td><td>${s.gpa}</td><td>${attPct(s.id)}%</td><td>₹${(fees.find(f=>f.sid===s.id)||{total:0,paid:0}).total-(fees.find(f=>f.sid===s.id)||{paid:0}).paid}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="card"><h3>Demographics</h3>${['gender','dept','status'].map(k=>`<p><b>${k}:</b> ${Object.entries(students.reduce((a,s)=>(a[s[k]]=(a[s[k]]||0)+1,a),{})).map(([x,n])=>x+' ('+n+')').join(', ')}</p>`).join('')}</div>`);
 $('#csv').onclick=()=>{const k=Object.keys(students[0]||{});const t=[k.join(','),...students.map(s=>k.map(c=>`"${s[c]}"`).join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='students.csv';a.click()}}
};
function del(id){if(!confirm('Delete '+id+'?'))return;students=students.filter(s=>s.id!==id);grades=grades.filter(g=>g.sid!==id);fees=fees.filter(f=>f.sid!==id);attendance=attendance.filter(a=>a.sid!==id);save();go('listing')}
function pay(i){const v=+$('#p'+i).value;if(!v||v<=0)return alert('Enter a valid amount');fees[i].paid=Math.min(fees[i].total,fees[i].paid+v);save();go('fees')}
if(cur&&users.some(u=>u.u===cur))start();
