// 高清自绘矢量架构封面：彻底替代存在 AI 错别字的旧位图，
// 视觉语言与整站（深墨蓝 + 暖纸白 + 柔和粉彩 + Iris 紫）完全统一。

const SANS =
  "'Inter Variable', 'PingFang SC', 'HarmonyOS Sans SC', 'Noto Sans SC', 'Microsoft YaHei', system-ui, sans-serif";
const MONO = "'JetBrains Mono Variable', ui-monospace, monospace";

interface LayerNode {
  title: string;
  sub: string;
  highlight?: boolean;
}

interface LayerCol {
  num: string;
  name: string;
  accent: string;
  x: number;
  nodes: LayerNode[];
}

const LAYERS: LayerCol[] = [
  {
    num: '01',
    name: '角色层',
    accent: '#FF9E7A',
    x: 48,
    nodes: [
      { title: '学生端', sub: '简历维护 · 投递跟踪' },
      { title: '企业 HR', sub: '岗位发布 · 发起面试' },
      { title: '教师端', sub: '企业入驻 · 岗位审核' },
      { title: '管理员', sub: '专业管理 · 就业统计' },
    ],
  },
  {
    num: '02',
    name: '前端层',
    accent: '#8FD3FF',
    x: 286,
    nodes: [
      { title: 'Vue 3 + Vite', sub: '组合式 SPA 工程' },
      { title: 'Element Plus', sub: '多角色后台组件库' },
      { title: 'Vue Router / Pinia', sub: '动态菜单 · 状态管理' },
      { title: 'ECharts', sub: '就业数据可视化图表' },
    ],
  },
  {
    num: '03',
    name: '接入与鉴权',
    accent: '#B39DFF',
    x: 524,
    nodes: [
      { title: 'Axios 拦截器', sub: '统一携带 Token 与错误码' },
      { title: 'JWT 无状态认证', sub: '携带用户标识与角色声明', highlight: true },
      { title: '权限拦截器', sub: '按 URI 与角色后端强校验' },
      { title: '全局异常处理', sub: '规范化 REST 响应结构' },
    ],
  },
  {
    num: '04',
    name: '后端服务层',
    accent: '#9EECD0',
    x: 762,
    nodes: [
      { title: 'Spring Boot 3.5', sub: 'Maven 多模块分层架构' },
      { title: 'Controller / Service', sub: '状态流转与业务规则隔离' },
      { title: 'MyBatis Mapper', sub: 'SQL 映射与分页查询' },
      { title: 'Spring AI 模块', sub: '简历解析 · 筛选 · AI 面试', highlight: true },
    ],
  },
  {
    num: '05',
    name: '数据与设施',
    accent: '#FFE08A',
    x: 1000,
    nodes: [
      { title: 'MySQL 8.0', sub: '岗位 · 投递 · 面试记录' },
      { title: 'DeepSeek API', sub: '结构化输出 + 降级回退', highlight: true },
      { title: '阿里云 OSS', sub: '简历 PDF 与附件可靠存储' },
      { title: '状态机约束', sub: '审核 → 投递 → 面试 → 录用' },
    ],
  },
];

