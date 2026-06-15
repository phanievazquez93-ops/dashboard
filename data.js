/* ═══════════════════════════════════════════════════════════════
   SERVICE DESK DASHBOARD — CENTRAL DATA STORE
   Edit this file each week to update all dashboards.
   ═══════════════════════════════════════════════════════════════ */

window.SD = window.SD || {};

/* ─── CONFIGURATION ──────────────────────────────────────────── */
SD.CONFIG = {
  weekLabel: "Week 24 · Jun 9–13, 2025",
  currentWeek: "W24",
  currentMonth: "June 2025",
  currentQuarter: "Q2 2025",
  oneDriveEnabled: false, // set true when OneDrive integration is configured
  oneDriveClientId: "",   // Azure App Registration Client ID
  oneDriveTenantId: "",   // Azure Tenant ID
};

/* ─── QUEUES ─────────────────────────────────────────────────── */
SD.QUEUES = [
  "Tech Support L1",
  "Password Reset",
  "Network & VPN",
  "Hardware",
  "Software Install",
  "Email & O365",
  "Security",
  "ERP Support",
  "Remote Access",
  "General Inquiries"
];

/* ─── GENESYS WEEKLY KPIs ────────────────────────────────────── */
SD.GENESYS = {
  calls: 1248, answered: 1183, abandoned: 65,
  aht: 4.2, sla: 87.4, abandon_pct: 5.2, asa: 18, occupancy: 76,
  agents_avail: 11, agents_total: 14, delta_calls: "+4.3%",
  meta_sla: 85, meta_aht: 5, meta_abandon: 8, meta_asa: 25,
  weeks: ["W17","W18","W19","W20","W21","W22","W23","W24"],
  h_received:  [1120,1095,1180,1210,1165,1300,1198,1248],
  h_answered:  [1055,1030,1110,1140,1092,1218,1130,1183],
  h_abandoned: [  65,  65,  70,  70,  73,  82,  68,  65],
  h_sla:       [83.5,81.2,85.0,86.3,84.7,80.1,88.2,87.4],
  h_aht:       [ 4.8, 5.1, 4.9, 4.5, 4.4, 4.7, 4.3, 4.2],
  states: {
    labels: ["Break","Lunch","Training","Admin","Technical","Off-Queue","Offline"],
    data:   [22, 28, 8, 15, 5, 12, 10]
  }
};

/* ─── SYSAID WEEKLY KPIs ─────────────────────────────────────── */
SD.SYSAID = {
  opened: 142, closed: 198, inprog: 34, backlog: 51, resol: 6.4,
  weeks: ["W17","W18","W19","W20","W21","W22","W23","W24"],
  h_opened: [180,165,172,190,185,210,160,142],
  h_closed: [175,162,178,185,180,195,185,198],
  areas: {
    labels: ["L1 Support","Networking","Systems","Security","Databases","Software"],
    data:   [72, 38, 41, 18, 21, 50]
  },
  cats: {
    labels: ["Access / Password","Hardware","Email","VPN / Network","Software","Printers","Other"],
    data:   [58, 32, 27, 24, 31, 18, 50]
  }
};

/* ─── CONSOLIDATED INDEX ─────────────────────────────────────── */
SD.INDEX_8W = [79, 77, 82, 84, 82, 78, 86, 87];

/* ─── DAILY / INTRADAY DATA (Last 7 days, 30-min intervals) ──── */
// Format: each day has intervals 07:00–20:00 (26 slots)
// Per queue: received, abandoned, asa(sec), aht(sec), occupancy(%), scheduled, onqueue
const SLOTS = ["07:00","07:30","08:00","08:30","09:00","09:30","10:00","10:30",
               "11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30",
               "15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30"];

function rndBell(base, variance) {
  return Math.max(0, Math.round(base + (Math.random()-0.5)*variance*2));
}
function rndF(base, variance, decimals=1) {
  return parseFloat(Math.max(0, base + (Math.random()-0.5)*variance*2).toFixed(decimals));
}

