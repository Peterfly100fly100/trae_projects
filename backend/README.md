# 科室管理系统 - 后端服务

## 项目简介

基于Spring Boot开发的科室管理系统后端服务，提供用户认证、加班管理、出差管理、态势显示等功能。

## 技术栈

- Java 11
- Spring Boot 3.2.0
- Spring Security
- Spring Data JPA
- SQLite
- JWT Token

## 项目结构

```
backend/
├── src/main/java/com/department/management/
│   ├── controller/     # REST API控制器
│   ├── service/        # 业务逻辑层
│   ├── repository/     # 数据访问层
│   ├── entity/         # JPA实体类
│   ├── dto/            # 数据传输对象
│   ├── security/       # 安全配置
│   ├── config/         # 配置类
│   └── Application.java
├── src/main/resources/
│   └── application.yml
├── pom.xml
└── README.md
```

## 快速开始

### 环境要求

- JDK 11+
- Maven 3.6+

### 编译项目

```bash
cd backend
mvn clean package
```

### 运行服务

```bash
java -jar target/management-service-1.0.0.jar
```

### 服务地址

```
http://localhost:8080
```

## API接口

### 认证接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/auth/register` | POST | 用户注册 |
| `/api/auth/login` | POST | 用户登录 |

### 用户管理（管理员）

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/admin/users` | GET | 获取所有用户 |
| `/api/admin/users/{id}` | GET | 获取单个用户 |
| `/api/admin/users` | POST | 创建用户 |
| `/api/admin/users/{id}` | PUT | 更新用户 |
| `/api/admin/users/{id}` | DELETE | 删除用户 |

### 加班管理

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/overtime` | POST | 保存加班记录 |
| `/api/overtime/user/{userId}` | GET | 获取用户加班记录 |
| `/api/overtime/user/{userId}/date/{date}` | GET | 获取用户指定日期加班 |
| `/api/overtime/date/{date}` | GET | 获取指定日期所有加班 |

### 出差管理

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/trip` | POST | 保存出差记录 |
| `/api/trip/user/{userId}` | GET | 获取用户出差记录 |
| `/api/trip/user/{userId}/date/{date}` | GET | 获取用户指定日出差 |
| `/api/trip/date/{date}` | GET | 获取指定日期所有出差 |

### 态势显示

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/situation/today` | GET | 获取今日态势 |

## 数据库结构

### users（用户表）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| username | VARCHAR(50) | 用户名 |
| password | VARCHAR(255) | 密码(加密) |
| real_name | VARCHAR(50) | 真实姓名 |
| email | VARCHAR(100) | 邮箱 |
| phone | VARCHAR(20) | 手机号 |
| is_admin | INTEGER | 是否管理员 |
| status | INTEGER | 用户状态 |

### overtime_records（加班记录表）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| user_id | INTEGER | 用户ID |
| date | DATE | 加班日期 |
| hours | INTEGER | 加班小时(0-12) |
| remark | VARCHAR(200) | 备注 |

### business_trip_records（出差记录表）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| user_id | INTEGER | 用户ID |
| date | DATE | 出差日期 |
| type | VARCHAR(20) | 出差/返回 |
| leader | VARCHAR(50) | 安排领导 |
| days | INTEGER | 预计天数 |
| description | VARCHAR(500) | 事项说明 |

### user_status（用户状态表）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| user_id | INTEGER | 用户ID |
| status | VARCHAR(20) | 在岗/出差 |
| trip_start_date | DATE | 出差开始日期 |
| trip_end_date | DATE | 出差返回日期 |

## 默认账户

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin | 管理员 |

## 配置说明

在 `application.yml` 中可以配置：

```yaml
server:
  port: 8080                    # 服务端口

spring:
  datasource:
    url: jdbc:sqlite:./data/department_management.db  # 数据库路径

jwt:
  secret: department-management-jwt-secret-key-2026  # JWT密钥
  expiration: 86400000          # Token有效期(毫秒)
```

## License

MIT