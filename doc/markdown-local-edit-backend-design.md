# Markdown 局部编辑工具 - 后端设计文档

## 1. 技术栈与架构设计

### 1.1 核心技术栈

| 技术领域    | 选型               | 版本要求 | 说明                            |
| ----------- | ------------------ | -------- | ------------------------------- |
| 后端框架    | NestJS             | ^10.0.0  | 基于 TypeScript 的 Node.js 框架 |
| 语言        | TypeScript         | ^5.3.0   | 严格模式                        |
| 构建工具    | Vite               | ^5.0.0   | 快速开发与热更新                |
| 状态管理    | -                  | -        | 无状态设计，使用 Redis 缓存     |
| 缓存        | Redis              | ^7.0.0   | 缓存 LLM 响应和会话数据         |
| 数据库      | SQLite             | ^3.0.0   | 存储用户配置和历史记录          |
| LLM 集成    | LangChain          | ^0.2.0   | LLM 调用和链式操作              |
| LLM 集成    | LangGraph          | ^0.1.0   | 复杂工作流管理                  |
| HTTP 服务器 | NestJS 内置        | -        | 处理 REST API 和 SSE 请求       |
| 流式响应    | Server-Sent Events | -        | 实时推送 LLM 生成内容           |
| 样式方案    | -                  | -        | 无前端样式需求                  |

### 1.2 项目结构

```
backend/
├── src/
│   ├── app/
│   │   ├── app.module.ts           # 应用主模块
│   │   ├── app.controller.ts       # 根控制器
│   │   └── app.service.ts          # 根服务
│   ├── modules/
│   │   ├── markdown/
│   │   │   ├── markdown.module.ts  # Markdown 处理模块
│   │   │   ├── markdown.controller.ts  # Markdown 控制器
│   │   │   ├── markdown.service.ts     # Markdown 处理服务
│   │   │   └── dto/
│   │   │       ├── edit-request.dto.ts # 编辑请求 DTO
│   │   │       └── edit-response.dto.ts # 编辑响应 DTO
│   │   ├── llm/
│   │   │   ├── llm.module.ts       # LLM 集成模块
│   │   │   ├── llm.service.ts      # LLM 服务
│   │   │   ├── langchain/
│   │   │   │   ├── langchain.service.ts # LangChain 服务
│   │   │   │   └── chains/
│   │   │   │       └── edit-chain.ts # 编辑链
│   │   │   └── langgraph/
│   │   │       ├── langgraph.service.ts # LangGraph 服务
│   │   │       └── graphs/
│   │   │           └── edit-graph.ts # 编辑图
│   │   ├── sse/
│   │   │   ├── sse.module.ts       # SSE 模块
│   │   │   ├── sse.service.ts      # SSE 服务
│   │   │   └── sse.controller.ts   # SSE 控制器
│   │   └── cache/
│   │       ├── cache.module.ts     # 缓存模块
│   │       └── cache.service.ts    # 缓存服务
│   ├── shared/
│   │   ├── config/
│   │   │   └── config.service.ts   # 配置服务
│   │   ├── utils/
│   │   │   ├── markdown.utils.ts   # Markdown 工具
│   │   │   └── stream.utils.ts     # 流式处理工具
│   │   └── constants/
│   │       └── constants.ts        # 常量定义
│   ├── main.ts                     # 应用入口
│   └── config/
│       └── configuration.ts        # 配置文件
├── .env.example                    # 环境变量示例
├── nest-cli.json                   # NestJS CLI 配置
├── package.json                    # 依赖管理
├── tsconfig.json                   # TypeScript 配置
└── README.md                       # 项目说明
```

### 1.3 系统架构图

```mermaid
sequenceDiagram
    participant Client as 前端
    participant API as NestJS API
    participant SSE as SSE 服务
    participant LLM as LLM 服务
    participant LangChain as LangChain
    participant LangGraph as LangGraph
    participant Cache as Redis 缓存
    participant DB as SQLite 数据库

    Client->>API: POST /api/markdown/edit (selectedText, markdownBlock, fullMarkdown, instruction)
    API->>SSE: 创建 SSE 连接
    SSE->>LLM: 处理编辑请求
    LLM->>LangChain: 构建编辑链
    LangChain->>LangGraph: 执行编辑工作流
    LangGraph->>Cache: 缓存中间结果
    LangGraph->>SSE: 流式返回生成内容
    SSE->>Client: 流式推送更新 (SSE)
    LangGraph->>DB: 存储编辑历史
    Client->>API: 完成编辑请求
```

