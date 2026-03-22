import { TaskStatus, Priority } from '../types';

export const seedDemoData = () => {
  // Check if data already exists
  const existingProjects = localStorage.getItem('taskflow_projects');
  const existingTasks = localStorage.getItem('taskflow_tasks');
  
  if (existingProjects && existingTasks) {
    const projects = JSON.parse(existingProjects);
    const tasks = JSON.parse(existingTasks);
    if (projects.length > 0 || tasks.length > 0) {
      return; // Data already exists, don't seed
    }
  }

  const userId = 'demo_user';
  
  // Create demo projects
  const projects = [
    {
      id: 'project_1',
      name: 'Веб-приложение',
      description: 'Разработка нового веб-приложения для управления задачами',
      color: '#6366f1',
      createdAt: new Date(2026, 2, 1).toISOString(),
      updatedAt: new Date(2026, 2, 1).toISOString(),
      userId
    },
    {
      id: 'project_2',
      name: 'Мобильное приложение',
      description: 'iOS и Android приложение для клиентов',
      color: '#ec4899',
      createdAt: new Date(2026, 2, 5).toISOString(),
      updatedAt: new Date(2026, 2, 5).toISOString(),
      userId
    },
    {
      id: 'project_3',
      name: 'Маркетинг',
      description: 'Маркетинговая кампания на 2026 год',
      color: '#10b981',
      createdAt: new Date(2026, 2, 10).toISOString(),
      updatedAt: new Date(2026, 2, 10).toISOString(),
      userId
    }
  ];

  // Create demo tasks
  const tasks = [
    // Web App Project
    {
      id: 'task_1',
      title: 'Разработать дизайн главной страницы',
      description: 'Создать макет главной страницы в Figma с учетом брендбука',
      status: TaskStatus.DONE,
      priority: Priority.HIGH,
      dueDate: new Date(2026, 2, 15).toISOString(),
      createdAt: new Date(2026, 2, 1).toISOString(),
      updatedAt: new Date(2026, 2, 12).toISOString(),
      userId,
      projectId: 'project_1'
    },
    {
      id: 'task_2',
      title: 'Настроить базу данных PostgreSQL',
      description: 'Установить и настроить PostgreSQL, создать схему базы данных',
      status: TaskStatus.DONE,
      priority: Priority.HIGH,
      dueDate: new Date(2026, 2, 18).toISOString(),
      createdAt: new Date(2026, 2, 2).toISOString(),
      updatedAt: new Date(2026, 2, 16).toISOString(),
      userId,
      projectId: 'project_1'
    },
    {
      id: 'task_3',
      title: 'Реализовать аутентификацию пользователей',
      description: 'Настроить NextAuth.js с JWT стратегией, добавить регистрацию и вход',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      dueDate: new Date(2026, 2, 22).toISOString(),
      createdAt: new Date(2026, 2, 3).toISOString(),
      updatedAt: new Date(2026, 2, 19).toISOString(),
      userId,
      projectId: 'project_1'
    },
    {
      id: 'task_4',
      title: 'Создать API endpoints для задач',
      description: 'Разработать REST API для CRUD операций с задачами',
      status: TaskStatus.REVIEW,
      priority: Priority.MEDIUM,
      dueDate: new Date(2026, 2, 25).toISOString(),
      createdAt: new Date(2026, 2, 5).toISOString(),
      updatedAt: new Date(2026, 2, 20).toISOString(),
      userId,
      projectId: 'project_1'
    },
    {
      id: 'task_5',
      title: 'Разработать канбан-доску с drag & drop',
      description: 'Реализовать интерактивную канбан-доску с возможностью перетаскивания задач',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      dueDate: new Date(2026, 2, 28).toISOString(),
      createdAt: new Date(2026, 2, 7).toISOString(),
      updatedAt: new Date(2026, 2, 7).toISOString(),
      userId,
      projectId: 'project_1'
    },

    // Mobile App Project
    {
      id: 'task_6',
      title: 'Исследование конкурентов',
      description: 'Провести анализ конкурентных мобильных приложений',
      status: TaskStatus.DONE,
      priority: Priority.MEDIUM,
      dueDate: new Date(2026, 2, 10).toISOString(),
      createdAt: new Date(2026, 2, 5).toISOString(),
      updatedAt: new Date(2026, 2, 9).toISOString(),
      userId,
      projectId: 'project_2'
    },
    {
      id: 'task_7',
      title: 'Создать прототип UI/UX',
      description: 'Разработать интерактивный прототип интерфейса приложения',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      dueDate: new Date(2026, 2, 24).toISOString(),
      createdAt: new Date(2026, 2, 8).toISOString(),
      updatedAt: new Date(2026, 2, 19).toISOString(),
      userId,
      projectId: 'project_2'
    },
    {
      id: 'task_8',
      title: 'Настроить React Native проект',
      description: 'Инициализировать проект и настроить окружение для разработки',
      status: TaskStatus.TODO,
      priority: Priority.HIGH,
      dueDate: new Date(2026, 2, 27).toISOString(),
      createdAt: new Date(2026, 2, 10).toISOString(),
      updatedAt: new Date(2026, 2, 10).toISOString(),
      userId,
      projectId: 'project_2'
    },

    // Marketing Project
    {
      id: 'task_9',
      title: 'Запустить email-рассылку',
      description: 'Подготовить и запустить email-кампанию для клиентской базы',
      status: TaskStatus.DONE,
      priority: Priority.MEDIUM,
      dueDate: new Date(2026, 2, 14).toISOString(),
      createdAt: new Date(2026, 2, 10).toISOString(),
      updatedAt: new Date(2026, 2, 13).toISOString(),
      userId,
      projectId: 'project_3'
    },
    {
      id: 'task_10',
      title: 'Создать контент-план на месяц',
      description: 'Разработать контент-план для социальных сетей на апрель',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.LOW,
      dueDate: new Date(2026, 2, 21).toISOString(),
      createdAt: new Date(2026, 2, 11).toISOString(),
      updatedAt: new Date(2026, 2, 18).toISOString(),
      userId,
      projectId: 'project_3'
    },
    {
      id: 'task_11',
      title: 'Подготовить отчет по рекламным кампаниям',
      description: 'Собрать аналитику и составить отчет по результатам марта',
      status: TaskStatus.TODO,
      priority: Priority.HIGH,
      dueDate: new Date(2026, 2, 23).toISOString(),
      createdAt: new Date(2026, 2, 15).toISOString(),
      updatedAt: new Date(2026, 2, 15).toISOString(),
      userId,
      projectId: 'project_3'
    },

    // Tasks without project
    {
      id: 'task_12',
      title: 'Обновить профиль на LinkedIn',
      description: 'Добавить новые навыки и обновить опыт работы',
      status: TaskStatus.TODO,
      priority: Priority.LOW,
      dueDate: new Date(2026, 2, 30).toISOString(),
      createdAt: new Date(2026, 2, 12).toISOString(),
      updatedAt: new Date(2026, 2, 12).toISOString(),
      userId
    },
    {
      id: 'task_13',
      title: 'Прочитать книгу "Clean Code"',
      description: 'Изучить лучшие практики написания чистого кода',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.LOW,
      createdAt: new Date(2026, 2, 8).toISOString(),
      updatedAt: new Date(2026, 2, 17).toISOString(),
      userId
    }
  ];

  localStorage.setItem('taskflow_projects', JSON.stringify(projects));
  localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
};
