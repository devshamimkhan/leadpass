// ─── SEED DATA ────────────────────────────────────────────────────────────────
const COUNTIES = ['Dublin','Cork','Galway','Limerick','Kerry','Wicklow','Wexford','Kildare','Louth','Meath','Monaghan','Cavan'];
const JOB_TYPES = ['Garden Tidy Up / Clean Up','Grass Cutting Maintenance','Patios and Paving','Full Garden Makeover','Fencing and Hedge Cutting'];
const TIMELINES = ['ASAP','Within a few weeks','Just looking for a quote'];
const SOURCES = ['Facebook','Instagram'];
const PRIORITIES = ['High','Medium','Low'];
const OUTCOMES = ['Pending','Contacted','Quoted','Job Won','Job Lost','No Answer','Bad Lead'];
const LEAD_STATUSES = ['New','Reviewed','Assigned','Duplicate'];

const INITIAL_CONTRACTORS = [
  { id:'C001', name:'Brian Murphy Roofing', email:'brian@murphyroofing.ie', phone:'087-1234567',
    counties:['Dublin','Wicklow','Kildare'], credits:8, leadsThisMonth:5, jobsWon:12,
    badLeads:1, leadsLost:3, totalLeads:22, status:'Active', creditHistory:[], leadHistory:[] },
  { id:'C002', name:'Cork Plumb Pro', email:'info@corkplumb.ie', phone:'021-9876543',
    counties:['Cork','Kerry'], credits:3, leadsThisMonth:4, jobsWon:8,
    badLeads:2, leadsLost:4, totalLeads:18, status:'Active', creditHistory:[], leadHistory:[] },
  { id:'C003', name:'Galway Electrics Ltd', email:'galwayelectrics@gmail.com', phone:'091-555123',
    counties:['Galway','Limerick'], credits:0, leadsThisMonth:2, jobsWon:5,
    badLeads:3, leadsLost:6, totalLeads:16, status:'Active', creditHistory:[], leadHistory:[] },
  { id:'C004', name:'Green Scapes Landscaping', email:'greenscapes@ie.com', phone:'086-7654321',
    counties:['Dublin','Cork','Galway'], credits:12, leadsThisMonth:6, jobsWon:18,
    badLeads:0, leadsLost:2, totalLeads:26, status:'Active', creditHistory:[], leadHistory:[] },
  { id:'C005', name:'Premier Painters Limerick', email:'premierpainters@lk.ie', phone:'061-112233',
    counties:['Limerick','Kerry','Cork'], credits:2, leadsThisMonth:3, jobsWon:6,
    badLeads:1, leadsLost:5, totalLeads:15, status:'Active', creditHistory:[], leadHistory:[] },
  { id:'C006', name:'Dublin Roof Masters', email:'roofmasters@dublin.ie', phone:'01-9988776',
    counties:['Dublin','Kildare','Wicklow'], credits:6, leadsThisMonth:7, jobsWon:20,
    badLeads:1, leadsLost:3, totalLeads:30, status:'Active', creditHistory:[], leadHistory:[] },
  { id:'C007', name:'Wexford All Trades', email:'alltrades@wexford.ie', phone:'053-4455667',
    counties:['Wexford','Wicklow'], credits:1, leadsThisMonth:1, jobsWon:3,
    badLeads:2, leadsLost:4, totalLeads:12, status:'Inactive', creditHistory:[], leadHistory:[] },
  { id:'C008', name:'Kerry Home Services', email:'kerryhome@services.ie', phone:'066-8877665',
    counties:['Kerry','Cork','Limerick'], credits:9, leadsThisMonth:8, jobsWon:15,
    badLeads:0, leadsLost:2, totalLeads:24, status:'Active', creditHistory:[], leadHistory:[] },
];

const today = new Date();
const daysAgo = n => { const d=new Date(today); d.setDate(d.getDate()-n); return d.toISOString().split('T')[0]; };
const daysAhead = n => { const d=new Date(today); d.setDate(d.getDate()+n); return d.toISOString().split('T')[0]; };

