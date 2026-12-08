import { RouterProvider } from 'react-router';
import { ConfigProvider } from 'antd';
import { StyleProvider } from '@ant-design/cssinjs';
import viVN from 'antd/locale/vi_VN';
import { router } from './routes';
import { AuthProvider } from '../shared/contexts/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <StyleProvider layer>
        <ConfigProvider
          locale={viVN}
          theme={{
            token: {
              // One calm brand blue; red/orange/green are reserved for status.
              colorPrimary: '#1677ff',
              colorLink: '#1677ff',
              colorBgLayout: '#f0f2f5',
              colorText: '#1f2329',
              colorTextSecondary: '#6b7280',
              colorBorder: '#d6d9de',
              colorBorderSecondary: '#eceef1',
              borderRadius: 6,
              controlHeight: 34,
              fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
              fontSize: 14,
              lineHeight: 1.6,
            },
            components: {
              Card: { headerHeight: 48, headerFontSize: 15, bodyPadding: 20, bodyPaddingSM: 16 },
              Table: { headerBg: '#fafafa', headerColor: '#262626', cellPaddingBlock: 12, cellPaddingInline: 16, rowHoverBg: '#f6f8fc', borderColor: '#eceef1' },
              Button: { fontWeight: 400, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
              Statistic: { titleFontSize: 13, contentFontSize: 26 },
              Menu: { itemHeight: 40, itemBorderRadius: 6, itemMarginInline: 8, iconSize: 15,
                darkItemBg: '#001529', darkSubMenuItemBg: '#000c17', darkItemSelectedBg: '#1677ff', darkPopupBg: '#001529' },
              Layout: { siderBg: '#001529', headerBg: '#ffffff', triggerBg: '#002140' },
              Tag: { defaultBg: '#f3f4f6' },
              Tabs: { horizontalItemGutter: 28 },
            },
          }}
        >
          <RouterProvider router={router} />
        </ConfigProvider>
      </StyleProvider>
    </AuthProvider>
  );
}
