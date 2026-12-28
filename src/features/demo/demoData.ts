export type Stage = 'new' | 'contacted' | 'interested' | 'trial' | 'enrolled' | 'lost';
export interface Activity { id: number; content: string; created_at: string; kind?: string; engagement?: string; }
export interface DemoLead {
  id: number; full_name: string; email: string; phone: string | null; course_id: number;
  assigned_to?: number; status: Stage; lead_source: string; createdAt: string;
  last_contacted: string | null; notes: string; activities: Activity[]; student_id?: number;
  aiScore: { probability_score: number /* 0..100, same scale as the API */ }; lost_reason?: string;
}
export interface DemoStudent {
  id: number; full_name: string; email: string; class_id: number | null; lead_id?: number;
  attendance: number | null; score: number | null; risk: 'high' | 'medium' | 'low' | null;
  /** Facts shown next to the risk level; null for a student who has not joined a class. */
  sessions: { attended: number; recorded: number; absent: number; consecutive: number } | null;
  exercises: number[]; risk_score: number | null; evaluated_at: string | null;
}
export interface Payment { id: number; amount: number; method: string; paid_at: string; reference_code: string; }
export interface Invoice { id: number; student_id: number; class_id: number; total: number; due: string; payments: Payment[]; }
export interface DemoState { leads: DemoLead[]; students: DemoStudent[]; invoices: Invoice[]; }
export const demoCourses = [{id:1,name:'IELTS 6.5',fee:6000000},{id:2,name:'TOEIC 650',fee:4500000},{id:3,name:'Giao tiếp B1',fee:3000000}];
export const demoSales = [{id:1,role:'sale',full_name:'Nguyễn Thu Hà'},{id:2,role:'sale',full_name:'Lê Minh Đức'}];
export const demoClasses = [
  {id:1,name:'IELTS tối',course_id:1,teacher:'Cô Hoàng Mai',room:'P.201',schedule:'Thứ 2, 4, 6 · 18:00–19:30',days:[1,3,5],starts:-49,ends:56,max_students:12},
  {id:2,name:'TOEIC 650',course_id:2,teacher:'Thầy Anh Nam',room:'P.102',schedule:'Thứ 3, 5, 7 · 18:00–19:30',days:[2,4,6],starts:-49,ends:56,max_students:12},
  {id:3,name:'Giao tiếp B1',course_id:3,teacher:'Cô Hoàng Mai',room:'P.201',schedule:'Thứ 3, 5 · 08:00–09:30',days:[2,4],starts:-72,ends:40,max_students:10},
];
/** Collected in the five months before this one; the current month is the sum of the session's payments. */
export const demoPastRevenue = [21000000,24500000,23000000,28500000,31000000];
export const money = (value: number) => value.toLocaleString('vi-VN') + ' đ';
export const paid = (invoice: Invoice) => invoice.payments.reduce((sum,payment) => sum + payment.amount,0);
export const remaining = (invoice: Invoice) => invoice.total - paid(invoice);
export const collectionStatus = (invoice: Invoice, now = Date.now()) => remaining(invoice) === 0 ? 'paid' : new Date(invoice.due).getTime() < now ? 'overdue' : paid(invoice) > 0 ? 'partial' : 'pending';

