## 1. 架构设计

```mermaid
graph TD
    A["浏览器"] --> B["React + Vite 前端"]
    B --> C["Three.js 3D引擎"]
    B --> D["UI组件层"]
    C --> E["河谷地形"]
    C --> F["水坝模型"]
    C --> G["水流粒子"]
    C --> H["水轮机动画"]
    D --> I["控制面板"]
    D --> J["数据仪表盘"]
    B --> K["物理计算模块"]
    K --> L["水位计算"]
    K --> M["流量计算"]
    K --> N["发电功率计算"]
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3
- **3D引擎**: three@0.160
- **React Three Fiber**: @react-three/fiber@8 + @react-three/drei@9
- **状态管理**: React Hooks (useState, useRef) 简单场景无需复杂状态管理
- **动画**: Three.js 内置动画 + requestAnimationFrame

## 3. 目录结构

```
src/
├── components/
│   ├── Scene3D.tsx          # 3D场景主组件
│   ├── ControlPanel.tsx     # 左侧控制面板
│   ├── DataPanel.tsx        # 右侧数据面板
│   └── WarningAlert.tsx     # 警告提示组件
├── three/
│   ├── Terrain.tsx          # 河谷地形组件
│   ├── Dam.tsx              # 水坝组件
│   ├── Water.tsx            # 水流/水面组件
│   ├── Turbine.tsx          # 水轮机组件
│   └── SkyEnvironment.tsx   # 天空环境
├── hooks/
│   └── usePhysics.ts        # 物理计算Hook
├── utils/
│   └── constants.ts         # 常量配置
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 物理计算模型

### 4.1 核心参数

| 参数 | 符号 | 单位 | 说明 |
|------|------|------|------|
| 坝高 | H | 米 | 可调节范围 0-100m |
| 闸门开度 | G | % | 可调节范围 0-100% |
| 上游水位 | h_up | 米 | 随蓄水量变化 |
| 下游水位 | h_down | 米 | 随放水流量变化 |
| 库容 | V | 立方米 | 水库蓄水量 |
| 流量 | Q | 立方米/秒 | 通过闸门的流量 |
| 发电功率 | P | 千瓦 | 水轮机输出功率 |

### 4.2 计算公式

- **库容计算**: V ≈ 河谷横截面积 × 水库长度 × 水位高度系数
- **流量公式**: Q = C_d × A × √(2gΔh)  (简化为与闸门开度和水位差成正比)
- **发电功率**: P = η × ρ × g × Q × h  (η为效率系数，约0.8)
- **水位变化**: dh/dt = (入流 - 出流) / 水面面积

## 5. 组件数据传递

```mermaid
graph LR
    A["App.tsx"] -->|"state: damHeight, gateOpen"| B["ControlPanel"]
    A -->|"state: physicsData"| C["DataPanel"]
    A -->|"props: damHeight, gateOpen"| D["Scene3D"]
    D -->|"callback: onPhysicsUpdate"| A
    D --> E["Terrain"]
    D --> F["Dam"]
    D --> G["Water"]
    D --> H["Turbine"]
```

## 6. 性能优化策略

1. **3D性能**:
   - 使用简化几何体 (BoxGeometry, PlaneGeometry)
   - 合并几何体减少draw call
   - 粒子系统使用 Points 而非独立Mesh
   - 限制粒子数量在500以内

2. **计算优化**:
   - 物理计算与渲染循环解耦
   - 使用 requestAnimationFrame 的 delta time
   - 数据更新节流，UI面板每100ms更新一次

3. **内存管理**:
   - 组件卸载时清理Three.js资源
   - 复用几何体和材质
