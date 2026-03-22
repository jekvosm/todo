Техническое задание: "TaskFlow - Персональный менеджер задач"

Frontend: Next.js 15 (App Router), TypeScript
Backend: Next.js API Routes
ORM: Prisma
База данных: PostgreSQL
Аутентификация: NextAuth.js ( jwt стратегия )

model User {
  id        String    @id @default(cuid())
  email     String    @unique
  name      String?
  password  String    // hashed
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  
  // СВЯЗИ:
  // 1 User → N Projects (один-ко-многим)
  projects  Project[]
  // 1 User → N Tasks (один-ко-многим)
  tasks     Task[]

  @@map("users")
}

model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  color       String?  // hex color для визуального различия
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  userId      String

  // СВЯЗИ:
  // N Projects → 1 User (многие-к-одному)
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  // 1 Project → N Tasks (один-ко-многим)
  tasks       Task[]

  @@map("projects")
}

model Task {
  id          String   @id @default(cuid())
  title       String
  description String?
  status      TaskStatus @default(TODO)
  priority    Priority   @default(MEDIUM)
  dueDate     DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  userId      String
  projectId   String?

  // СВЯЗИ:
  // N Tasks → 1 User (многие-к-одному)
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  // N Tasks → 1 Project (многие-к-одному, опционально)
  project     Project? @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@map("tasks")
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  REVIEW
  DONE
}

enum Priority {
  LOW
  MEDIUM
  HIGH
}

Аутентификация:
- Регистрация по email/паролю
- Вход в систему
- Защита всех маршрутов кроме auth
- Изоляция данных (пользователь видит только свои данные)
- Password hashing с bcrypt

Управление проектами

API Endpoints:
GET /api/projects - список проектов текущего пользователя
POST /api/projects - создать проект
PUT /api/projects/[id] - обновить проект
DELETE /api/projects/[id] - удалить проект (с каскадным удалением задач)

Управление задачами

API Endpoints:
GET /api/tasks - список задач с фильтрацией
POST /api/tasks - создать задачу
PUT /api/tasks/[id] - обновить задачу
PATCH /api/tasks/[id]/status - изменить статус задачи
PATCH /api/tasks/[id]/priority - изменить приоритет задачи
DELETE /api/tasks/[id] - удалить задачу

Страницы приложения

1. Страница аутентификации (/auth)
- Форма входа/регистрации
- Валидация полей
- Переключение между режимами

2. Главная дашборда (/)

Статистика:

- Всего задач
- Выполненные задачи
- Просроченные задачи
- Задачи на сегодня

- Канбан-доска по статусам задач


3. Страница проектов (/projects)
- Список проектов с карточками
- Прогресс по каждому проекту (% выполненных задач)
- Кнопка "Создать проект"
- Возможность просмотра задач конкретного проекта

4. Страница задач (/tasks)
Таблица/список задач с колонками:
- Название
- Проект
- Статус
- Приоритет
- Дедлайн
- Действия

Фильтры:

- По проекту
- По статусу
- По приоритету
- По дате (сегодня/неделя/просроченные)

- Сортировка по разным полям

- Кнопка "Создать задачу"

5. Канбан-доска (/board)
Drag & Drop доска с колонками по статусам:

TODO / IN_PROGRESS / REVIEW / DONE

Визуальное отображение приоритета (цветом)
Быстрое изменение статуса перетаскиванием

Попробуй прямо по описанию сгенерить дизайн в Figma Make
он скорее всего выплюнет готовый код, можно будет его использовать
главный фокус на next + prisma + postgre

+ будет здорово, если обвернешь это всё в Docker (Docker Compose)