export function createDemoState(now = Date.now()): DemoState {
  const day = (offset: number) => new Date(now + offset*86400000).toISOString();
  const names = ['Nguyễn Hoàng An','Trần Minh Quân','Lê Ngọc Linh','Phạm Hà My','Võ Gia Bảo','Đỗ Khánh Vy','Trần Bảo Ngọc','Bùi Anh Khoa','Nguyễn Minh Châu','Lê Quỳnh Anh','Phạm Đức Huy','Hoàng Tuấn Kiệt','Vũ Thanh Trúc','Đặng Phương Anh','Trần Hải Đăng','Lý Ngọc Hân','Hồ Gia Huy','Dương Bảo Trân'];
  const students: DemoStudent[] = names.map((full_name,i) => {
    const attended=i===1 ? 13 : i===5 ? 16 : 18+i%3;
    const base=7+i%3*.5;
    const exercises=i===1 ? [6,4.5,4,4,5.5] : i===5 ? [6.5,4.5,6,4,6] : [base-.5,base,base+.5,base-1,base];
    return {
      id:i+1, full_name, email:'student'+(i+1)+'@example.com', class_id:i===1 ? 1 : i%3+1,
      sessions:{attended, recorded:20, absent:20-attended, consecutive:i===1 ? 3 : i===5 ? 2 : 0},
      attendance:attended*5, exercises, score:exercises[4],
      risk:i===1 ? 'high' : i===5 ? 'medium' : 'low', risk_score:i===1 ? 78 : i===5 ? 54 : 8+i, evaluated_at:day(-1),
    };
  });
  const leadNames = ['Nguyễn Mai Anh','Trần Tuấn Anh','Lê Minh Thư','Phạm Quang Huy','Võ Thảo Nhi','Đỗ Anh Tú','Bùi Ngọc Mai','Nguyễn Đức Anh','Hoàng Minh Tâm','Vũ Khánh An','Đặng Quốc Bảo','Lý Hồng Nhung'];
  const stages: Stage[] = ['new','trial','interested','contacted','new','trial','interested','contacted','enrolled','lost','interested','contacted'];
  const leads = leadNames.map((full_name,i): DemoLead => ({
    id:i+1, full_name, email:'lead'+(i+1)+'@example.com', phone:null, course_id:i%3+1,
    assigned_to:i%4===0 ? undefined : i%2+1, status:stages[i], lead_source:['website_organic','facebook','referral','website_organic','facebook'][i%5],
    createdAt:day(-10-i), last_contacted:i%4===0 ? null : day(-i%5), notes:'Quan tâm lịch học và lộ trình phù hợp.',
    activities:[{id:1,content:'Tiếp nhận nhu cầu tìm hiểu khóa học.',created_at:day(-4)}],
    aiScore:{probability_score:[89,82,65,48,77,71,56,36,84,22,69,51][i]},
  }));
  const invoices = students.map((student,i): Invoice => {
    const cls=demoClasses.find(item => item.id===student.class_id)!;
    const total=demoCourses.find(item => item.id===cls.course_id)!.fee;
    const amount=i%3===0 || i===1 ? total/2 : i%3===1 ? 0 : total;
    return {id:i+1, student_id:student.id, class_id:cls.id, total, due:day(i%4===0 ? -4 : 8),
      payments:amount ? [{id:i+1,amount,method:'bank_transfer',paid_at:day(-2),reference_code:'DEMO-'+(i+1)}] : []};
  });
  return {leads,students,invoices};
}

export type DemoAction =
  | {type:'reset'; state:DemoState}
  | {type:'updateLead'; id:number; patch:Partial<Pick<DemoLead,'status'|'assigned_to'|'notes'|'lost_reason'>>}
  | {type:'createLead'; lead:DemoLead}
  | {type:'addActivity'; id:number; content:string; at:string; kind?:string; engagement?:string}
  | {type:'convert'; id:number}
  | {type:'pay'; id:number; amount:number; method:string; at:string; reference:string};

export function demoReducer(state: DemoState,action: DemoAction): DemoState {
  switch(action.type) {
    case 'reset': return action.state;
    case 'createLead': return state.leads.some(item=>item.id===action.lead.id) ? state : {...state,leads:[action.lead,...state.leads]};
    case 'updateLead': return {...state,leads:state.leads.map(item=>item.id===action.id ? {...item,...action.patch} : item)};
    case 'addActivity':
      if (!action.content.trim()) return state;
      return {...state,leads:state.leads.map(item=>item.id===action.id ? {...item,last_contacted:action.at,activities:[...item.activities,{id:Math.max(0,...item.activities.map(a=>a.id))+1,content:action.content.trim(),created_at:action.at,kind:action.kind,engagement:action.engagement}]} : item)};
    case 'convert': {
      const lead=state.leads.find(item=>item.id===action.id);
      if(!lead || lead.student_id || state.students.some(item=>item.lead_id===lead.id)) return state;
      const id=Math.max(0,...state.students.map(item=>item.id))+1;
      return {...state,leads:state.leads.map(item=>item.id===lead.id ? {...item,status:'enrolled',student_id:id} : item),
        students:[...state.students,{id,full_name:lead.full_name,email:lead.email,lead_id:lead.id,class_id:null,attendance:null,score:null,risk:null,sessions:null,exercises:[],risk_score:null,evaluated_at:null}]};
    }
    case 'pay': {
      const invoice=state.invoices.find(item=>item.id===action.id);
      if(!invoice || !Number.isSafeInteger(action.amount) || action.amount<=0 || action.amount>remaining(invoice)) return state;
      const id=Math.max(0,...state.invoices.flatMap(item=>item.payments.map(payment=>payment.id)))+1;
      return {...state,invoices:state.invoices.map(item=>item.id===action.id ? {...item,payments:[...item.payments,{id,amount:action.amount,method:action.method,paid_at:action.at,reference_code:action.reference}]} : item)};
    }
    default:return state;
  }
}