## 2. 核心功能需求

### 2.1 Markdown 局部编辑

**优先级：P0**

- 接收前端发送的 Markdown 局部编辑请求
- 调用 LLM 进行内容修改
- 保持除选中部分外的其他内容不变
- 支持流式响应，实时推送 LLM 生成内容

### 2.2 LLM 集成

**优先级：P0**

- 集成 LangChain 用于 LLM 调用和链式操作
- 集成 LangGraph 用于复杂工作流管理
- 支持多种 LLM 模型（如 OpenAI、Anthropic 等）
- 提供模型切换和参数配置

### 2.3 流式响应

**优先级：P0**

- 使用 Server-Sent Events (SSE) 实现流式响应
- 实时推送 LLM 生成的内容
- 支持取消正在进行的请求
- 处理流式响应的错误情况

### 2.4 缓存与存储

**优先级：P1**

- 使用 Redis 缓存 LLM 响应和会话数据
- 使用 SQLite 存储用户配置和编辑历史
- 实现缓存过期策略
- 提供历史记录查询接口

### 2.5 错误处理与监控

**优先级：P1**

- 完善的错误处理机制
- 详细的日志记录
- 监控系统运行状态
- 提供健康检查接口

## 3. 核心流程设计

### 3.1 Markdown 局部编辑流程

```mermaid
flowchart TD
    A[接收前端请求<br>markdown.controller.ts] --> B[参数验证<br>edit-request.dto.ts]
    B --> C[创建 SSE 连接<br>sse.service.ts]
    C --> D[构建编辑请求<br>markdown.service.ts]
    D --> E[调用 LLM 服务<br>llm.service.ts]
    E --> F[构建 LangChain 链<br>langchain.service.ts]
    F --> G[执行 LangGraph 工作流<br>langgraph.service.ts]
    G --> H[流式返回生成内容<br>sse.service.ts]
    H --> I[前端接收流式数据<br>客户端]
    G --> J[存储编辑历史<br>markdown.service.ts]
    I --> K[完成编辑请求<br>客户端]
    J --> L[返回最终响应<br>markdown.controller.ts]
```

### 3.2 SSE 流式响应流程

```mermaid
flowchart TD
    A[前端发起 SSE 连接<br>EventSource] --> B[后端创建 SSE 连接<br>sse.controller.ts]
    B --> C[生成连接 ID<br>sse.service.ts]
    C --> D[存储连接信息<br>sse.service.ts]
    D --> E[调用 LLM 服务<br>llm.service.ts]
    E --> F[LLM 开始生成<br>langchain.service.ts]
    F --> G[流式获取生成内容<br>langgraph.service.ts]
    G --> H[推送数据到前端<br>sse.service.ts]
    H --> I[前端接收数据<br>客户端]
    I --> J{是否继续生成?}
    J -->|是| G
    J -->|否| K[关闭 SSE 连接<br>sse.service.ts]
    K --> L[返回完成状态<br>sse.controller.ts]
```

## 4. 核心 API 设计

### 4.1 Markdown 编辑 API

#### 4.1.1 局部编辑请求

**请求**：

```
POST /api/markdown/edit
Content-Type: application/json

{
  "selectedText": "这是一段需要修改的文本",
  "markdownBlock": "这是一段需要修改的文本，它位于一个 Markdown 块中",
  "fullMarkdown": "# 文档标题\n\n这是一段需要修改的文本，它位于一个 Markdown 块中\n\n这是另一段文本，不应该被修改",
  "instruction": "将选中的文本改为更口语化的表达",
  "stream": true
}
```

**响应**：

```
HTTP/1.1 200 OK
Content-Type: text/event-stream

event: start
data: {"requestId": "req-123456", "status": "processing"}

event: chunk
data: {"text": "这是一段需要修改的文本，", "isDone": false}

event: chunk
data: {"text": "咱们换个更口语的说法吧", "isDone": false}

event: end
data: {"text": "这是一段需要修改的文本，咱们换个更口语的说法吧", "isDone": true, "status": "completed"}
```

#### 4.1.2 编辑历史查询

**请求**：

```
GET /api/markdown/history
```

**响应**：

