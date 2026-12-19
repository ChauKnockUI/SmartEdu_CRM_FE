import { createContext, useContext, useEffect, useReducer, useState, type Dispatch } from 'react';
import { Alert, Avatar, Button, Drawer, Grid, Input, Layout, Menu, Modal, Space, Tag } from 'antd';
import { BookOutlined, CustomerServiceOutlined, DashboardOutlined, DollarOutlined, HomeOutlined, MenuFoldOutlined, MenuUnfoldOutlined, QuestionCircleOutlined, ReloadOutlined, RobotOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { createDemoState, demoReducer, type DemoAction, type DemoState } from './demoData';
import { BrandMark } from '../../shared/components/BrandMark';
import './demo.css';

const DemoContext = createContext<{state:DemoState;dispatch:Dispatch<DemoAction>} | null>(null);
export function useDemo() { const context=useContext(DemoContext); if(!context) throw new Error('Demo provider missing'); return context; }

export function DemoLayout() {
  const [state,dispatch]=useReducer(demoReducer,undefined,()=>createDemoState());
  const [revision,setRevision]=useState(0);
  const [collapsed,setCollapsed]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [help,setHelp]=useState(false);
  const screens=Grid.useBreakpoint();
  const mobile=!screens.md;
  const location=useLocation();
  const navigate=useNavigate();
  useEffect(()=>{setMobileOpen(false);},[location.pathname]);
  useEffect(()=>{const old=document.title; document.title='SmartEdu CRM — Trải nghiệm demo';return()=>{document.title=old;};},[]);
  const menuItems=[
    {key:'/demo',icon:<DashboardOutlined/>,label:'Dashboard'},
    {key:'crm',icon:<CustomerServiceOutlined/>,label:'CRM',children:[{key:'/demo/crm/leads',icon:<UserOutlined/>,label:'Quản lý leads'}]},
    {key:'lms',icon:<BookOutlined/>,label:'LMS',children:[{key:'/demo/lms/students',icon:<TeamOutlined/>,label:'Học viên'},{key:'/demo/lms/classes',icon:<BookOutlined/>,label:'Lớp học'}]},
    {key:'finance',icon:<DollarOutlined/>,label:'Tài chính',children:[{key:'/demo/finance/payments',icon:<DollarOutlined/>,label:'Thanh toán'}]},
    {key:'ai',icon:<RobotOutlined/>,label:'AI & Insights',children:[{key:'/demo/ai/predictions',icon:<RobotOutlined/>,label:'Dropout Risk'}]},
  ];
  const selected=location.pathname.includes('/crm/')?'/demo/crm/leads':location.pathname.includes('/lms/students')?'/demo/lms/students':location.pathname.includes('/lms/classes')?'/demo/lms/classes':location.pathname;
  const reset=()=>Modal.confirm({title:'Đặt lại dữ liệu mẫu?',content:'Các thay đổi trong phiên demo sẽ được xóa và bộ dữ liệu ban đầu sẽ được khôi phục.',okText:'Đặt lại',cancelText:'Giữ lại',onOk:()=>{dispatch({type:'reset',state:createDemoState()});setRevision(value=>value+1);}});
  const menu=<><div className="sd-sidebar-brand"><span className="sd-brand-row"><BrandMark size={collapsed&&!mobile?34:28} title={collapsed&&!mobile?'SmartEdu CRM':undefined}/>{!(collapsed&&!mobile)&&'SmartEdu CRM'}</span><small>{(!collapsed||mobile)&&'TRUNG TÂM ÁNH DƯƠNG · DEMO'}</small></div><Menu theme="dark" mode="inline" selectedKeys={[selected]} defaultOpenKeys={['crm','lms','finance','ai']} items={menuItems} onClick={({key})=>navigate(key)}/><div className="sd-sidebar-footer">Dữ liệu mẫu · Không gian trải nghiệm</div></>;
  return <DemoContext.Provider value={{state,dispatch}}><Layout className="sd-layout" style={{minHeight:'100vh'}}>
    {!mobile&&<Layout.Sider trigger={null} collapsible collapsed={collapsed} width={248} style={{overflow:'auto',height:'100vh',position:'fixed',left:0,top:0,bottom:0,zIndex:20}}>{menu}</Layout.Sider>}
    {mobile&&<Drawer open={mobileOpen} onClose={()=>setMobileOpen(false)} placement="left" width={260} styles={{body:{padding:0,background:'#001529'}}} title="Điều hướng demo">{menu}</Drawer>}
    <Layout style={{marginLeft:mobile?0:collapsed?80:248,transition:'margin-left .2s',minWidth:0}}>
      <Layout.Header className="sd-header"><Space><Button type="text" aria-label="Đóng mở thanh điều hướng" icon={collapsed&&!mobile?<MenuUnfoldOutlined/>:<MenuFoldOutlined/>} onClick={()=>mobile?setMobileOpen(true):setCollapsed(!collapsed)}/>{!mobile&&<Input.Search aria-label="Tìm học viên trong demo" placeholder="Tìm học viên..." style={{width:245}} onSearch={query=>navigate('/demo/lms/students?q='+encodeURIComponent(query))}/>}</Space><Space><Button icon={<QuestionCircleOutlined/>} onClick={()=>setHelp(true)} aria-label="Hướng dẫn demo"/><Link to="/landing"><Button icon={<HomeOutlined/>}><span className="sd-desktop-label">Website</span></Button></Link><Avatar style={{background:'#1890ff'}}>AD</Avatar></Space></Layout.Header>
      <div className="sd-demo-banner"><div><Tag color="blue">DEMO</Tag><strong>Bạn đang xem dữ liệu minh họa</strong><span>Thao tác chỉ lưu trong phiên này. Tải lại trang để bắt đầu lại.</span></div><Space wrap><Button size="small" icon={<ReloadOutlined/>} onClick={reset}>Đặt lại</Button><Link to="/landing?register=1"><Button type="primary" size="small">Đăng ký dùng thử</Button></Link></Space></div>
      <Layout.Content className="sd-content"><div key={revision}><Outlet/></div></Layout.Content>
    </Layout>
    <Modal title="Khám phá SmartEdu với dữ liệu mẫu" open={help} onCancel={()=>setHelp(false)} footer={<Button type="primary" onClick={()=>setHelp(false)}>Bắt đầu khám phá</Button>}><p>Demo giữ cách dùng quen thuộc của hệ thống: menu bên trái, bộ lọc, bảng dữ liệu, hồ sơ chi tiết và biểu mẫu.</p><ol className="sd-help-list"><li>CRM: mở hồ sơ, thêm ghi chú, phân công và chuyển thành học viên.</li><li>LMS: xem danh sách lớp, lịch và tình hình học viên.</li><li>Tài chính: lọc khoản cần thu và ghi nhận khoản thu mẫu.</li><li>AI: xem đánh giá rủi ro được chuẩn bị sẵn.</li></ol><Alert type="info" showIcon title="Dữ liệu hoàn toàn giả lập. Không nhập thông tin khách hàng thật. Demo không gửi tin nhắn hoặc tạo thanh toán thật."/></Modal>
  </Layout></DemoContext.Provider>;
}