function generateDayQueue(queueIdx, dayOffset) {
  // Peak hours: 09:00-12:00, 14:00-17:00
  const peakSlots = [4,5,6,7,8,9,14,15,16,17,18];
  const baseCalls = [8,12,6,10,15,18,20,12,6,10,8,4][queueIdx % 12] || 10;
  return SLOTS.map((_, i) => {
    const isPeak = peakSlots.includes(i);
    const mult = isPeak ? 1.8 : 0.6;
    const recv = rndBell(baseCalls * mult, 3);
    const abn  = Math.round(recv * rndF(0.05, 0.04));
    return {
      received:  recv,
      abandoned: abn,
      asa:       rndBell(isPeak ? 22 : 14, 8),
      aht:       rndBell(isPeak ? 265 : 240, 40),
      occupancy: rndBell(isPeak ? 82 : 58, 12),
      scheduled: rndBell(isPeak ? 8 : 4, 2),
      onqueue:   rndBell(isPeak ? 7 : 3, 2),
    };
  });
}

// Seed random for reproducibility
function seededRnd(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const TODAY = new Date(2025, 5, 13); // Jun 13
SD.DAILY = {};
for (let d = 6; d >= 0; d--) {
  const dt = new Date(TODAY);
  dt.setDate(TODAY.getDate() - d);
  const key = dt.toISOString().slice(0,10);
  const label = dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
  SD.DAILY[key] = { label, queues: {} };
  SD.QUEUES.forEach((q, qi) => {
    SD.DAILY[key].queues[q] = generateDayQueue(qi, d);
  });
}
SD.DAILY_SLOTS = SLOTS;

/* ─── MONTHLY / QUARTERLY / ANNUAL COMPARISON DATA ──────────── */
SD.MONTHLY = {
  labels: ["Jan","Feb","Mar","Apr","May","Jun"],
  calls:      [4820,4210,5140,4980,5380,5120],
  sla:        [82.1,80.4,84.5,85.2,86.8,87.4],
  aht:        [4.9, 5.1, 4.8, 4.6, 4.4, 4.2],
  abandon:    [7.2, 7.8, 6.9, 6.4, 5.8, 5.2],
  tickets_cl: [720, 680, 810, 790, 845, 830],
  resol_time: [7.8, 8.1, 7.4, 7.1, 6.8, 6.4],
};

SD.QUARTERLY = {
  labels: ["Q1 2024","Q2 2024","Q3 2024","Q4 2024","Q1 2025","Q2 2025"],
  calls:  [14200,15800,16100,15600,14950,15120],
  sla:    [80.2,  82.4,  84.1,  83.7,  82.3,  87.4],
  aht:    [5.3,   5.0,   4.9,   4.7,   4.5,   4.2],
  tickets:[2080,  2310,  2440,  2390,  2280,  2370],
};

SD.ANNUAL = {
  labels: ["2022","2023","2024","2025 YTD"],
  calls:  [48200, 54600, 61400, 30070],
  sla:    [78.4,  81.2,  83.3,  84.9],
  aht:    [5.8,   5.4,   4.9,   4.35],
  tickets:[7200,  8900,  9620,  4650],
};

/* ─── TEAM DATA ──────────────────────────────────────────────── */
SD.TEAM = [
  {
    id:1, initials:"AR", color:"#2563EB",
    name:"A. Ramírez", employee_id:"EMP-0041",
    username:"aramírez", role:"L1 Analyst",
    country:"Mexico", languages:["Spanish","English"],
    hire_date:"2021-03-15", sd_start_date:"2021-03-15",
    supervisor:"J. Hernández", team_leader:"C. Morales",
    schedule_est:"7:00 AM – 4:00 PM EST",
    schedule_local:"8:00 AM – 5:00 PM CST (Mexico/Guatemala)",
    sla:94, calls_handled:187, tickets_closed:28, aht:4.1,
    tickets_open:18, resol_time:5.8, first_call:82,
    strengths:["Fast resolution","Customer rapport","Password resets"],
    weaknesses:["Network escalation","Escalation timing"],
    projects:["Onboarding automation","KB documentation"],
    disconnections:[
      {reason:"Break",total_min:95},{reason:"Lunch",total_min:270},
      {reason:"Admin",total_min:45},{reason:"Training",total_min:30}
    ],
    sanctions:[],
    tardiness:[{date:"Jun 3, 2025",min:8}],
    vacation_days_left:12,
    notes:"Consistent top performer. Recommend for L2 track.",
    prev_quarter_goals:[
      {goal:"Maintain SLA ≥ 90%", result:"94%", status:"achieved"},
      {goal:"Complete KB articles (5)", result:"5/5", status:"achieved"},
      {goal:"Reduce AHT to ≤ 4.5 min", result:"4.1 min", status:"achieved"},
    ],
    current_quarter_goals:[
      {goal:"Mentor new hire onboarding", progress:60, due:"Jun 30"},
      {goal:"L2 certification module 1", progress:35, due:"Jul 15"},
      {goal:"Maintain SLA ≥ 92%", progress:94, due:"Jun 30"},
    ],
    followup_log:[
      {date:"2025-04-10",type:"1:1",topic:"Career growth discussion",notes:"Discussed L2 path. Agent is interested. Will shadow L2 team bi-weekly.",by:"C. Morales"},
      {date:"2025-03-03",type:"Coaching",topic:"Escalation timing improvement",notes:"Reviewed 3 calls where escalation was delayed >10 min. Agent acknowledged and committed to 5-min rule.",by:"C. Morales"},
    ]
  },
  {
    id:2, initials:"LT", color:"#0891B2",
    name:"L. Torres", employee_id:"EMP-0055",
    username:"ltorres", role:"L1 Analyst",
    country:"Guatemala", languages:["Spanish","English","Portuguese"],
    hire_date:"2022-07-01", sd_start_date:"2022-07-01",
    supervisor:"J. Hernández", team_leader:"C. Morales",
    schedule_est:"8:00 AM – 5:00 PM EST",
    schedule_local:"7:00 AM – 4:00 PM CT (Guatemala)",
    sla:91, calls_handled:162, tickets_closed:31, aht:4.6,
    tickets_open:22, resol_time:6.2, first_call:78,
    strengths:["Software troubleshooting","Ticket documentation","Bilingual"],
    weaknesses:["Hardware diagnosis","Call handling time"],
    projects:["SysAid workflow update"],
    disconnections:[
      {reason:"Break",total_min:110},{reason:"Lunch",total_min:270},
      {reason:"Off-Queue",total_min:60},{reason:"Admin",total_min:55}
    ],
    sanctions:[{date:"May 15, 2025",type:"Verbal warning",reason:"3 consecutive tardiness"}],
    tardiness:[
      {date:"May 5, 2025",min:12},{date:"May 9, 2025",min:20},
      {date:"May 14, 2025",min:15},{date:"Jun 10, 2025",min:5}
    ],
    vacation_days_left:8,
    notes:"Good technical skills. Punctuality is improvement area.",
    prev_quarter_goals:[
      {goal:"SLA ≥ 88%", result:"89%", status:"achieved"},
      {goal:"Zero tardiness Q1", result:"4 instances", status:"missed"},
      {goal:"AHT ≤ 5 min", result:"4.8 min", status:"achieved"},
    ],
    current_quarter_goals:[
      {goal:"Zero tardiness Q2", progress:40, due:"Jun 30"},
      {goal:"Complete punctuality improvement plan", progress:65, due:"Jun 15"},
      {goal:"SLA ≥ 90%", progress:91, due:"Jun 30"},
    ],
    followup_log:[
      {date:"2025-05-16",type:"Disciplinary",topic:"Verbal warning — punctuality",notes:"Formal verbal warning issued per HR policy. Three tardiness events in 2 weeks. Agent signed acknowledgment. Improvement plan started: check-in message required by 8:00 AM daily.",by:"J. Hernández"},
      {date:"2025-05-20",type:"Follow-up",topic:"Punctuality improvement plan check-in",notes:"Agent on time this week. Positive attitude. Will monitor weekly.",by:"C. Morales"},
      {date:"2025-06-10",type:"Follow-up",topic:"Tardiness recurrence (5 min)",notes:"Minor delay Jun 10. Reminded agent of ongoing plan. No escalation warranted at this time.",by:"C. Morales"},
    ]
  },
  {
    id:3, initials:"MC", color:"#059669",
    name:"M. Castillo", employee_id:"EMP-0028",
    username:"mcastillo", role:"L1 Senior",
    country:"Mexico", languages:["Spanish","English"],
    hire_date:"2020-01-20", sd_start_date:"2020-06-01",
    supervisor:"J. Hernández", team_leader:"C. Morales",
    schedule_est:"7:00 AM – 4:00 PM EST",
    schedule_local:"8:00 AM – 5:00 PM CST (Mexico)",
    sla:96, calls_handled:210, tickets_closed:24, aht:3.8,
    tickets_open:15, resol_time:4.9, first_call:88,
    strengths:["High SLA","Mentoring juniors","Process adherence"],
    weaknesses:["Volume peaks","Complex network cases"],
    projects:["Team training program","L1 runbook"],
    disconnections:[
      {reason:"Break",total_min:90},{reason:"Lunch",total_min:265},{reason:"Admin",total_min:30}
    ],
    sanctions:[], tardiness:[],
    vacation_days_left:18,
    notes:"Best performer. Scheduled for team lead evaluation Q3.",
    prev_quarter_goals:[
      {goal:"SLA ≥ 93%", result:"95%", status:"achieved"},
      {goal:"Publish L1 runbook v2", result:"Completed", status:"achieved"},
      {goal:"Train 2 new analysts", result:"3 trained", status:"achieved"},
    ],
    current_quarter_goals:[
      {goal:"Team Lead assessment Q3", progress:20, due:"Sep 1"},
      {goal:"Finalize L1 runbook v3", progress:70, due:"Jun 30"},
      {goal:"SLA ≥ 95%", progress:96, due:"Jun 30"},
    ],
    followup_log:[
      {date:"2025-04-05",type:"1:1",topic:"Team Lead preparation",notes:"Discussed Q3 assessment timeline. Agent will shadow TL for 4 weeks starting July. Strong candidate.",by:"J. Hernández"},
      {date:"2025-02-14",type:"Recognition",topic:"Top performer Q1",notes:"Recognized for highest SLA on team. Shared best practices in team meeting.",by:"J. Hernández"},
    ]
  },
  {
    id:4, initials:"PG", color:"#7C3AED",
    name:"P. García", employee_id:"EMP-0067",
    username:"pgarcia", role:"L1 Analyst",
    country:"Mexico", languages:["Spanish"],
    hire_date:"2023-02-01", sd_start_date:"2023-02-01",
    supervisor:"J. Hernández", team_leader:"C. Morales",
    schedule_est:"9:00 AM – 6:00 PM EST",
    schedule_local:"10:00 AM – 7:00 PM CST (Mexico)",
    sla:88, calls_handled:145, tickets_closed:26, aht:4.9,
    tickets_open:20, resol_time:7.1, first_call:74,
    strengths:["Patience with users","Email issues","Printer support"],
    weaknesses:["AHT above target","Network knowledge"],
    projects:["Asset inventory audit"],
    disconnections:[
      {reason:"Break",total_min:120},{reason:"Lunch",total_min:270},
      {reason:"Technical",total_min:40},{reason:"Offline",total_min:25}
    ],
    sanctions:[], tardiness:[{date:"Jun 2, 2025",min:10},{date:"Jun 9, 2025",min:6}],
    vacation_days_left:5,
    notes:"Needs coaching on AHT reduction. Good soft skills.",
    prev_quarter_goals:[
      {goal:"AHT ≤ 5 min", result:"5.3 min", status:"missed"},
      {goal:"SLA ≥ 85%", result:"86%", status:"achieved"},
      {goal:"Complete network basics course", result:"In progress", status:"partial"},
    ],
    current_quarter_goals:[
      {goal:"AHT ≤ 5 min (coaching plan)", progress:50, due:"Jun 30"},
      {goal:"Network basics certification", progress:80, due:"Jun 20"},
      {goal:"SLA ≥ 88%", progress:88, due:"Jun 30"},
    ],
    followup_log:[
      {date:"2025-05-02",type:"Coaching",topic:"AHT reduction plan",notes:"Reviewed 5 long calls. Root cause: insufficient KB usage. Action: mandatory KB check before escalating. Target: ≤5 min by end of Q2.",by:"C. Morales"},
      {date:"2025-05-30",type:"Follow-up",topic:"AHT progress",notes:"AHT down from 5.3 to 4.9. On track. Continue monitoring.",by:"C. Morales"},
    ]
  },
  {
    id:5, initials:"RM", color:"#D97706",
    name:"R. Mendoza", employee_id:"EMP-0071",
    username:"rmendoza", role:"L1 Analyst",
    country:"Guatemala", languages:["Spanish","English"],
    hire_date:"2023-05-15", sd_start_date:"2023-05-15",
    supervisor:"J. Hernández", team_leader:"C. Morales",
    schedule_est:"8:00 AM – 5:00 PM EST",
    schedule_local:"7:00 AM – 4:00 PM CT (Guatemala)",
    sla:85, calls_handled:138, tickets_closed:35, aht:5.2,
    tickets_open:25, resol_time:7.8, first_call:71,
    strengths:["Ticket throughput","Escalation process","VPN support"],
    weaknesses:["SLA borderline","AHT over target","Break overruns"],
    projects:["VPN access guide"],
    disconnections:[
      {reason:"Break",total_min:145},{reason:"Lunch",total_min:285},
      {reason:"Off-Queue",total_min:80},{reason:"Offline",total_min:40}
    ],
    sanctions:[{date:"Jun 5, 2025",type:"Written warning",reason:"Excessive off-queue time — 3rd occurrence"}],
    tardiness:[{date:"May 20, 2025",min:22},{date:"Jun 4, 2025",min:30}],
    vacation_days_left:14,
    notes:"High ticket volume but quality and adherence metrics need attention.",
    prev_quarter_goals:[
      {goal:"AHT ≤ 5 min", result:"5.5 min", status:"missed"},
      {goal:"Reduce off-queue time", result:"Still above threshold", status:"missed"},
      {goal:"SLA ≥ 85%", result:"84%", status:"missed"},
    ],
    current_quarter_goals:[
      {goal:"SLA ≥ 87%", progress:85, due:"Jun 30"},
      {goal:"AHT ≤ 5.5 min", progress:60, due:"Jun 30"},
      {goal:"Schedule adherence ≥ 92%", progress:72, due:"Jun 30"},
    ],
    followup_log:[
      {date:"2025-06-05",type:"Disciplinary",topic:"Written warning — off-queue adherence",notes:"Third occurrence of excessive off-queue time (80+ min/week). Written warning issued. Final warning if repeated in 30 days. HR cc'd. Agent acknowledged.",by:"J. Hernández"},
      {date:"2025-05-12",type:"Coaching",topic:"Schedule adherence",notes:"First formal coaching on off-queue. Agent agreed to notify TL before going off-queue for non-scheduled reasons.",by:"C. Morales"},
      {date:"2025-04-20",type:"Coaching",topic:"AHT reduction",notes:"AHT at 5.5. Reviewed knowledge gaps. Assigned 3 KB articles to study.",by:"C. Morales"},
    ]
  },
  {
    id:6, initials:"SV", color:"#BE185D",
    name:"S. Vega", employee_id:"EMP-0059",
    username:"svega", role:"L1 Analyst",
    country:"Mexico", languages:["Spanish","English"],
    hire_date:"2022-01-10", sd_start_date:"2022-04-01",
    supervisor:"J. Hernández", team_leader:"C. Morales",
    schedule_est:"8:00 AM – 5:00 PM EST",
    schedule_local:"9:00 AM – 6:00 PM CST (Mexico)",
    sla:92, calls_handled:175, tickets_closed:30, aht:4.3,
    tickets_open:19, resol_time:6.0, first_call:80,
    strengths:["Consistent SLA","Call quality","User satisfaction"],
    weaknesses:["Hardware escalations","After-hours coverage"],
    projects:["New hire buddy program"],
    disconnections:[
      {reason:"Break",total_min:95},{reason:"Lunch",total_min:270},
      {reason:"Admin",total_min:35},{reason:"Training",total_min:60}
    ],
    sanctions:[], tardiness:[{date:"Jun 11, 2025",min:4}],
    vacation_days_left:10,
    notes:"Reliable and consistent. Excellent with end-users.",
    prev_quarter_goals:[
      {goal:"SLA ≥ 90%", result:"91%", status:"achieved"},
      {goal:"Complete ITIL Foundation", result:"Passed", status:"achieved"},
      {goal:"Buddy 1 new hire", result:"Completed", status:"achieved"},
    ],
    current_quarter_goals:[
      {goal:"SLA ≥ 92%", progress:92, due:"Jun 30"},
      {goal:"Hardware troubleshooting course", progress:45, due:"Jul 1"},
      {goal:"Lead 2 team knowledge sessions", progress:50, due:"Jun 30"},
    ],
    followup_log:[
      {date:"2025-04-01",type:"1:1",topic:"ITIL results & next steps",notes:"Celebrated ITIL pass. Discussed hardware skill gap. Will enroll in internal hardware course Q2.",by:"C. Morales"},
    ]
  },
  {
    id:7, initials:"VO", color:"#0F766E",
    name:"V. Ortiz", employee_id:"EMP-0083",
    username:"vortiz", role:"L1 Analyst",
    country:"Mexico", languages:["Spanish","English"],
    hire_date:"2023-09-01", sd_start_date:"2023-09-01",
    supervisor:"J. Hernández", team_leader:"C. Morales",
    schedule_est:"7:00 AM – 4:00 PM EST",
    schedule_local:"8:00 AM – 5:00 PM CST (Mexico)",
    sla:89, calls_handled:152, tickets_closed:24, aht:4.7,
    tickets_open:23, resol_time:6.8, first_call:75,
    strengths:["Security tickets","Active Directory","Documentation"],
    weaknesses:["Call volume","First call resolution"],
    projects:["AD cleanup initiative"],
    disconnections:[
      {reason:"Break",total_min:100},{reason:"Lunch",total_min:270},
      {reason:"Technical",total_min:50},{reason:"Admin",total_min:40}
    ],
    sanctions:[], tardiness:[],
    vacation_days_left:7,
    notes:"Strong technical background. FCR is improvement area.",
    prev_quarter_goals:[
      {goal:"SLA ≥ 87%", result:"88%", status:"achieved"},
      {goal:"Improve FCR to 78%", result:"74%", status:"missed"},
      {goal:"AD cleanup project phase 1", result:"Completed", status:"achieved"},
    ],
    current_quarter_goals:[
      {goal:"FCR ≥ 78%", progress:75, due:"Jun 30"},
      {goal:"AD cleanup phase 2", progress:40, due:"Jul 15"},
      {goal:"SLA ≥ 90%", progress:89, due:"Jun 30"},
    ],
    followup_log:[
      {date:"2025-05-07",type:"Coaching",topic:"First call resolution improvement",notes:"Analyzed 10 tickets requiring multiple contacts. Main gaps: insufficient initial questioning, unclear ownership. Will use FCR checklist starting this week.",by:"C. Morales"},
    ]
  }
];

/* ─── EXECUTIVE MESSAGES ─────────────────────────────────────── */
// Messages stored here persist across sessions via localStorage
SD.DEFAULT_EXEC_MESSAGES = {
  genesys:   "",
  sysaid:    "",
  team:      "",
  daily:     "",
  executive: "",
};