```
HTTP/1.1 200 OK
Content-Type: application/json

{
  "success": true,
  "items": [
    {
      "id": "hist-123456",
      "timestamp": 1706918400000,
      "selectedText": "这是一段需要修改的文本",
      "instruction": "将选中的文本改为更口语化的表达",
      "originalBlock": "这是一段需要修改的文本，它位于一个 Markdown 块中",
      "updatedBlock": "这是一段需要修改的文本，咱们换个更口语的说法吧",
      "status": "completed"
    }
  ]
}
```

### 4.2 SSE 连接 API

#### 4.2.1 创建 SSE 连接

**请求**：

```
GET /api/sse/connect?requestId=req-123456
Accept: text/event-stream
```

**响应**：

```
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive

event: connect
data: {"connectionId": "conn-123456", "status": "connected"}

event: chunk
data: {"text": "正在生成...", "progress": 0.1}

event: chunk
data: {"text": "这是修改后的内容", "progress": 0.5}

event: end
data: {"text": "这是修改后的完整内容", "progress": 1.0, "status": "completed"}
```

## 5. 核心服务设计

### 5.1 MarkdownService

**职责**：处理 Markdown 相关的业务逻辑，包括局部编辑和历史记录管理。

**核心方法**：

- `editMarkdown(request: EditRequest): Observable<EditResponse>` - 处理 Markdown 局部编辑请求
- `getEditHistory(): Promise<EditHistoryItem[]>` - 获取编辑历史记录
- `saveEditHistory(item: EditHistoryItem): Promise<EditHistoryItem>` - 保存编辑历史记录

### 5.2 LLMSerivce

**职责**：集成 LLM 相关的服务，包括 LangChain 和 LangGraph。

**核心方法**：

- `generate(prompt: string, options?: GenerateOptions): Observable<string>` - 生成文本
- `streamGenerate(prompt: string, options?: GenerateOptions): Observable<string>` - 流式生成文本
- `getModel(modelName: string): BaseLanguageModel` - 获取指定的 LLM 模型

### 5.3 LangChainService

**职责**：集成 LangChain 用于 LLM 调用和链式操作。

**核心方法**：

- `createEditChain(): Chain` - 创建编辑链
- `executeChain(chain: Chain, input: Record<string, any>): Observable<any>` - 执行链
- `streamChain(chain: Chain, input: Record<string, any>): Observable<any>` - 流式执行链

### 5.4 LangGraphService

**职责**：集成 LangGraph 用于复杂工作流管理。

**核心方法**：

- `createEditWorkflow(): Graph` - 创建编辑工作流
- `executeWorkflow(workflow: Graph, input: Record<string, any>): Observable<any>` - 执行工作流
- `streamWorkflow(workflow: Graph, input: Record<string, any>): Observable<any>` - 流式执行工作流

### 5.5 SSEService

**职责**：处理 Server-Sent Events 相关的业务逻辑，包括创建连接和推送数据。

**核心方法**：

- `createConnection(requestId: string): string` - 创建 SSE 连接
- `sendEvent(connectionId: string, event: string, data: any): void` - 发送事件
- `closeConnection(connectionId: string): void` - 关闭 SSE 连接
- `streamData(connectionId: string, data: Observable<any>): void` - 流式推送数据

## 6. 与 LangChain/LangGraph 的集成方案

### 6.1 LangChain 集成

1. **核心组件**：
   - `BaseLanguageModel`：基础语言模型接口
   - `Chain`：链式操作接口
   - `PromptTemplate`：提示模板
   - `OutputParser`：输出解析器

2. **集成方案**：
   - 使用 `ChatOpenAI` 或 `ChatAnthropic` 作为基础模型
   - 创建自定义 `PromptTemplate` 用于 Markdown 编辑
   - 使用 `SequentialChain` 串联多个操作
   - 实现自定义 `OutputParser` 用于解析 LLM 输出

### 6.2 LangGraph 集成

1. **核心组件**：
   - `Graph`：工作流图
   - `Node`：工作流节点
   - `Edge`：工作流边
   - `State`：工作流状态

2. **集成方案**：
   - 创建 `MarkdownEditState` 用于管理编辑状态
   - 实现 `AnalyzeNode` 用于分析输入内容
   - 实现 `GenerateNode` 用于生成修改内容
   - 实现 `ValidateNode` 用于验证生成内容
   - 使用 `Graph` 串联这些节点，形成完整的编辑工作流

## 7. 流式请求处理

### 7.1 SSE 实现