const INITIAL_LEADS = [
  { id:'L001', source:'Facebook', name:'James O\'Brien', phone:'087-1111001', email:'james.obrien@gmail.com',
    county:'Dublin', jobType:'Roofing', dateReceived:daysAgo(10), status:'Assigned',
    priority:'High', nextActionDate:daysAgo(2), outcome:'Quoted', notes:[
      {text:'Called client, very interested in full roof replacement.',ts:daysAgo(8)+' 09:30'},
      {text:'Sent quote via email.',ts:daysAgo(6)+' 14:00'}],
    assignedContractor:'C001', dateAssigned:daysAgo(8), emailSent:true, jobValue:4800, lastUpdated:daysAgo(3) },

  { id:'L002', source:'Instagram', name:'Siobhan Kelly', phone:'086-2222002', email:'siobhan.kelly@yahoo.com',
    county:'Cork', jobType:'Plumbing', dateReceived:daysAgo(7), status:'Assigned',
    priority:'Medium', nextActionDate:daysAgo(1), outcome:'Contacted',notes:[
      {text:'Spoke on phone, needs bathroom re-pipe.',ts:daysAgo(5)+' 11:00'}],
    assignedContractor:'C002', dateAssigned:daysAgo(5), emailSent:true, jobValue:0, lastUpdated:daysAgo(2) },

  { id:'L003', source:'Facebook', name:'Declan Walsh', phone:'085-3333003', email:'declan.walsh@hotmail.com',
    county:'Galway', jobType:'Electrical', dateReceived:daysAgo(5), status:'Assigned',
    priority:'Low', nextActionDate:daysAhead(3), outcome:'Job Won', notes:[
      {text:'Job confirmed — consumer unit upgrade.',ts:daysAgo(3)+' 16:00'}],
    assignedContractor:'C003', dateAssigned:daysAgo(4), emailSent:true, jobValue:1200, lastUpdated:daysAgo(1) },

  { id:'L004', source:'Instagram', name:'Áine Byrne', phone:'083-4444004', email:'aine.byrne@gmail.com',
    county:'Limerick', jobType:'Landscaping', dateReceived:daysAgo(14), status:'Assigned',
    priority:'Medium', nextActionDate:daysAgo(3), outcome:'Job Won', notes:[
      {text:'Full garden redesign agreed.',ts:daysAgo(10)+' 10:00'},
      {text:'Deposit received.',ts:daysAgo(7)+' 09:00'}],
    assignedContractor:'C004', dateAssigned:daysAgo(12), emailSent:true, jobValue:3500, lastUpdated:daysAgo(4) },

  { id:'L005', source:'Facebook', name:'Pádraig Connolly', phone:'087-5555005', email:'padraig.connolly@icloud.com',
    county:'Kerry', jobType:'Painting', dateReceived:daysAgo(6), status:'Assigned',
    priority:'Low', nextActionDate:daysAhead(2), outcome:'Quoted', notes:[],
    assignedContractor:'C005', dateAssigned:daysAgo(5), emailSent:true, jobValue:0, lastUpdated:daysAgo(2) },

  { id:'L006', source:'Instagram', name:'Niamh Fitzgerald', phone:'086-6666006', email:'niamh.fitz@gmail.com',
    county:'Dublin', jobType:'Roofing', dateReceived:daysAgo(3), status:'Reviewed',
    priority:'High', nextActionDate:daysAhead(1), outcome:'Pending', notes:[
      {text:'Customer rang in, urgent leak in roof.',ts:daysAgo(2)+' 08:45'}],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(1) },

  { id:'L007', source:'Facebook', name:'Ciarán Murphy', phone:'085-7777007', email:'ciaran.murphy@yahoo.ie',
    county:'Cork', jobType:'Electrical', dateReceived:daysAgo(2), status:'New',
    priority:'Medium', nextActionDate:daysAhead(4), outcome:'Pending', notes:[],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(2) },

  { id:'L008', source:'Instagram', name:'Roisín Burke', phone:'087-8888008', email:'roisin.burke@gmail.com',
    county:'Galway', jobType:'Plumbing', dateReceived:daysAgo(20), status:'Assigned',
    priority:'High', nextActionDate:daysAgo(5), outcome:'Job Lost', notes:[
      {text:'Customer went with a local plumber.',ts:daysAgo(6)+' 15:00'}],
    assignedContractor:'C003', dateAssigned:daysAgo(18), emailSent:true, jobValue:0, lastUpdated:daysAgo(5) },

  { id:'L009', source:'Facebook', name:'Tadhg O\'Sullivan', phone:'083-9999009', email:'tadhg.osullivan@icloud.com',
    county:'Wicklow', jobType:'Roofing', dateReceived:daysAgo(12), status:'Assigned',
    priority:'Medium', nextActionDate:daysAhead(5), outcome:'Job Won', notes:[
      {text:'New felt & slates agreed. Starting next week.',ts:daysAgo(9)+' 12:00'}],
    assignedContractor:'C001', dateAssigned:daysAgo(10), emailSent:true, jobValue:6200, lastUpdated:daysAgo(3) },

  { id:'L010', source:'Instagram', name:'Aoife Daly', phone:'086-1010010', email:'aoife.daly@gmail.com',
    county:'Dublin', jobType:'Landscaping', dateReceived:daysAgo(9), status:'Assigned',
    priority:'Low', nextActionDate:daysAgo(1), outcome:'No Answer', notes:[
      {text:'Called 3 times, no answer.',ts:daysAgo(4)+' 09:00'}],
    assignedContractor:'C004', dateAssigned:daysAgo(8), emailSent:true, jobValue:0, lastUpdated:daysAgo(2) },

  { id:'L011', source:'Facebook', name:'Seán Ryan', phone:'087-1111011', email:'sean.ryan@hotmail.com',
    county:'Limerick', jobType:'Roofing', dateReceived:daysAgo(4), status:'Assigned',
    priority:'High', nextActionDate:daysAgo(0), outcome:'Contacted', notes:[],
    assignedContractor:'C005', dateAssigned:daysAgo(3), emailSent:true, jobValue:0, lastUpdated:daysAgo(1) },

  { id:'L012', source:'Instagram', name:'Mairéad Nolan', phone:'086-1212012', email:'mairead.nolan@gmail.com',
    county:'Wexford', jobType:'Painting', dateReceived:daysAgo(16), status:'Assigned',
    priority:'Low', nextActionDate:daysAhead(7), outcome:'Job Won', notes:[
      {text:'5-room house painting confirmed.',ts:daysAgo(12)+' 11:30'}],
    assignedContractor:'C007', dateAssigned:daysAgo(14), emailSent:true, jobValue:2800, lastUpdated:daysAgo(5) },

  { id:'L013', source:'Facebook', name:'Eoin McCarthy', phone:'085-1313013', email:'eoin.mccarthy@gmail.com',
    county:'Kerry', jobType:'Plumbing', dateReceived:daysAgo(8), status:'Assigned',
    priority:'Medium', nextActionDate:daysAhead(2), outcome:'Quoted', notes:[
      {text:'Full bathroom renovation quote sent.',ts:daysAgo(5)+' 13:00'}],
    assignedContractor:'C008', dateAssigned:daysAgo(7), emailSent:true, jobValue:0, lastUpdated:daysAgo(2) },

  { id:'L014', source:'Instagram', name:'Caoimhe Brennan', phone:'083-1414014', email:'caoimhe.brennan@yahoo.ie',
    county:'Kildare', jobType:'Electrical', dateReceived:daysAgo(1), status:'New',
    priority:'Medium', nextActionDate:daysAhead(3), outcome:'Pending', notes:[],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(1) },

  // Duplicate leads (same phone/email as L001 and L002)
  { id:'L015', source:'Facebook', name:'James O Brien', phone:'087-1111001', email:'james.obrien.dup@gmail.com',
    county:'Dublin', jobType:'Roofing', dateReceived:daysAgo(2), status:'Duplicate',
    priority:'Low', nextActionDate:daysAhead(5), outcome:'Pending', notes:[],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(2) },

  { id:'L016', source:'Instagram', name:'Siobhan Kelly', phone:'086-9999999', email:'siobhan.kelly@yahoo.com',
    county:'Cork', jobType:'Plumbing', dateReceived:daysAgo(1), status:'Duplicate',
    priority:'Low', nextActionDate:daysAhead(5), outcome:'Pending', notes:[],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(1) },

  { id:'L017', source:'Facebook', name:'Donal Hegarty', phone:'087-1717017', email:'donal.hegarty@gmail.com',
    county:'Cork', jobType:'Roofing', dateReceived:daysAgo(11), status:'Assigned',
    priority:'High', nextActionDate:daysAgo(4), outcome:'Job Won', notes:[
      {text:'Roof repair completed. Customer satisfied.',ts:daysAgo(6)+' 10:00'}],
    assignedContractor:'C002', dateAssigned:daysAgo(9), emailSent:true, jobValue:2200, lastUpdated:daysAgo(4) },

  { id:'L018', source:'Instagram', name:'Fionnuala Doyle', phone:'086-1818018', email:'fionnuala.doyle@icloud.com',
    county:'Galway', jobType:'Landscaping', dateReceived:daysAgo(13), status:'Assigned',
    priority:'Medium', nextActionDate:daysAgo(2), outcome:'Bad Lead', notes:[
      {text:'Phone number invalid, email bounced.',ts:daysAgo(8)+' 14:00'}],
    assignedContractor:'C004', dateAssigned:daysAgo(11), emailSent:true, jobValue:0, lastUpdated:daysAgo(6) },

  { id:'L019', source:'Facebook', name:'Brendan O\'Connor', phone:'085-1919019', email:'brendan.oconnor@gmail.com',
    county:'Dublin', jobType:'Painting', dateReceived:daysAgo(5), status:'Reviewed',
    priority:'Low', nextActionDate:daysAhead(6), outcome:'Pending', notes:[
      {text:'Reviewed — needs full exterior repaint.',ts:daysAgo(4)+' 16:30'}],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(4) },

  { id:'L020', source:'Instagram', name:'Clodagh Sheridan', phone:'083-2020020', email:'clodagh.sheridan@gmail.com',
    county:'Limerick', jobType:'Electrical', dateReceived:daysAgo(18), status:'Assigned',
    priority:'High', nextActionDate:daysAgo(7), outcome:'Job Won', notes:[
      {text:'Full rewire completed. Invoice paid.',ts:daysAgo(8)+' 11:00'}],
    assignedContractor:'C003', dateAssigned:daysAgo(16), emailSent:true, jobValue:5500, lastUpdated:daysAgo(5) },

  { id:'L021', source:'Facebook', name:'Liam Flanagan', phone:'087-2121021', email:'liam.flanagan@hotmail.com',
    county:'Kerry', jobType:'Roofing', dateReceived:daysAgo(22), status:'Assigned',
    priority:'Medium', nextActionDate:daysAgo(8), outcome:'Job Won', notes:[],
    assignedContractor:'C008', dateAssigned:daysAgo(20), emailSent:true, jobValue:3900, lastUpdated:daysAgo(6) },

  { id:'L022', source:'Instagram', name:'Orla Power', phone:'086-2222022', email:'orla.power@yahoo.ie',
    county:'Wexford', jobType:'Plumbing', dateReceived:daysAgo(7), status:'Assigned',
    priority:'Low', nextActionDate:daysAhead(4), outcome:'Contacted', notes:[
      {text:'Spoke briefly, will call back.',ts:daysAgo(5)+' 10:00'}],
    assignedContractor:'C007', dateAssigned:daysAgo(6), emailSent:true, jobValue:0, lastUpdated:daysAgo(3) },

  { id:'L023', source:'Facebook', name:'Conor Fahy', phone:'085-2323023', email:'conor.fahy@gmail.com',
    county:'Galway', jobType:'Electrical', dateReceived:daysAgo(3), status:'New',
    priority:'Medium', nextActionDate:daysAhead(2), outcome:'Pending', notes:[],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(3) },

  { id:'L024', source:'Instagram', name:'Sinéad Gaffney', phone:'087-2424024', email:'sinead.gaffney@gmail.com',
    county:'Kildare', jobType:'Landscaping', dateReceived:daysAgo(6), status:'Reviewed',
    priority:'Medium', nextActionDate:daysAhead(1), outcome:'Pending', notes:[
      {text:'Reviewed. Large garden project potential.',ts:daysAgo(5)+' 15:00'}],
    assignedContractor:null, dateAssigned:null, emailSent:false, jobValue:0, lastUpdated:daysAgo(5) },

  { id:'L025', source:'Facebook', name:'Muireann Ní Bhriain', phone:'086-2525025', email:'muireann.nibhriain@icloud.com',
    county:'Dublin', jobType:'Plumbing', dateReceived:daysAgo(30), status:'Assigned',
    priority:'High', nextActionDate:daysAgo(15), outcome:'Job Won', notes:[
      {text:'Boiler replacement complete.',ts:daysAgo(20)+' 09:00'}],
    assignedContractor:'C001', dateAssigned:daysAgo(28), emailSent:true, jobValue:7200, lastUpdated:daysAgo(12) },
];

const INITIAL_SETTINGS = {
  counties: ['Dublin','Cork','Galway','Limerick','Kerry','Wicklow','Wexford','Kildare','Louth','Meath','Monaghan','Cavan'],
  jobTypes: [...JOB_TYPES],
  lowCreditThreshold: 3,
  followUpReminderDays: 3,
  emailTemplate: `Dear {{contractor_name}},

We have a new landscaping lead for you:

Customer: {{lead_name}}
Job Type: {{job_type}}
Eircode: {{eircode}}
Timeline: {{timeline}}
Phone/WhatsApp: {{phone}}
Email: {{email}}

Job Description:
{{job_description}}

Please follow up with the customer as soon as possible.

Best regards,
Louth Landscaping Lead Team`
};
