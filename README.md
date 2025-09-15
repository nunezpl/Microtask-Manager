# Microtask-Manager

Sistema de gestión de tareas distribuido construido con **NestJS** bajo arquitectura de **microservicios**, usando **PostgreSQL**, **MongoDB**, **RabbitMQ** y **Docker Compose**.

## 🚀 Arquitectura

- **auth-service** → Registro y login de usuarios, emite JWT (PostgreSQL).
- **users-service** → Gestión de perfiles de usuario (PostgreSQL).
- **tasks-cmd-service** → Comandos: crear, actualizar, asignar, eliminar tareas (MongoDB).
- **tasks-qry-service** → Consultas: listar y obtener tareas (MongoDB).
- **RabbitMQ** → Broker de eventos. CMD emite `task.*`, QRY los consume (CQRS).
- **Postgres** → Base de datos relacional para usuarios.
- **Mongo** → Base de datos documental para tareas.

📐 Patrón aplicado: **CQRS + Event-driven**.

---

## 📦 Requisitos

- Docker + Docker Compose
- (Opcional) Node.js 20+ si deseas correr los servicios fuera de Docker

---

## ▶️ Ejecución

1. Clonar el repositorio:
   git clone https://github.com/<tu-usuario>/microtask-manager.git
   cd microtask-manager

2. Crear los archivos .env en cada microservicio.
   
3. Levantar todo con:
docker compose up -d --build


4. Servicios disponibles:
- Auth → http://localhost:3001/docs
- Users → http://localhost:3002/docs
- Tasks CMD → http://localhost:3003/docs
- Tasks QRY → http://localhost:3004/docs
- RabbitMQ UI → http://localhost:15672 (guest/guest)