export default function CampusArchitectureCover() {
  return (
    <svg
      viewBox="0 0 1280 720"
      xmlns="http://www.w3.org/2000/svg"
      className="block h-full w-full select-none"
      role="img"
      aria-label="智汇校招高校校企就业服务平台五层系统架构图"
    >
      <defs>
        <linearGradient id="arch-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0E1525" />
          <stop offset="55%" stopColor="#121B30" />
          <stop offset="100%" stopColor="#162038" />
        </linearGradient>
        <radialGradient id="arch-glow-1" cx="18%" cy="14%" r="48%">
          <stop offset="0%" stopColor="#B39DFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#B39DFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="arch-glow-2" cx="84%" cy="82%" r="46%">
          <stop offset="0%" stopColor="#8FD3FF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#8FD3FF" stopOpacity="0" />
        </radialGradient>
        <pattern id="arch-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="1280" height="720" fill="url(#arch-bg)" />
      <rect width="1280" height="720" fill="url(#arch-grid)" />
      <rect width="1280" height="720" fill="url(#arch-glow-1)" />
      <rect width="1280" height="720" fill="url(#arch-glow-2)" />

      {/* 顶部标题区 */}
      <g>
        <text x="52" y="54" fontFamily={MONO} fontSize="13" fontWeight="600" letterSpacing="2" fill="#B39DFF">
          SYSTEM ARCHITECTURE · ZHIHUI CAMPUS
        </text>
        <text x="52" y="92" fontFamily={SANS} fontSize="28" fontWeight="600" fill="#FBFAF8">
          智汇校招 · 高校校企就业服务平台架构
        </text>
        <rect x="1028" y="44" width="200" height="32" rx="16" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)" />
        <circle cx="1048" cy="60" r="4" fill="#12A26B" />
        <text x="1062" y="65" fontFamily={MONO} fontSize="12" fill="#E6EAF2">
          zhihui.idnenz.cn
        </text>
      </g>

      {/* 列间连接箭头 */}
      {[262, 500, 738, 976].map((ax) => (
        <g key={ax} stroke="rgba(179,157,255,0.45)" strokeWidth="1.8" fill="none">
          <line x1={ax} y1="365" x2={ax + 20} y2="365" />
          <path d={`M ${ax + 15} 359 L ${ax + 21} 365 L ${ax + 15} 371`} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}

      {/* 五层列卡 */}
      {LAYERS.map((col) => (
        <g key={col.num} transform={`translate(${col.x}, 126)`}>
          <rect
            width="214"
            height="478"
            rx="20"
            fill="rgba(255,255,255,0.045)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
          {/* 顶部色条 */}
          <rect x="16" y="16" width="182" height="4" rx="2" fill={col.accent} opacity="0.9" />

          {/* 列头 */}
          <text x="18" y="46" fontFamily={MONO} fontSize="11.5" fontWeight="600" fill={col.accent}>
            {col.num}
          </text>
          <text x="44" y="46" fontFamily={SANS} fontSize="16" fontWeight="600" fill="#FBFAF8">
            {col.name}
          </text>

          {/* 4 个功能节点 */}
          {col.nodes.map((node, ni) => {
            const ny = 68 + ni * 98;
            return (
              <g key={node.title} transform={`translate(14, ${ny})`}>
                <rect
                  width="186"
                  height="84"
                  rx="13"
                  fill={node.highlight ? 'rgba(91,75,255,0.18)' : 'rgba(14,21,37,0.62)'}
                  stroke={node.highlight ? 'rgba(179,157,255,0.5)' : 'rgba(255,255,255,0.1)'}
                  strokeWidth="1"
                />
                <circle cx="16" cy="28" r="3.5" fill={col.accent} />
                <text x="28" y="33" fontFamily={SANS} fontSize="14.5" fontWeight="600" fill="#FBFAF8">
                  {node.title}
                </text>
                <text x="16" y="59" fontFamily={SANS} fontSize="12" fill="rgba(232,234,240,0.68)">
                  {node.sub}
                </text>
              </g>
            );
          })}
        </g>
      ))}

      {/* 底部数据流总结栏 */}
      <g transform="translate(48, 632)">
        <rect width="1180" height="48" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.09)" />
        <text x="24" y="29" fontFamily={SANS} fontSize="13.5" fontWeight="500" fill="rgba(251,250,248,0.82)">
          前后端分离架构  ·  JWT 无状态角色鉴权  ·  Spring AI 结构化分析与安全降级  ·  OSS 可靠文件存储
        </text>
        <text x="1156" y="29" textAnchor="end" fontFamily={MONO} fontSize="12" fill="rgba(179,157,255,0.85)">
          DEMO VIDEO
        </text>
      </g>
    </svg>
  );
}
