(() => {
  'use strict';

  const STORAGE_KEY = 'nigehbaanUniCareV1';
  const SESSION_KEY = 'nigehbaanUniCareSessionV1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const uid = prefix => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const nowIso = () => new Date().toISOString();
  const daysAgo = days => new Date(Date.now() - days * 86400000).toISOString();
  const fmtDate = value => new Intl.DateTimeFormat('en-GB', {day:'2-digit', month:'short', year:'numeric'}).format(new Date(value));
  const fmtDateTime = value => new Intl.DateTimeFormat('en-GB', {day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'}).format(new Date(value));

  const DEPARTMENTS = [
    {id:'electrical', name:'Electrical Maintenance', icon:'bi-lightning-charge'},
    {id:'it', name:'Computer & IT', icon:'bi-pc-display'},
    {id:'av', name:'Projector & AV', icon:'bi-projector'},
    {id:'facilities', name:'Furniture & Facilities', icon:'bi-building'},
    {id:'plumbing', name:'Water & Plumbing', icon:'bi-droplet'}
  ];
  const CATEGORIES = [
    {id:'electrical', name:'Electrical', departmentId:'electrical'},
    {id:'computer', name:'Computer / IT', departmentId:'it'},
    {id:'projector', name:'Projector / AV', departmentId:'av'},
    {id:'furniture', name:'Furniture', departmentId:'facilities'},
    {id:'water', name:'Water Supply', departmentId:'plumbing'}
  ];
  const BUILDINGS = ['Main Academic Block','Computer Labs','Library Block','Science Block','Administration Block','Auditorium','Cafeteria','Hostel Block'];
  const STATUSES = {
    submitted:'Submitted', assigned:'Assigned', in_progress:'In Progress', resolved:'Resolved', completed:'Completed', rejected:'Rejected'
  };
  const ROLE_LABELS = {student:'Student', admin:'Administrator', staff:'Maintenance Staff'};

  function seedState() {
    const users = [
      {id:'u-student', name:'Demo Student', email:'student@unicare.edu', password:'Student@123', role:'student', status:'active', registrationNo:'DEMO-001', program:'BS Software Engineering', createdAt:daysAgo(30)},
      {id:'u-student-2', name:'Student User 2', email:'student2@unicare.edu', password:'Student@123', role:'student', status:'active', registrationNo:'DEMO-002', program:'BS Computer Science', createdAt:daysAgo(24)},
      {id:'u-admin', name:'Campus Administrator', email:'admin@unicare.edu', password:'Admin@123', role:'admin', status:'active', duty:'Complaints Manager', createdAt:daysAgo(60)},
      {id:'u-staff-electrical', name:'Electrical Staff', email:'staff@unicare.edu', password:'Staff@123', role:'staff', status:'active', departmentId:'electrical', duty:'Electrical Maintenance Lead', createdAt:daysAgo(55)},
      {id:'u-staff-it', name:'IT Support Staff', email:'itstaff@unicare.edu', password:'Staff@123', role:'staff', status:'active', departmentId:'it', duty:'Computer Lab Support', createdAt:daysAgo(50)},
      {id:'u-staff-av', name:'AV Support Staff', email:'avstaff@unicare.edu', password:'Staff@123', role:'staff', status:'active', departmentId:'av', duty:'Classroom AV Support', createdAt:daysAgo(48)},
      {id:'u-staff-facilities', name:'Facilities Staff', email:'facilities@unicare.edu', password:'Staff@123', role:'staff', status:'active', departmentId:'facilities', duty:'Furniture & Facilities Lead', createdAt:daysAgo(46)},
      {id:'u-staff-plumbing', name:'Plumbing Staff', email:'plumbing@unicare.edu', password:'Staff@123', role:'staff', status:'active', departmentId:'plumbing', duty:'Water Systems Technician', createdAt:daysAgo(44)}
    ];
    const makeTimeline = (created, events) => events.map((event, index) => ({
      id:`t-${created}-${index}`, status:event[0], message:event[1], actor:event[2], createdAt:daysAgo(event[3])
    }));
    const complaints = [
      {
        id:'c-128', reference:'UC-2026-000128', title:'Ceiling fan not working', description:'The ceiling fan near the front row has stopped working. The classroom becomes very warm during lectures.', category:'electrical', building:'Main Academic Block', room:'Room 204', priority:'high', status:'in_progress', studentId:'u-student', studentName:'Demo Student', departmentId:'electrical', assignedTo:'u-staff-electrical', photo:'assets/images/campus-students.jpg', createdAt:daysAgo(2), updatedAt:daysAgo(0.2),
        timeline:makeTimeline('128',[['submitted','Complaint submitted by student.','Demo Student',2],['assigned','Assigned to Electrical Maintenance.','Campus Administrator',1.6],['in_progress','Technician inspected the fan and ordered a replacement capacitor.','Electrical Staff',0.2]]),
        comments:[
          {id:'m-1', authorId:'u-admin', authorName:'Campus Administrator', role:'admin', message:'Your complaint has been assigned to the Electrical Maintenance department.', createdAt:daysAgo(1.6)},
          {id:'m-2', authorId:'u-staff-electrical', authorName:'Electrical Staff', role:'staff', message:'We inspected the fan today. The capacitor is faulty and replacement work is in progress.', createdAt:daysAgo(0.2)}
        ]
      },
      {
        id:'c-127', reference:'UC-2026-000127', title:'Projector display is blurred', description:'The projector image is blurred even after focusing. Text on slides is difficult to read from the back rows.', category:'projector', building:'Main Academic Block', room:'Room 118', priority:'medium', status:'assigned', studentId:'u-student', studentName:'Demo Student', departmentId:'av', assignedTo:'u-staff-av', photo:'', createdAt:daysAgo(3), updatedAt:daysAgo(2),
        timeline:makeTimeline('127',[['submitted','Complaint submitted by student.','Demo Student',3],['assigned','Assigned to Projector & AV.','Campus Administrator',2]]),
        comments:[{id:'m-3', authorId:'u-admin', authorName:'Campus Administrator', role:'admin', message:'The AV team will check the projector lens and alignment.', createdAt:daysAgo(2)}]
      },
      {
        id:'c-126', reference:'UC-2026-000126', title:'Water cooler leakage', description:'Water is leaking from the base of the cooler and spreading across the floor.', category:'water', building:'Library Block', room:'Ground Floor', priority:'urgent', status:'submitted', studentId:'u-student-2', studentName:'Student User 2', departmentId:'plumbing', assignedTo:'', photo:'', createdAt:daysAgo(0.4), updatedAt:daysAgo(0.4),
        timeline:makeTimeline('126',[['submitted','Complaint submitted by student.','Student User 2',0.4]]), comments:[]
      },
      {
        id:'c-125', reference:'UC-2026-000125', title:'Broken chair in classroom', description:'One chair has a broken leg and is unsafe to use.', category:'furniture', building:'Science Block', room:'Room 312', priority:'medium', status:'resolved', studentId:'u-student', studentName:'Demo Student', departmentId:'facilities', assignedTo:'u-staff-facilities', photo:'', createdAt:daysAgo(6), updatedAt:daysAgo(1),
        timeline:makeTimeline('125',[['submitted','Complaint submitted by student.','Demo Student',6],['assigned','Assigned to Furniture & Facilities.','Campus Administrator',5],['in_progress','Replacement chair requested from store.','Facilities Staff',3],['resolved','Broken chair replaced and removed from classroom.','Facilities Staff',1]]),
        comments:[{id:'m-4', authorId:'u-staff-facilities', authorName:'Facilities Staff', role:'staff', message:'The damaged chair has been replaced. Please confirm from your side.', createdAt:daysAgo(1)}]
      },
      {
        id:'c-124', reference:'UC-2026-000124', title:'Computer lab system not starting', description:'System number 14 does not power on. The power cable and socket were checked.', category:'computer', building:'Computer Labs', room:'Lab 2', priority:'high', status:'completed', studentId:'u-student-2', studentName:'Student User 2', departmentId:'it', assignedTo:'u-staff-it', photo:'', createdAt:daysAgo(9), updatedAt:daysAgo(4),
        timeline:makeTimeline('124',[['submitted','Complaint submitted by student.','Student User 2',9],['assigned','Assigned to Computer & IT.','Campus Administrator',8],['in_progress','Power supply replaced for testing.','IT Support Staff',6],['resolved','System is working normally.','IT Support Staff',5],['completed','Administrator verified and closed the complaint.','Campus Administrator',4]]), comments:[]
      },
      {
        id:'c-123', reference:'UC-2026-000123', title:'Classroom lights flickering', description:'Two tube lights flicker continuously during the evening class.', category:'electrical', building:'Main Academic Block', room:'Room 226', priority:'low', status:'assigned', studentId:'u-student-2', studentName:'Student User 2', departmentId:'electrical', assignedTo:'u-staff-electrical', photo:'', createdAt:daysAgo(5), updatedAt:daysAgo(4),
        timeline:makeTimeline('123',[['submitted','Complaint submitted by student.','Student User 2',5],['assigned','Assigned to Electrical Maintenance.','Campus Administrator',4]]), comments:[]
      }
    ];
    const notifications = [
      {id:'n-1', userId:'u-student', complaintId:'c-128', message:'Electrical Staff replied to UC-2026-000128.', isRead:false, createdAt:daysAgo(0.2)},
      {id:'n-2', userId:'u-admin', complaintId:'c-126', message:'New urgent complaint UC-2026-000126 needs assignment.', isRead:false, createdAt:daysAgo(0.4)},
      {id:'n-3', userId:'u-staff-electrical', complaintId:'c-128', message:'UC-2026-000128 is assigned to you.', isRead:false, createdAt:daysAgo(1.6)}
    ];
    return {users, complaints, notifications, counter:129, departments:DEPARTMENTS};
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.users) && Array.isArray(saved.complaints)) return saved;
    } catch (error) { /* use seed below */ }
    const seeded = seedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  let state = loadState();
  let currentUser = null;
  let selectedRole = 'student';
  let currentView = 'overview';
  let complaintFilters = {search:'', status:'all', category:'all', department:'all'};
  let userFilters = {search:'', role:'all', status:'all'};
  let authModal;
  let complaintModal;

  const saveState = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const departmentName = id => state.departments.find(d => d.id === id)?.name || 'Not assigned';
  const categoryName = id => CATEGORIES.find(c => c.id === id)?.name || id;
  const userById = id => state.users.find(u => u.id === id);
  const initials = name => String(name || 'U').split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase();
  const statusBadge = status => `<span class="status-badge status-${esc(status)}">${esc(STATUSES[status] || status)}</span>`;
  const priorityBadge = priority => `<span class="priority-badge priority-${esc(priority)}">${esc(priority)}</span>`;

  function toast(title, message, icon = 'bi-check-circle-fill') {
    const id = uid('toast');
    $('#toastContainer').insertAdjacentHTML('beforeend', `
      <div class="toast align-items-center text-bg-dark border-0" id="${id}" role="status" aria-live="polite">
        <div class="d-flex"><div class="toast-body"><i class="bi ${icon} text-warning me-2"></i><strong>${esc(title)}</strong><br><span class="small">${esc(message)}</span></div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>
      </div>`);
    const element = document.getElementById(id);
    bootstrap.Toast.getOrCreateInstance(element, {delay:4200}).show();
    element.addEventListener('hidden.bs.toast', () => element.remove());
  }

  function notify(userIds, complaintId, message) {
    [...new Set(userIds.filter(Boolean))].forEach(userId => {
      if (currentUser && userId === currentUser.id) return;
      state.notifications.unshift({id:uid('n'), userId, complaintId, message, isRead:false, createdAt:nowIso()});
    });
  }
  const adminIds = () => state.users.filter(u => u.role === 'admin' && u.status === 'active').map(u => u.id);
  const departmentStaffIds = departmentId => state.users.filter(u => u.role === 'staff' && u.status === 'active' && u.departmentId === departmentId).map(u => u.id);

  function visibleComplaints() {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return [...state.complaints];
    if (currentUser.role === 'student') return state.complaints.filter(c => c.studentId === currentUser.id);
    return state.complaints.filter(c => c.departmentId === currentUser.departmentId || c.assignedTo === currentUser.id);
  }
  function canViewComplaint(complaint) {
    if (!currentUser || !complaint) return false;
    return currentUser.role === 'admin' || complaint.studentId === currentUser.id || complaint.departmentId === currentUser.departmentId || complaint.assignedTo === currentUser.id;
  }

  function setAuthRole(role) {
    selectedRole = role;
    $$('.role-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.role === role));
    const copy = {
      student:['Student Login','Sign in to report and track your maintenance complaints.','Login as Student','New student?','Create Student Account'],
      admin:['Administrator Login','Sign in to assign complaints, manage users and monitor campus maintenance.','Login as Administrator','New administrator?','Request Admin Account'],
      staff:['Maintenance Staff Login','Sign in to view your department tasks and update repair progress.','Login as Staff','New maintenance staff?','Request Staff Account']
    }[role];
    $('#authTitle').textContent = copy[0];
    $('#authSubtitle').textContent = copy[1];
    $('#loginSubmit').textContent = copy[2];
    $('#registerPrompt').textContent = copy[3];
    $('#registerToggle').textContent = copy[4];
    $$('.student-field').forEach(el => el.classList.toggle('d-none', role !== 'student'));
    $$('.staff-field').forEach(el => el.classList.toggle('d-none', role !== 'staff'));
    $$('.admin-field').forEach(el => el.classList.toggle('d-none', role !== 'admin'));
    $('#approvalNote').classList.toggle('d-none', role === 'student');
    $('#registerSubmit').textContent = role === 'student' ? 'Register & Continue' : 'Submit Approval Request';
    $('#loginMessage').textContent = '';
    $('#registerMessage').textContent = '';
  }

  function openAuth(role = 'student') {
    setAuthRole(role);
    authModal.show();
  }

  function startSession(user) {
    currentUser = user;
    complaintFilters = {search:'', status:'all', category:'all', department:'all'};
    userFilters = {search:'', role:'all', status:'all'};
    localStorage.setItem(SESSION_KEY, user.id);
    $('#landingView').classList.add('d-none');
    $('#appView').classList.remove('d-none');
    currentView = 'overview';
    renderShell();
    renderView();
    window.scrollTo({top:0, behavior:'smooth'});
  }
  function endSession(showLanding = true) {
    currentUser = null;
    localStorage.removeItem(SESSION_KEY);
    $('#appView').classList.add('d-none');
    if (showLanding) $('#landingView').classList.remove('d-none');
    const authBtn = $('#landingAuthBtn');
    if (authBtn) authBtn.innerHTML = 'Sign In <i class="bi bi-arrow-up-right ms-1"></i>';
    window.scrollTo({top:0});
  }
  function showLandingKeepingSession() {
    $('#appView').classList.add('d-none');
    $('#landingView').classList.remove('d-none');
    const authBtn = $('#landingAuthBtn');
    if (authBtn && currentUser) authBtn.innerHTML = 'Open Dashboard <i class="bi bi-arrow-up-right ms-1"></i>';
    window.scrollTo({top:0});
  }
  function restoreSession() {
    const id = localStorage.getItem(SESSION_KEY);
    const user = state.users.find(u => u.id === id && u.status === 'active');
    if (user) startSession(user);
  }

  function navItems() {
    if (!currentUser) return [];
    if (currentUser.role === 'student') return [
      ['overview','Overview','bi-grid'],['new','New Complaint','bi-plus-circle'],['complaints','My Complaints','bi-clipboard-check'],['notifications','Notifications','bi-bell'],['profile','Profile','bi-person']
    ];
    if (currentUser.role === 'admin') return [
      ['overview','Overview','bi-grid'],['complaints','All Complaints','bi-clipboard-check'],['users','Users & Duties','bi-people'],['departments','Departments','bi-diagram-3'],['notifications','Notifications','bi-bell']
    ];
    return [
      ['overview','Overview','bi-grid'],['queue','Department Queue','bi-tools'],['history','Work History','bi-clock-history'],['notifications','Notifications','bi-bell'],['profile','Profile','bi-person']
    ];
  }

  function renderShell() {
    if (!currentUser) return;
    $('#sidebarUser').innerHTML = `
      <span class="role-pill">${esc(ROLE_LABELS[currentUser.role])}</span>
      <strong>${esc(currentUser.name)}</strong>
      <span>${esc(currentUser.email)}</span>
      ${currentUser.departmentId ? `<span>${esc(departmentName(currentUser.departmentId))}</span>` : ''}
      ${currentUser.duty ? `<span>${esc(currentUser.duty)}</span>` : ''}`;
    const buttons = navItems().map(([view,label,icon]) => `<button type="button" data-view="${view}" class="${currentView === view ? 'active' : ''}"><i class="bi ${icon}"></i><span>${label}</span></button>`).join('');
    $('#sidebarNav').innerHTML = buttons;
    $('#mobileNav').innerHTML = buttons;
    const unread = state.notifications.filter(n => n.userId === currentUser.id && !n.isRead).length;
    const badge = $('#notificationCount');
    badge.textContent = unread;
    badge.classList.toggle('d-none', unread === 0);
  }

  function setHeading(kicker, title) {
    $('#topbarKicker').textContent = kicker;
    $('#topbarTitle').textContent = title;
  }

  function statCards(items) {
    return `<div class="row g-3 my-1">${items.map(([icon,value,label]) => `
      <div class="col-6 col-xl-3"><div class="stat-card"><span class="stat-icon"><i class="bi ${icon}"></i></span><strong>${value}</strong><span>${label}</span></div></div>`).join('')}</div>`;
  }

  function complaintCard(complaint) {
    return `<div class="col-md-6 col-xxl-4"><article class="complaint-card">
      <div class="d-flex justify-content-between align-items-start gap-2">${statusBadge(complaint.status)}${priorityBadge(complaint.priority)}</div>
      <h3>${esc(complaint.title)}</h3>
      <p class="text-secondary mb-3">${esc(complaint.description.slice(0, 130))}${complaint.description.length > 130 ? '…' : ''}</p>
      <div class="complaint-meta">
        <span><i class="bi bi-upc-scan me-1"></i>${esc(complaint.reference)}</span>
        <span><i class="bi bi-tag me-1"></i>${esc(categoryName(complaint.category))}</span>
        <span><i class="bi bi-geo-alt me-1"></i>${esc(complaint.building)} · ${esc(complaint.room)}</span>
        <span><i class="bi bi-diagram-3 me-1"></i>${esc(departmentName(complaint.departmentId))}</span>
      </div>
      <div class="d-flex justify-content-between align-items-center mt-4">
        <small class="text-secondary fw-bold">${fmtDate(complaint.createdAt)}</small>
        <button class="btn btn-dark rounded-pill px-3 fw-bold" data-action="view-complaint" data-id="${complaint.id}">View & Reply <i class="bi bi-arrow-right ms-1"></i></button>
      </div>
    </article></div>`;
  }
  function complaintGrid(complaints) {
    if (!complaints.length) return `<div class="panel empty-state"><i class="bi bi-clipboard-check"></i><h3>No complaints found</h3><p>Try another search or filter, or submit a new complaint.</p></div>`;
    return `<div class="row g-3">${complaints.map(complaintCard).join('')}</div>`;
  }
  function filteredComplaints(list) {
    const search = complaintFilters.search.trim().toLowerCase();
    return list.filter(c => {
      const haystack = `${c.reference} ${c.title} ${c.description} ${c.building} ${c.room} ${c.studentName}`.toLowerCase();
      return (!search || haystack.includes(search)) &&
        (complaintFilters.status === 'all' || c.status === complaintFilters.status) &&
        (complaintFilters.category === 'all' || c.category === complaintFilters.category) &&
        (complaintFilters.department === 'all' || c.departmentId === complaintFilters.department);
    }).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  function filterBar(showDepartment = true) {
    return `<div class="panel mb-3"><div class="filter-bar">
      <div><label class="form-label fw-bold" for="filterSearch">Search</label><input class="form-control" id="filterSearch" placeholder="Reference, title, building or student" value="${esc(complaintFilters.search)}"></div>
      <div><label class="form-label fw-bold" for="filterStatus">Status</label><select class="form-select" id="filterStatus"><option value="all">All statuses</option>${Object.entries(STATUSES).map(([value,label]) => `<option value="${value}" ${complaintFilters.status === value ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
      <div><label class="form-label fw-bold" for="filterCategory">Category</label><select class="form-select" id="filterCategory"><option value="all">All categories</option>${CATEGORIES.map(c => `<option value="${c.id}" ${complaintFilters.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
      <div class="${showDepartment ? '' : 'd-none'}"><label class="form-label fw-bold" for="filterDepartment">Department</label><select class="form-select" id="filterDepartment"><option value="all">All departments</option>${state.departments.map(d => `<option value="${d.id}" ${complaintFilters.department === d.id ? 'selected' : ''}>${d.name}</option>`).join('')}</select></div>
    </div></div>`;
  }
  function bindFilters(list) {
    const update = () => {
      complaintFilters.search = $('#filterSearch')?.value || '';
      complaintFilters.status = $('#filterStatus')?.value || 'all';
      complaintFilters.category = $('#filterCategory')?.value || 'all';
      complaintFilters.department = $('#filterDepartment')?.value || 'all';
      const target = $('#complaintList');
      if (target) target.innerHTML = complaintGrid(filteredComplaints(list));
    };
    ['filterSearch','filterStatus','filterCategory','filterDepartment'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(id === 'filterSearch' ? 'input' : 'change', update);
    });
  }

  function barChart(title, rows) {
    const max = Math.max(1, ...rows.map(row => row[1]));
    return `<div class="panel h-100"><h3 class="panel-title">${esc(title)}</h3><p class="panel-subtitle">Live count from complaint records.</p>
      ${rows.map(([label,value]) => `<div class="bar-row"><span class="fw-bold small">${esc(label)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(4, value / max * 100)}%"></div></div><strong>${value}</strong></div>`).join('')}
    </div>`;
  }

  function renderOverview() {
    const list = visibleComplaints();
    const active = list.filter(c => ['submitted','assigned','in_progress'].includes(c.status)).length;
    const resolved = list.filter(c => ['resolved','completed'].includes(c.status)).length;
    const urgent = list.filter(c => c.priority === 'urgent' && !['completed','rejected'].includes(c.status)).length;
    const pendingUsers = state.users.filter(u => u.status === 'pending').length;
    setHeading(ROLE_LABELS[currentUser.role], currentUser.role === 'admin' ? 'Management Overview' : currentUser.role === 'staff' ? 'Maintenance Overview' : 'Student Overview');
    const heroAction = currentUser.role === 'student'
      ? `<button class="btn btn-orange rounded-pill px-4 py-2 fw-bold" data-go-view="new">Report a Problem <i class="bi bi-arrow-right ms-1"></i></button>`
      : currentUser.role === 'admin'
        ? `<button class="btn btn-orange rounded-pill px-4 py-2 fw-bold" data-go-view="complaints">Review Complaints <i class="bi bi-arrow-right ms-1"></i></button>`
        : `<button class="btn btn-orange rounded-pill px-4 py-2 fw-bold" data-go-view="queue">Open Department Queue <i class="bi bi-arrow-right ms-1"></i></button>`;
    $('#appContent').innerHTML = `
      <section class="dashboard-hero">
        <p class="eyebrow text-white"><span></span> Barani Institute of Sciences · Sahiwal</p>
        <h2>${currentUser.role === 'student' ? 'Report it. Track it. See it resolved.' : currentUser.role === 'admin' ? 'Every complaint. Every department. One control room.' : 'Your department tasks, clearly organised.'}</h2>
        <p>${currentUser.role === 'student' ? 'Submit a photo and exact location, then follow replies and status updates from management and the relevant department.' : currentUser.role === 'admin' ? 'Assign work, reply to students, approve accounts, manage duties and monitor pending or completed maintenance.' : 'See complaints for your department, reply to students and update repair progress with remarks.'}</p>
        ${heroAction}
      </section>
      ${statCards([
        ['bi-clipboard-data', list.length, currentUser.role === 'student' ? 'My complaints' : 'Visible complaints'],
        ['bi-hourglass-split', active, 'Active / pending'],
        ['bi-check2-circle', resolved, 'Resolved / completed'],
        [currentUser.role === 'admin' ? 'bi-person-check' : 'bi-exclamation-triangle', currentUser.role === 'admin' ? pendingUsers : urgent, currentUser.role === 'admin' ? 'Accounts awaiting approval' : 'Urgent active']
      ])}
      <div class="row g-3 mt-1">
        <div class="col-lg-6">${barChart('Complaints by status', Object.entries(STATUSES).map(([key,label]) => [label, list.filter(c => c.status === key).length]))}</div>
        <div class="col-lg-6">${barChart('Complaints by category', CATEGORIES.map(cat => [cat.name, list.filter(c => c.category === cat.id).length]))}</div>
      </div>
      <div class="d-flex justify-content-between align-items-center mt-4 mb-3"><h3 class="panel-title mb-0">Recent complaints</h3><button class="btn btn-outline-dark rounded-pill fw-bold" data-go-view="${currentUser.role === 'staff' ? 'queue' : 'complaints'}">View all</button></div>
      ${complaintGrid([...list].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0,3))}
    `;
  }

  function renderComplaintsView(title = 'Complaints', list = visibleComplaints()) {
    setHeading(ROLE_LABELS[currentUser.role], title);
    $('#appContent').innerHTML = `${filterBar(currentUser.role !== 'staff')}<div id="complaintList">${complaintGrid(filteredComplaints(list))}</div>`;
    bindFilters(list);
  }

  function renderNewComplaint() {
    setHeading('Student', 'Report a Problem');
    $('#appContent').innerHTML = `
      <div class="row g-3">
        <div class="col-xl-8">
          <form class="panel" id="complaintForm" novalidate>
            <h3 class="panel-title">New maintenance complaint</h3>
            <p class="panel-subtitle">Add a clear photo and exact location so the relevant department can act quickly.</p>
            <div class="row g-3">
              <div class="col-12"><label class="form-label fw-bold" for="complaintTitle">Problem title</label><input class="form-control" id="complaintTitle" maxlength="90" placeholder="e.g. Ceiling fan not working" required></div>
              <div class="col-md-6"><label class="form-label fw-bold" for="complaintCategory">Category</label><select class="form-select" id="complaintCategory" required>${CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
              <div class="col-md-6"><label class="form-label fw-bold" for="complaintPriority">Priority</label><select class="form-select" id="complaintPriority"><option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div>
              <div class="col-md-6"><label class="form-label fw-bold" for="complaintBuilding">Building</label><select class="form-select" id="complaintBuilding" required>${BUILDINGS.map(b => `<option>${b}</option>`).join('')}</select></div>
              <div class="col-md-6"><label class="form-label fw-bold" for="complaintRoom">Room / exact place</label><input class="form-control" id="complaintRoom" placeholder="e.g. Room 204, near front row" required></div>
              <div class="col-12"><label class="form-label fw-bold" for="complaintDescription">Description</label><textarea class="form-control" id="complaintDescription" rows="5" maxlength="900" placeholder="Explain what is damaged, since when, and how it affects students." required></textarea></div>
              <div class="col-12">
                <label class="form-label fw-bold" for="complaintPhoto">Photo of the problem <span class="text-secondary fw-normal">(optional, max 5 MB)</span></label>
                <label class="upload-box w-100" for="complaintPhoto"><i class="bi bi-cloud-arrow-up"></i><strong class="d-block mt-2">Tap to upload a photo</strong><span class="text-secondary small">JPG, PNG or WebP. The image will be compressed for faster loading.</span></label>
                <input class="d-none" type="file" id="complaintPhoto" accept="image/png,image/jpeg,image/webp">
                <img class="photo-preview mt-3" id="photoPreview" alt="Selected complaint photo preview">
              </div>
            </div>
            <p class="form-message mt-3" id="complaintMessage" role="alert"></p>
            <button class="btn btn-orange btn-lg rounded-pill px-5 fw-bold" type="submit">Submit Complaint <i class="bi bi-send ms-2"></i></button>
          </form>
        </div>
        <div class="col-xl-4">
          <div class="panel h-100">
            <h3 class="panel-title">What happens next?</h3>
            <div class="process-list">
              <div><span>01</span><div><h3>Reference number</h3><p>You immediately receive a unique tracking reference.</p></div></div>
              <div><span>02</span><div><h3>Management review</h3><p>Administration verifies and assigns the relevant department.</p></div></div>
              <div><span>03</span><div><h3>Replies &amp; tracking</h3><p>Management and department staff can reply inside your complaint.</p></div></div>
            </div>
            <img src="assets/images/campus-lawn.jpg" class="img-fluid rounded-4 mt-3" alt="Barani Institute of Sciences Sahiwal campus lawn">
          </div>
        </div>
      </div>`;
    let photoData = '';
    $('#complaintPhoto').addEventListener('change', async event => {
      const file = event.target.files[0];
      const message = $('#complaintMessage');
      if (!file) return;
      if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
        message.className = 'form-message mt-3 error';
        message.textContent = 'Please choose a JPG, PNG or WebP image smaller than 5 MB.';
        event.target.value = '';
        return;
      }
      photoData = await compressImage(file);
      const preview = $('#photoPreview');
      preview.src = photoData;
      preview.classList.add('show');
      message.textContent = '';
    });
    $('#complaintForm').addEventListener('submit', event => {
      event.preventDefault();
      const title = $('#complaintTitle').value.trim();
      const description = $('#complaintDescription').value.trim();
      const room = $('#complaintRoom').value.trim();
      const message = $('#complaintMessage');
      if (!title || !description || !room) {
        message.className = 'form-message mt-3 error';
        message.textContent = 'Please complete the title, exact place and description.';
        return;
      }
      const category = CATEGORIES.find(c => c.id === $('#complaintCategory').value);
      const reference = `UC-${new Date().getFullYear()}-${String(state.counter++).padStart(6,'0')}`;
      const complaint = {
        id:uid('c'), reference, title, description, category:category.id,
        building:$('#complaintBuilding').value, room, priority:$('#complaintPriority').value,
        status:'submitted', studentId:currentUser.id, studentName:currentUser.name,
        departmentId:category.departmentId, assignedTo:'', photo:photoData,
        createdAt:nowIso(), updatedAt:nowIso(),
        timeline:[{id:uid('t'), status:'submitted', message:'Complaint submitted by student.', actor:currentUser.name, createdAt:nowIso()}],
        comments:[]
      };
      state.complaints.unshift(complaint);
      notify([...adminIds(), ...departmentStaffIds(category.departmentId)], complaint.id, `New complaint ${reference}: ${title}`);
      saveState(); renderShell();
      toast('Complaint submitted', `Your reference number is ${reference}.`);
      currentView = 'complaints'; renderShell(); renderView();
      setTimeout(() => openComplaint(complaint.id), 150);
    });
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, 1100 / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', .82));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function addTimeline(complaint, status, message) {
    complaint.timeline.unshift({id:uid('t'), status, message, actor:currentUser.name, createdAt:nowIso()});
    complaint.updatedAt = nowIso();
  }
  function complaintParticipants(complaint) {
    return [complaint.studentId, complaint.assignedTo, ...adminIds(), ...departmentStaffIds(complaint.departmentId)];
  }

  function openComplaint(id) {
    const complaint = state.complaints.find(c => c.id === id);
    if (!complaint || !canViewComplaint(complaint)) { toast('Access restricted', 'You cannot open this complaint.', 'bi-shield-lock'); return; }
    const assigned = userById(complaint.assignedTo);
    const staffOptions = departmentId => state.users.filter(u => u.role === 'staff' && u.status === 'active' && u.departmentId === departmentId)
      .map(u => `<option value="${u.id}" ${complaint.assignedTo === u.id ? 'selected' : ''}>${esc(u.name)} — ${esc(u.duty || 'Maintenance staff')}</option>`).join('');
    $('#complaintModalTitle').textContent = `${complaint.reference} · ${complaint.title}`;
    $('#complaintModalBody').innerHTML = `
      <div class="row g-4">
        <div class="col-lg-7">
          ${complaint.photo ? `<img class="detail-photo mb-3" src="${esc(complaint.photo)}" alt="Photo submitted with complaint ${esc(complaint.reference)}">` : `<div class="panel text-center py-5 mb-3"><i class="bi bi-image fs-1 text-secondary"></i><p class="text-secondary mb-0 mt-2">No photo was uploaded with this complaint.</p></div>`}
          <div class="d-flex flex-wrap gap-2 mb-3">${statusBadge(complaint.status)}${priorityBadge(complaint.priority)}<span class="complaint-meta"><span>${esc(categoryName(complaint.category))}</span></span></div>
          <h3 class="fw-black">${esc(complaint.title)}</h3>
          <p class="text-secondary lh-lg">${esc(complaint.description)}</p>
          <div class="row g-3">
            <div class="col-sm-6"><div class="mini-stat"><strong>Location</strong><span>${esc(complaint.building)} · ${esc(complaint.room)}</span></div></div>
            <div class="col-sm-6"><div class="mini-stat"><strong>Department</strong><span>${esc(departmentName(complaint.departmentId))}</span></div></div>
            <div class="col-sm-6"><div class="mini-stat"><strong>Submitted by</strong><span>${esc(complaint.studentName)} · ${fmtDateTime(complaint.createdAt)}</span></div></div>
            <div class="col-sm-6"><div class="mini-stat"><strong>Assigned staff</strong><span>${assigned ? `${esc(assigned.name)} · ${esc(assigned.duty || '')}` : 'Not assigned yet'}</span></div></div>
          </div>

          <h3 class="fw-black mt-4">Replies</h3>
          <p class="text-secondary">Student, management and the relevant department can discuss this complaint here.</p>
          <div class="reply-thread" id="replyThread">
            ${complaint.comments.length ? [...complaint.comments].sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt)).map(comment => `
              <article class="reply-bubble ${comment.authorId === currentUser.id ? 'mine' : ''}">
                <header><strong>${esc(comment.authorName)} <span class="text-secondary small">· ${esc(ROLE_LABELS[comment.role])}</span></strong><small>${fmtDateTime(comment.createdAt)}</small></header>
                <p>${esc(comment.message)}</p>
              </article>`).join('') : '<div class="empty-state py-4"><i class="bi bi-chat-dots"></i><h3>No replies yet</h3><p>Start the conversation below.</p></div>'}
          </div>
          <form id="replyForm" class="mt-3">
            <label class="form-label fw-bold" for="replyMessage">Write a reply</label>
            <textarea class="form-control" id="replyMessage" rows="3" maxlength="700" placeholder="Write an update, question or remark..." required></textarea>
            <button class="btn btn-dark rounded-pill px-4 fw-bold mt-2" type="submit"><i class="bi bi-send me-2"></i>Send Reply</button>
          </form>
        </div>
        <div class="col-lg-5">
          <div class="panel mb-3">
            <h3 class="panel-title">Status timeline</h3>
            <p class="panel-subtitle">Every important step is recorded.</p>
            <ol class="timeline">${[...complaint.timeline].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map(event => `
              <li><strong>${esc(STATUSES[event.status] || event.status)}</strong><span>${fmtDateTime(event.createdAt)} · ${esc(event.actor)}</span><p>${esc(event.message)}</p></li>`).join('')}</ol>
          </div>
          ${currentUser.role === 'admin' ? `
          <div class="panel">
            <h3 class="panel-title">Management actions</h3>
            <p class="panel-subtitle">Assign the relevant department and a specific staff member.</p>
            <label class="form-label fw-bold" for="assignDepartment">Department</label>
            <select class="form-select mb-3" id="assignDepartment">${state.departments.map(d => `<option value="${d.id}" ${complaint.departmentId === d.id ? 'selected' : ''}>${d.name}</option>`).join('')}</select>
            <label class="form-label fw-bold" for="assignStaff">Staff member / duty</label>
            <select class="form-select mb-3" id="assignStaff"><option value="">Department queue only</option>${staffOptions(complaint.departmentId)}</select>
            <label class="form-label fw-bold" for="assignPriority">Priority</label>
            <select class="form-select mb-3" id="assignPriority">${['low','medium','high','urgent'].map(p => `<option value="${p}" ${complaint.priority === p ? 'selected' : ''}>${p[0].toUpperCase()+p.slice(1)}</option>`).join('')}</select>
            <button class="btn btn-orange rounded-pill w-100 fw-bold mb-2" data-action="assign-complaint" data-id="${complaint.id}">Assign / Update Assignment</button>
            ${complaint.status === 'resolved' ? `<button class="btn btn-success rounded-pill w-100 fw-bold mb-2" data-action="complete-complaint" data-id="${complaint.id}">Verify & Mark Completed</button>` : ''}
            ${!['completed','rejected'].includes(complaint.status) ? `<button class="btn btn-outline-danger rounded-pill w-100 fw-bold" data-action="reject-complaint" data-id="${complaint.id}">Reject Complaint</button>` : ''}
          </div>` : ''}
          ${currentUser.role === 'staff' && !['completed','rejected'].includes(complaint.status) ? `
          <div class="panel">
            <h3 class="panel-title">Maintenance update</h3>
            <p class="panel-subtitle">Update the work status and leave a clear remark for the student.</p>
            <label class="form-label fw-bold" for="staffStatus">New status</label>
            <select class="form-select mb-3" id="staffStatus">
              <option value="in_progress" ${complaint.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
              <option value="resolved" ${complaint.status === 'resolved' ? 'selected' : ''}>Resolved</option>
            </select>
            <label class="form-label fw-bold" for="staffRemark">Remark</label>
            <textarea class="form-control mb-3" id="staffRemark" rows="3" placeholder="e.g. Inspected the issue; replacement part will be fitted today."></textarea>
            <button class="btn btn-orange rounded-pill w-100 fw-bold" data-action="staff-update" data-id="${complaint.id}">Save Status Update</button>
          </div>` : ''}
          ${currentUser.role === 'student' && complaint.status === 'resolved' ? `
          <div class="panel">
            <h3 class="panel-title">Confirm the repair</h3>
            <p class="panel-subtitle">If the problem is fixed, confirm completion. If not, reply above and keep it open.</p>
            <label class="form-label fw-bold" for="studentRating">Service rating</label>
            <select class="form-select mb-3" id="studentRating"><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Poor</option><option value="1">1 — Very poor</option></select>
            <button class="btn btn-success rounded-pill w-100 fw-bold" data-action="student-complete" data-id="${complaint.id}">Confirm Resolved</button>
          </div>` : ''}
        </div>
      </div>`;
    complaintModal.show();
    const deptSelect = $('#assignDepartment');
    if (deptSelect) deptSelect.addEventListener('change', () => {
      $('#assignStaff').innerHTML = `<option value="">Department queue only</option>${staffOptions(deptSelect.value)}`;
    });
    $('#replyForm').addEventListener('submit', event => {
      event.preventDefault();
      const message = $('#replyMessage').value.trim();
      if (!message) return;
      complaint.comments.push({id:uid('m'), authorId:currentUser.id, authorName:currentUser.name, role:currentUser.role, message, createdAt:nowIso()});
      complaint.updatedAt = nowIso();
      notify(complaintParticipants(complaint), complaint.id, `${currentUser.name} replied to ${complaint.reference}.`);
      saveState(); renderShell(); openComplaint(complaint.id);
      toast('Reply sent', 'The student, management and relevant department can see this reply.');
    });
  }

  function refreshAfterComplaintChange(complaint, message) {
    saveState(); renderShell(); renderView(); openComplaint(complaint.id);
    toast('Complaint updated', message);
  }

  function handleComplaintAction(action, id) {
    const complaint = state.complaints.find(c => c.id === id);
    if (!complaint) return;
    if (action === 'view-complaint') return openComplaint(id);
    if (action === 'assign-complaint' && currentUser.role === 'admin') {
      complaint.departmentId = $('#assignDepartment').value;
      complaint.assignedTo = $('#assignStaff').value;
      complaint.priority = $('#assignPriority').value;
      if (['submitted','rejected'].includes(complaint.status)) complaint.status = 'assigned';
      const staff = userById(complaint.assignedTo);
      addTimeline(complaint, complaint.status, `Assigned to ${departmentName(complaint.departmentId)}${staff ? ` · ${staff.name} (${staff.duty || 'Maintenance staff'})` : ''}.`);
      notify(complaintParticipants(complaint), complaint.id, `${complaint.reference} was assigned to ${departmentName(complaint.departmentId)}.`);
      return refreshAfterComplaintChange(complaint, 'Department, staff duty and priority have been updated.');
    }
    if (action === 'reject-complaint' && currentUser.role === 'admin') {
      const reason = prompt('Reason for rejecting this complaint:', 'Duplicate or invalid complaint.');
      if (!reason) return;
      complaint.status = 'rejected';
      addTimeline(complaint, 'rejected', reason);
      complaint.comments.push({id:uid('m'), authorId:currentUser.id, authorName:currentUser.name, role:'admin', message:`Complaint rejected: ${reason}`, createdAt:nowIso()});
      notify(complaintParticipants(complaint), complaint.id, `${complaint.reference} was rejected by management.`);
      return refreshAfterComplaintChange(complaint, 'Complaint rejected with a recorded reason.');
    }
    if (action === 'complete-complaint' && currentUser.role === 'admin') {
      complaint.status = 'completed';
      addTimeline(complaint, 'completed', 'Administrator verified the repair and closed the complaint.');
      notify(complaintParticipants(complaint), complaint.id, `${complaint.reference} has been completed.`);
      return refreshAfterComplaintChange(complaint, 'Complaint verified and completed.');
    }
    if (action === 'staff-update' && currentUser.role === 'staff') {
      const status = $('#staffStatus').value;
      const remark = $('#staffRemark').value.trim();
      if (!remark) { toast('Remark required', 'Please write what was checked or repaired.', 'bi-exclamation-circle'); return; }
      complaint.status = status;
      if (!complaint.assignedTo) complaint.assignedTo = currentUser.id;
      addTimeline(complaint, status, remark);
      complaint.comments.push({id:uid('m'), authorId:currentUser.id, authorName:currentUser.name, role:'staff', message:remark, createdAt:nowIso()});
      notify(complaintParticipants(complaint), complaint.id, `${complaint.reference} is now ${STATUSES[status]}.`);
      return refreshAfterComplaintChange(complaint, `Status changed to ${STATUSES[status]}.`);
    }
    if (action === 'student-complete' && currentUser.role === 'student') {
      complaint.status = 'completed';
      complaint.rating = Number($('#studentRating').value);
      addTimeline(complaint, 'completed', `Student confirmed the repair and rated the service ${complaint.rating}/5.`);
      notify(complaintParticipants(complaint), complaint.id, `Student confirmed ${complaint.reference} as completed.`);
      return refreshAfterComplaintChange(complaint, 'Thank you. The complaint is now completed.');
    }
  }

  function userRows() {
    const search = userFilters.search.trim().toLowerCase();
    const users = state.users.filter(u => {
      const haystack = `${u.name} ${u.email} ${u.role} ${u.duty || ''} ${departmentName(u.departmentId)}`.toLowerCase();
      return (!search || haystack.includes(search)) &&
        (userFilters.role === 'all' || u.role === userFilters.role) &&
        (userFilters.status === 'all' || u.status === userFilters.status);
    });
    if (!users.length) return '<div class="empty-state"><i class="bi bi-people"></i><h3>No users found</h3><p>Change the search or filters.</p></div>';
    return users.map(user => `
      <div class="user-row">
        <div class="d-flex align-items-center gap-3 min-w-0">
          <span class="avatar">${esc(initials(user.name))}</span>
          <div class="min-w-0"><strong class="d-block text-truncate">${esc(user.name)}</strong><span class="text-secondary small text-break">${esc(user.email)}</span></div>
        </div>
        <div class="user-extra"><strong>${esc(ROLE_LABELS[user.role])}</strong><span class="d-block text-secondary small">${esc(user.departmentId ? departmentName(user.departmentId) : user.program || 'Management')}</span></div>
        <div class="user-extra"><strong>${esc(user.duty || user.registrationNo || '—')}</strong><span class="d-block"><span class="status-badge ${user.status === 'active' ? 'status-completed' : user.status === 'pending' ? 'status-in_progress' : 'status-rejected'}">${esc(user.status)}</span></span></div>
        <div class="dropdown">
          <button class="btn btn-outline-dark rounded-pill fw-bold dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">Manage</button>
          <ul class="dropdown-menu dropdown-menu-end shadow">
            ${user.status === 'pending' ? `<li><button class="dropdown-item" data-user-action="approve" data-id="${user.id}"><i class="bi bi-person-check me-2"></i>Approve account</button></li>` : ''}
            ${user.status === 'active' && user.id !== currentUser.id ? `<li><button class="dropdown-item" data-user-action="deactivate" data-id="${user.id}"><i class="bi bi-person-slash me-2"></i>Deactivate</button></li>` : ''}
            ${user.status === 'inactive' ? `<li><button class="dropdown-item" data-user-action="activate" data-id="${user.id}"><i class="bi bi-person-check me-2"></i>Activate</button></li>` : ''}
            ${user.role !== 'student' ? `<li><button class="dropdown-item" data-user-action="duty" data-id="${user.id}"><i class="bi bi-briefcase me-2"></i>Assign / edit duty</button></li>` : ''}
            ${user.role === 'staff' ? `<li><button class="dropdown-item" data-user-action="department" data-id="${user.id}"><i class="bi bi-diagram-3 me-2"></i>Change department</button></li>` : ''}
            ${user.id !== currentUser.id ? `<li><hr class="dropdown-divider"></li><li><button class="dropdown-item text-danger" data-user-action="delete" data-id="${user.id}"><i class="bi bi-trash me-2"></i>Remove user</button></li>` : ''}
          </ul>
        </div>
      </div>`).join('');
  }

  function renderUsers() {
    setHeading('Administrator', 'Users & Duties');
    $('#appContent').innerHTML = `
      <div class="row g-3">
        <div class="col-xl-4">
          <form class="panel" id="addUserForm">
            <h3 class="panel-title">Add a user</h3>
            <p class="panel-subtitle">Create student, administrator or maintenance staff accounts and assign duties.</p>
            <label class="form-label fw-bold" for="newUserRole">Role</label>
            <select class="form-select mb-3" id="newUserRole"><option value="student">Student</option><option value="staff">Maintenance Staff</option><option value="admin">Administrator</option></select>
            <label class="form-label fw-bold" for="newUserName">Full name</label>
            <input class="form-control mb-3" id="newUserName" required>
            <label class="form-label fw-bold" for="newUserEmail">Email</label>
            <input class="form-control mb-3" id="newUserEmail" type="email" required>
            <label class="form-label fw-bold" for="newUserPassword">Temporary password</label>
            <input class="form-control mb-3" id="newUserPassword" type="password" minlength="6" required>
            <div id="newUserDeptWrap" class="d-none">
              <label class="form-label fw-bold" for="newUserDepartment">Department</label>
              <select class="form-select mb-3" id="newUserDepartment">${state.departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}</select>
            </div>
            <label class="form-label fw-bold" for="newUserDuty">Duty / program</label>
            <input class="form-control mb-3" id="newUserDuty" placeholder="e.g. Electrical lead or BSSE">
            <p class="form-message" id="addUserMessage"></p>
            <button class="btn btn-orange rounded-pill w-100 fw-bold" type="submit"><i class="bi bi-person-plus me-2"></i>Create Account</button>
          </form>
        </div>
        <div class="col-xl-8">
          <div class="panel">
            <div class="d-flex flex-wrap justify-content-between gap-3 align-items-start">
              <div><h3 class="panel-title">All accounts</h3><p class="panel-subtitle">Approve requests, assign duties, deactivate or remove users.</p></div>
              <span class="status-badge status-in_progress">${state.users.filter(u => u.status === 'pending').length} pending approval</span>
            </div>
            <div class="row g-2 mb-2">
              <div class="col-md-6"><input class="form-control" id="userSearch" placeholder="Search name, email, duty or department" value="${esc(userFilters.search)}"></div>
              <div class="col-md-3"><select class="form-select" id="userRoleFilter"><option value="all">All roles</option>${Object.entries(ROLE_LABELS).map(([value,label]) => `<option value="${value}" ${userFilters.role === value ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
              <div class="col-md-3"><select class="form-select" id="userStatusFilter"><option value="all">All statuses</option><option value="active" ${userFilters.status === 'active' ? 'selected' : ''}>Active</option><option value="pending" ${userFilters.status === 'pending' ? 'selected' : ''}>Pending</option><option value="inactive" ${userFilters.status === 'inactive' ? 'selected' : ''}>Inactive</option></select></div>
            </div>
            <div id="userList">${userRows()}</div>
          </div>
        </div>
      </div>`;
    const roleSelect = $('#newUserRole');
    const syncRoleFields = () => $('#newUserDeptWrap').classList.toggle('d-none', roleSelect.value !== 'staff');
    roleSelect.addEventListener('change', syncRoleFields); syncRoleFields();
    $('#addUserForm').addEventListener('submit', event => {
      event.preventDefault();
      const email = $('#newUserEmail').value.trim().toLowerCase();
      const message = $('#addUserMessage');
      if (state.users.some(u => u.email.toLowerCase() === email)) {
        message.className = 'form-message error'; message.textContent = 'An account with this email already exists.'; return;
      }
      const role = roleSelect.value;
      const dutyOrProgram = $('#newUserDuty').value.trim();
      state.users.unshift({
        id:uid('u'), name:$('#newUserName').value.trim(), email, password:$('#newUserPassword').value,
        role, status:'active', departmentId:role === 'staff' ? $('#newUserDepartment').value : '',
        duty:role === 'student' ? '' : dutyOrProgram, program:role === 'student' ? dutyOrProgram : '', createdAt:nowIso()
      });
      saveState(); renderView();
      toast('Account created', `${ROLE_LABELS[role]} account is active and ready to sign in.`);
    });
    const updateUsers = () => {
      userFilters.search = $('#userSearch').value;
      userFilters.role = $('#userRoleFilter').value;
      userFilters.status = $('#userStatusFilter').value;
      $('#userList').innerHTML = userRows();
    };
    $('#userSearch').addEventListener('input', updateUsers);
    $('#userRoleFilter').addEventListener('change', updateUsers);
    $('#userStatusFilter').addEventListener('change', updateUsers);
  }

  function handleUserAction(action, id) {
    const user = userById(id);
    if (!user || currentUser.role !== 'admin') return;
    if (action === 'approve' || action === 'activate') {
      user.status = 'active';
      notify([user.id], '', 'Your UniCare account has been approved.');
      toast('Account approved', `${user.name} can now sign in as ${ROLE_LABELS[user.role]}.`);
    }
    if (action === 'deactivate') {
      if (!confirm(`Deactivate ${user.name}? They will not be able to sign in.`)) return;
      user.status = 'inactive';
      toast('Account deactivated', `${user.name} can no longer sign in.`);
    }
    if (action === 'duty') {
      const duty = prompt(`Assign duty / responsibility for ${user.name}:`, user.duty || '');
      if (duty === null) return;
      user.duty = duty.trim();
      notify([user.id], '', `Your duty was updated: ${user.duty || 'General duties'}.`);
      toast('Duty assigned', `${user.name}: ${user.duty || 'General duties'}`);
    }
    if (action === 'department') {
      const options = state.departments.map((d, index) => `${index + 1}. ${d.name}`).join('\n');
      const choice = prompt(`Choose department number for ${user.name}:\n${options}`, String(state.departments.findIndex(d => d.id === user.departmentId) + 1));
      const department = state.departments[Number(choice) - 1];
      if (!department) return;
      user.departmentId = department.id;
      notify([user.id], '', `You were moved to ${department.name}.`);
      toast('Department changed', `${user.name} is now in ${department.name}.`);
    }
    if (action === 'delete') {
      if (!confirm(`Remove ${user.name} permanently from UniCare? Existing complaint history will remain.`)) return;
      state.users = state.users.filter(u => u.id !== id);
      state.complaints.forEach(c => { if (c.assignedTo === id) c.assignedTo = ''; });
      toast('User removed', `${user.name} has been removed.`);
    }
    saveState(); renderShell(); renderView();
  }

  function renderDepartments() {
    setHeading('Administrator', 'Departments & Duties');
    $('#appContent').innerHTML = `
      <div class="row g-3">
        ${state.departments.map(department => {
          const staff = state.users.filter(u => u.role === 'staff' && u.departmentId === department.id);
          const complaints = state.complaints.filter(c => c.departmentId === department.id);
          return `<div class="col-md-6 col-xl-4"><div class="panel h-100">
            <span class="stat-icon d-inline-grid" style="width:52px;height:52px;border-radius:16px;background:#fff0e6;color:var(--orange);place-items:center;font-size:1.35rem"><i class="bi ${department.icon}"></i></span>
            <h3 class="panel-title mt-3">${esc(department.name)}</h3>
            <p class="panel-subtitle">${complaints.filter(c => ['submitted','assigned','in_progress'].includes(c.status)).length} active · ${complaints.filter(c => ['resolved','completed'].includes(c.status)).length} resolved/completed</p>
            <h4 class="h6 fw-black">Staff duties</h4>
            ${staff.length ? staff.map(member => `<div class="d-flex align-items-center gap-2 py-2 border-top"><span class="avatar" style="width:38px;height:38px;font-size:.8rem">${esc(initials(member.name))}</span><div><strong class="d-block">${esc(member.name)}</strong><span class="text-secondary small">${esc(member.duty || 'General maintenance')} · ${esc(member.status)}</span></div></div>`).join('') : '<p class="text-secondary">No staff assigned yet.</p>'}
            <button class="btn btn-outline-dark rounded-pill fw-bold mt-3" data-go-view="users">Manage Staff & Duties</button>
          </div></div>`;
        }).join('')}
      </div>`;
  }

  function renderNotifications() {
    setHeading(ROLE_LABELS[currentUser.role], 'Notifications');
    const items = state.notifications.filter(n => n.userId === currentUser.id).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    $('#appContent').innerHTML = `
      <div class="panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div><h3 class="panel-title">Updates for you</h3><p class="panel-subtitle mb-0">Complaint assignments, replies, approvals and status changes.</p></div>
          <button class="btn btn-dark rounded-pill fw-bold" id="markReadBtn">Mark all as read</button>
        </div>
        ${items.length ? items.map(item => `
          <article class="notification-item ${item.isRead ? '' : 'unread'}">
            <i class="bi bi-bell"></i>
            <div class="flex-grow-1"><strong>${esc(item.message)}</strong><span class="d-block text-secondary small mt-1">${fmtDateTime(item.createdAt)}</span></div>
            ${item.complaintId ? `<button class="btn btn-outline-dark rounded-pill fw-bold" data-action="view-complaint" data-id="${item.complaintId}">Open</button>` : ''}
          </article>`).join('') : '<div class="empty-state"><i class="bi bi-bell-slash"></i><h3>No notifications</h3><p>New complaint updates will appear here.</p></div>'}
      </div>`;
    $('#markReadBtn').addEventListener('click', () => {
      state.notifications.forEach(n => { if (n.userId === currentUser.id) n.isRead = true; });
      saveState(); renderShell(); renderNotifications();
    });
  }

  function renderProfile() {
    setHeading(ROLE_LABELS[currentUser.role], 'My Profile');
    $('#appContent').innerHTML = `
      <div class="row g-3">
        <div class="col-lg-4"><div class="panel text-center h-100">
          <span class="avatar mx-auto" style="width:88px;height:88px;font-size:1.8rem">${esc(initials(currentUser.name))}</span>
          <h3 class="panel-title mt-3">${esc(currentUser.name)}</h3>
          <p class="text-secondary">${esc(currentUser.email)}</p>
          <span class="role-pill">${esc(ROLE_LABELS[currentUser.role])}</span>
          ${currentUser.departmentId ? `<p class="fw-bold mt-3 mb-1">${esc(departmentName(currentUser.departmentId))}</p>` : ''}
          ${currentUser.duty ? `<p class="text-secondary">${esc(currentUser.duty)}</p>` : ''}
          ${currentUser.program ? `<p class="text-secondary">${esc(currentUser.program)}</p>` : ''}
        </div></div>
        <div class="col-lg-8"><form class="panel" id="profileForm">
          <h3 class="panel-title">Profile settings</h3>
          <p class="panel-subtitle">Update your display information and password.</p>
          <div class="row g-3">
            <div class="col-md-6"><label class="form-label fw-bold" for="profileName">Full name</label><input class="form-control" id="profileName" value="${esc(currentUser.name)}" required></div>
            <div class="col-md-6"><label class="form-label fw-bold" for="profileEmail">Email</label><input class="form-control" id="profileEmail" value="${esc(currentUser.email)}" disabled></div>
            ${currentUser.role === 'student' ? `<div class="col-md-6"><label class="form-label fw-bold" for="profileProgram">Program</label><input class="form-control" id="profileProgram" value="${esc(currentUser.program || '')}"></div>
            <div class="col-md-6"><label class="form-label fw-bold" for="profileReg">Registration no.</label><input class="form-control" id="profileReg" value="${esc(currentUser.registrationNo || '')}"></div>` : ''}
            <div class="col-md-6"><label class="form-label fw-bold" for="profilePassword">New password</label><input class="form-control" id="profilePassword" type="password" minlength="6" placeholder="Leave blank to keep current"></div>
          </div>
          <button class="btn btn-orange rounded-pill px-4 fw-bold mt-4" type="submit">Save Profile</button>
        </form></div>
      </div>`;
    $('#profileForm').addEventListener('submit', event => {
      event.preventDefault();
      currentUser.name = $('#profileName').value.trim() || currentUser.name;
      if (currentUser.role === 'student') {
        currentUser.program = $('#profileProgram').value.trim();
        currentUser.registrationNo = $('#profileReg').value.trim();
      }
      const password = $('#profilePassword').value;
      if (password) {
        if (password.length < 6) { toast('Password too short', 'Use at least 6 characters.', 'bi-exclamation-circle'); return; }
        currentUser.password = password;
      }
      saveState(); renderShell(); renderProfile();
      toast('Profile saved', 'Your profile information has been updated.');
    });
  }

  function renderView() {
    if (!currentUser) return;
    renderShell();
    if (currentView === 'overview') return renderOverview();
    if (currentView === 'new') return renderNewComplaint();
    if (currentView === 'complaints') return renderComplaintsView(currentUser.role === 'admin' ? 'All Complaints' : 'My Complaints');
    if (currentView === 'queue') return renderComplaintsView('Department Queue', visibleComplaints().filter(c => !['completed','rejected'].includes(c.status)));
    if (currentView === 'history') return renderComplaintsView('Work History', visibleComplaints().filter(c => ['resolved','completed','rejected'].includes(c.status)));
    if (currentView === 'users') return renderUsers();
    if (currentView === 'departments') return renderDepartments();
    if (currentView === 'notifications') return renderNotifications();
    if (currentView === 'profile') return renderProfile();
    currentView = 'overview'; renderOverview();
  }

  function initAuth() {
    $('#regDepartment').innerHTML = state.departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    $$('[data-open-auth]').forEach(btn => btn.addEventListener('click', () => {
      if (currentUser) {
        $('#landingView').classList.add('d-none');
        $('#appView').classList.remove('d-none');
        renderShell(); renderView();
        return;
      }
      openAuth(btn.dataset.openAuth);
    }));
    $$('.role-btn').forEach(btn => btn.addEventListener('click', () => setAuthRole(btn.dataset.role)));
    $$('[data-demo]').forEach(btn => btn.addEventListener('click', () => {
      const role = btn.dataset.demo;
      const demo = {student:['student@unicare.edu','Student@123'], admin:['admin@unicare.edu','Admin@123'], staff:['staff@unicare.edu','Staff@123']}[role];
      setAuthRole(role);
      $('#loginEmail').value = demo[0];
      $('#loginPassword').value = demo[1];
      $('#loginForm').requestSubmit();
    }));
    $('#loginForm').addEventListener('submit', event => {
      event.preventDefault();
      const email = $('#loginEmail').value.trim().toLowerCase();
      const password = $('#loginPassword').value;
      const message = $('#loginMessage');
      const user = state.users.find(u => u.email.toLowerCase() === email && u.password === password);
      if (!user) {
        message.className = 'form-message error';
        message.textContent = 'Invalid email or password.';
        return;
      }
      if (user.role !== selectedRole) {
        message.className = 'form-message error';
        message.textContent = `This is a ${ROLE_LABELS[user.role]} account. Please select ${ROLE_LABELS[user.role]} login.`;
        return;
      }
      if (user.status === 'pending') {
        message.className = 'form-message error';
        message.textContent = 'Your account is pending administrator approval.';
        return;
      }
      if (user.status !== 'active') {
        message.className = 'form-message error';
        message.textContent = 'This account has been deactivated. Please contact administration.';
        return;
      }
      message.textContent = '';
      authModal.hide();
      startSession(user);
      toast(`Welcome, ${user.name}`, `You are signed in as ${ROLE_LABELS[user.role]}.`);
    });
    $('#registerForm').addEventListener('submit', event => {
      event.preventDefault();
      const name = $('#regName').value.trim();
      const email = $('#regEmail').value.trim().toLowerCase();
      const password = $('#regPassword').value;
      const message = $('#registerMessage');
      if (!name || !email || password.length < 6) {
        message.className = 'form-message mt-2 error';
        message.textContent = 'Please add your name, email and a password of at least 6 characters.';
        return;
      }
      if (state.users.some(u => u.email.toLowerCase() === email)) {
        message.className = 'form-message mt-2 error';
        message.textContent = 'An account with this email already exists.';
        return;
      }
      const user = {
        id:uid('u'), name, email, password, role:selectedRole,
        status:selectedRole === 'student' ? 'active' : 'pending',
        registrationNo:$('#regNumber').value.trim(), program:$('#regProgram').value.trim(),
        departmentId:selectedRole === 'staff' ? $('#regDepartment').value : '',
        duty:selectedRole === 'staff' ? $('#regDuty').value.trim() : selectedRole === 'admin' ? $('#regAdminDuty').value.trim() : '',
        createdAt:nowIso()
      };
      state.users.unshift(user);
      if (selectedRole !== 'student') notify(adminIds(), '', `${ROLE_LABELS[selectedRole]} account request from ${name} is pending approval.`);
      saveState();
      if (selectedRole === 'student') {
        authModal.hide(); startSession(user);
        toast('Account created', 'Welcome to Nigehbaan UniCare.');
      } else {
        message.className = 'form-message mt-2 success';
        message.textContent = 'Request submitted. An administrator must approve your account before you can sign in.';
        event.target.reset();
      }
    });
  }

  function init() {
    authModal = bootstrap.Modal.getOrCreateInstance($('#authModal'));
    complaintModal = bootstrap.Modal.getOrCreateInstance($('#complaintModal'));
    initAuth();
    setAuthRole('student');
    document.addEventListener('click', event => {
      const viewBtn = event.target.closest('[data-view]');
      if (viewBtn) { currentView = viewBtn.dataset.view; renderView(); return; }
      const goBtn = event.target.closest('[data-go-view]');
      if (goBtn) { currentView = goBtn.dataset.goView; renderView(); return; }
      const actionBtn = event.target.closest('[data-action]');
      if (actionBtn) { handleComplaintAction(actionBtn.dataset.action, actionBtn.dataset.id); return; }
      const userBtn = event.target.closest('[data-user-action]');
      if (userBtn) handleUserAction(userBtn.dataset.userAction, userBtn.dataset.id);
    });
    const signOut = () => { endSession(true); toast('Signed out', 'You have been signed out safely.'); };
    $('#logoutBtn').addEventListener('click', signOut);
    $('#logoutTopBtn').addEventListener('click', signOut);
    $('#homeBtn').addEventListener('click', showLandingKeepingSession);
    $('#sidebarBrand').addEventListener('click', event => { event.preventDefault(); currentView = 'overview'; renderView(); });
    $('#notificationBtn').addEventListener('click', () => { currentView = 'notifications'; renderView(); });
    restoreSession();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