1. **核心组件**：
   - `SSEController`：处理 SSE 连接请求
   - `SSEService`：管理 SSE 连接和推送数据
   - `Observable`：用于流式数据处理

2. **实现方案**：
   - 使用 NestJS 的 `@Sse` 装饰器实现 SSE 端点
   - 使用 RxJS 的 `Observable` 处理流式数据
   - 为每个 SSE 连接分配唯一的连接 ID
   - 使用 Redis 存储活跃的 SSE 连接信息

### 7.2 流式请求处理流程

1. **前端发起流式请求**：
   - 前端使用 `EventSource` 创建 SSE 连接
   - 发送 Markdown 编辑请求，设置 `stream: true`

2. **后端处理流式请求**：
   - 创建 SSE 连接，分配连接 ID
   - 调用 LangGraph 执行编辑工作流
   - 流式获取 LLM 生成的内容
   - 通过 SSE 推送生成的内容

3. **前端接收流式数据**：
   - 监听 SSE 事件
   - 实时更新界面显示
   - 处理完成事件

## 8. 部署与集成方案

### 8.1 环境配置

**核心环境变量**：

- `NODE_ENV`：运行环境（development/production）
- `PORT`：服务端口
- `REDIS_URL`：Redis 连接 URL
- `DATABASE_URL`：数据库连接 URL
- `OPENAI_API_KEY`：OpenAI API 密钥
- `ANTHROPIC_API_KEY`：Anthropic API 密钥

### 8.2 部署方案

- **开发环境**：使用 `npm run start:dev` 启动开发服务器
- **生产环境**：使用 Docker 容器部署
  - 构建 Docker 镜像：`docker build -t markdown-local-edit-backend .`
  - 运行 Docker 容器：`docker run -p 3000:3000 markdown-local-edit-backend`

### 8.3 集成测试

- 使用 Jest 进行单元测试
- 使用 Supertest 进行 API 测试
- 使用 Cypress 进行端到端测试
- 实现 CI/CD 流程，自动运行测试

## 9. 监控与维护

### 9.1 日志系统

- 使用 NestJS 的内置日志系统
- 配置不同级别的日志（debug, info, warn, error）
- 实现日志轮转和归档
- 集成 ELK 或类似的日志分析系统

### 9.2 监控系统

- 集成 Prometheus 用于指标收集
- 集成 Grafana 用于可视化监控
- 实现健康检查端点：`GET /api/health`
- 设置告警机制，监控系统运行状态

### 9.3 错误处理

- 实现全局异常过滤器
- 提供详细的错误信息
- 实现错误重试机制
- 记录错误上下文，便于调试

## 10. 未来规划

### 10.1 短期优化（3-6 个月）

- 支持更多 LLM 模型
- 实现更复杂的编辑工作流
- 优化流式响应性能
- 提供更多的编辑工具和功能

### 10.2 长期愿景（6-12 个月）

- 支持多文档协同编辑
- 实现智能建议功能
- 提供插件生态系统
- 支持本地模型部署

## 11. 风险与依赖

### 11.1 技术风险

- **LLM API 稳定性**：依赖第三方 LLM 服务的可用性和响应速度
  - 缓解措施：实现超时重试机制，允许用户配置多个模型备选

- **流式响应性能**：大量并发的流式请求可能导致服务器负载过高
  - 缓解措施：实现请求限流，优化 Redis 缓存策略

### 11.2 外部依赖

- **LangChain/LangGraph**：依赖这些库的稳定性和功能
  - 缓解措施：锁定依赖版本，实现降级方案

- **Redis/SQLite**：依赖这些存储服务
  - 缓解措施：实现存储服务的健康检查，提供降级方案

## 12. 总结

本设计文档详细描述了 Markdown 局部编辑工具的后端系统架构和实现方案。通过集成 LangChain 和 LangGraph，我们可以实现复杂的编辑工作流，提供更智能的内容修改建议。同时，使用 NestJS 的 SSE 实现流式响应，确保前端可以实时显示 LLM 的生成过程，提升用户体验。

后端系统采用无状态设计，使用 Redis 缓存和 SQLite 存储，确保系统的可扩展性和可靠性。同时，提供完善的错误处理和监控机制，确保系统的稳定运行。

未来，我们可以通过扩展 LLM 模型支持、优化编辑工作流、提供更多的编辑工具和功能，进一步提升系统的性能和用户体验。
