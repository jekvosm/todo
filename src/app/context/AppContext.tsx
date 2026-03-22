import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Project, Task, TaskStatus, Priority } from '../types';
import { seedDemoData } from '../utils/seedData';

interface AppContextType {
  user: User | null;
  projects: Project[];
  tasks: Task[];
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => void;
  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Load data from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('taskflow_user');
    const savedProjects = localStorage.getItem('taskflow_projects');
    const savedTasks = localStorage.getItem('taskflow_tasks');

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
    }
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  // Save data to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('taskflow_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('taskflow_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('taskflow_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication
    const users = JSON.parse(localStorage.getItem('taskflow_users') || '[]');
    const foundUser = users.find((u: any) => u.email === email && u.password === password);
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      return true;
    }
    return false;
  };

  const register = async (email: string, password: string, name?: string): Promise<boolean> => {
    // Mock registration
    const users = JSON.parse(localStorage.getItem('taskflow_users') || '[]');
    
    if (users.find((u: any) => u.email === email)) {
      return false; // User already exists
    }

    const newUser = {
      id: `user_${Date.now()}`,
      email,
      password, // In real app, this would be hashed
      name,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('taskflow_users', JSON.stringify(users));

    const { password: _, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword);
    return true;
  };

  const logout = () => {
    setUser(null);
    setProjects([]);
    setTasks([]);
  };

  const createProject = (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (!user) return;

    const newProject: Project = {
      ...project,
      id: `project_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: user.id
    };

    setProjects([...projects, newProject]);
  };

  const updateProject = (id: string, projectUpdate: Partial<Project>) => {
    setProjects(projects.map(p => 
      p.id === id 
        ? { ...p, ...projectUpdate, updatedAt: new Date().toISOString() }
        : p
    ));
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
    // Cascade delete tasks
    setTasks(tasks.filter(t => t.projectId !== id));
  };

  const createTask = (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (!user) return;

    const newTask: Task = {
      ...task,
      id: `task_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: user.id
    };

    setTasks([...tasks, newTask]);
  };

  const updateTask = (id: string, taskUpdate: Partial<Task>) => {
    setTasks(tasks.map(t => 
      t.id === id 
        ? { ...t, ...taskUpdate, updatedAt: new Date().toISOString() }
        : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        projects,
        tasks,
        login,
        register,
        logout,
        createProject,
        updateProject,
        deleteProject,
        createTask,
        updateTask,
        deleteTask
      }}
    >
      {children}
    </AppContext.Provider>
  );
};