import { RouterProvider } from 'react-router';
import { ConfigProvider } from 'antd';
import { StyleProvider } from '@ant-design/cssinjs';
import viVN from 'antd/locale/vi_VN';
import { router } from './routes';

// TailAdmin values: brand #465fff, gray scale #1d2939 / #344054 / #667085 / #98a2b3, borders #e4e7ec.
const focusRing = '0 0 0 4px rgba(70, 95, 255, 0.12)';
const fieldColors = { hoverBorderColor: '#d0d5dd', activeBorderColor: '#9cb9ff', activeShadow: focusRing };

export default function App() {
  return (
    <StyleProvider layer>
      <ConfigProvider
        locale={viVN}
        theme={{
          token: {
            colorPrimary: '#465fff',
            colorPrimaryHover: '#3641f5',
            colorPrimaryActive: '#2a31d8',
            colorLink: '#465fff',
            colorLinkHover: '#3641f5',
            colorInfo: '#465fff',
            colorSuccess: '#12b76a',
            colorWarning: '#f79009',
            colorError: '#f04438',
            colorBgLayout: '#f9fafb',
            colorText: '#1d2939',
            colorTextSecondary: '#667085',
            colorTextTertiary: '#98a2b3',
            colorTextPlaceholder: '#98a2b3',
            colorBorder: '#d0d5dd',
            colorBorderSecondary: '#e4e7ec',
            colorSplit: '#f2f4f7',
            colorFillAlter: '#f9fafb',
            borderRadius: 8,
            borderRadiusLG: 16,
            borderRadiusSM: 6,
            controlHeight: 40,
            controlOutline: 'rgba(70, 95, 255, 0.12)',
            boxShadowSecondary: '0 12px 16px -4px rgba(16, 24, 40, 0.08), 0 4px 6px -2px rgba(16, 24, 40, 0.03)',
            fontFamily: "'Google Sans', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
            fontSize: 14,
            lineHeight: 1.5715,
          },
          components: {
            Card: {
              headerHeight: 64, headerHeightSM: 56, headerFontSize: 18, headerFontSizeSM: 16,
              headerPadding: 24, headerPaddingSM: 20, bodyPadding: 24, bodyPaddingSM: 20,
            },
            Table: {
              headerBg: 'transparent', headerColor: '#667085', headerSplitColor: 'transparent', headerSortActiveBg: '#f9fafb',
              headerSortHoverBg: '#f9fafb', cellPaddingBlock: 12, cellPaddingInline: 16, rowHoverBg: '#f9fafb', borderColor: '#f2f4f7',
            },
            Button: {
              fontWeight: 400, defaultColor: '#344054', defaultBorderColor: '#d0d5dd', defaultHoverBg: '#f9fafb',
              defaultHoverColor: '#1d2939', defaultHoverBorderColor: '#d0d5dd', defaultActiveBorderColor: '#d0d5dd',
              defaultActiveColor: '#1d2939', primaryShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
              defaultShadow: '0 1px 2px rgba(16, 24, 40, 0.05)', dangerShadow: 'none',
            },
            Input: fieldColors,
            InputNumber: fieldColors,
            Select: { hoverBorderColor: '#d0d5dd', activeBorderColor: '#9cb9ff', activeOutlineColor: 'rgba(70, 95, 255, 0.12)',
              optionSelectedBg: '#ecf3ff', optionSelectedColor: '#465fff', optionActiveBg: '#f9fafb' },
            DatePicker: fieldColors,
            Statistic: { titleFontSize: 14, contentFontSize: 28 },
            Menu: {
              itemHeight: 44, itemBorderRadius: 8, itemMarginInline: 0, itemMarginBlock: 4, iconSize: 20, collapsedIconSize: 20,
              itemBg: 'transparent', subMenuItemBg: 'transparent', itemColor: '#344054', itemHoverColor: '#344054',
              itemHoverBg: '#f2f4f7', itemSelectedBg: '#ecf3ff', itemSelectedColor: '#465fff', itemActiveBg: '#ecf3ff',
              subMenuItemSelectedColor: '#465fff', iconMarginInlineEnd: 12, collapsedWidth: 56,
              // Dark sidebar (the centre's own look); only the collapse behaviour follows TailAdmin.
              darkItemBg: '#001529', darkSubMenuItemBg: 'transparent', darkPopupBg: '#001529',
              darkItemColor: 'rgba(255, 255, 255, 0.72)', darkItemHoverBg: 'rgba(255, 255, 255, 0.08)',
              darkItemSelectedBg: '#465fff', darkItemSelectedColor: '#ffffff',
            },
            Layout: { siderBg: '#001529', headerBg: '#ffffff', headerHeight: 76, headerPadding: '0 24px', bodyBg: '#f9fafb' },
            Segmented: { trackBg: '#f2f4f7', trackPadding: 2, itemColor: '#667085', itemHoverColor: '#344054',
              itemHoverBg: 'transparent', itemSelectedBg: '#ffffff', itemSelectedColor: '#1d2939' },
            Tabs: { horizontalItemGutter: 28, itemColor: '#667085', itemHoverColor: '#344054', inkBarColor: '#465fff' },
            Modal: { titleFontSize: 18 },
            Pagination: { itemSize: 36, itemSizeSM: 28 },
            Badge: { dotSize: 8 },
          },
        }}
      >
        <RouterProvider router={router} />
      </ConfigProvider>
    </StyleProvider>
  );
}
